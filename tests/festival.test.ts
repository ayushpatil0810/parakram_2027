import { loadEnvConfig } from "@next/env";
import { readFileSync } from "node:fs";
import QRCode from "qrcode";
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { actorFor, change, config, personal, workspace } from "../lib/festival";
import {
  event,
  canonical,
  command,
  defaults,
  player,
  jersey,
  years,
  type Actor,
  type Command,
} from "../lib/model";
import { pool } from "../lib/server";

test("personal email aliases, invalid sizes and malformed references", () => {
  assert.equal(canonical("a.b+kit@gmail.com"), "ab@gmail.com");
  assert.equal(canonical("test@college.edu"), "");
  assert.equal(command.safeParse({ action: "pay", reference: "!", version: 1 }).success, false);
  assert.equal(command.safeParse({ action: "order", price: -1, data: { size: "9XL" } }).success, false);
});

test("department year restrictions apply to orders and player imports", () => {
  for (const dept of ["fy", "comp", "it"]) {
    for (const year of years) {
      const data = {
        dept,
        year,
        name: "Test",
        gender: "Male",
        roll: "11",
        division: "A",
        print: "NAME",
        number: "09",
        size: "S",
        email: "example@gmail.com",
        phone: "9876543210",
      };
      const valid = (dept === "fy") === (year === "FE");
      assert.equal(player.safeParse(data).success, valid);
      assert.equal(jersey.safeParse(data).success, valid);
    }
  }
});

test("orders, staff scopes and multi-sport roster lifecycle", async () => {
  loadEnvConfig(process.cwd());
  if (process.env.DATABASE_URL_DIRECT) process.env.DATABASE_URL = process.env.DATABASE_URL_DIRECT;
  const db = await pool().connect();
  const id = randomUUID().slice(0, 8);
  const actor = (name: string): Actor => ({
    name,
    email: name + id + "@gmail.com",
    depts: [],
    role: "student",
  });
  const student = actor("student"),
    other = actor("other"),
    admin: Actor = { ...actor("admin"), role: "admin" };
  const act = (a: Actor, c: Command) => change(db, a, command.parse(c));
  async function fails(a: Actor, c: Command) {
    await db.query("SAVEPOINT failed");
    await assert.rejects(act(a, c));
    await db.query("ROLLBACK TO failed");
  }
  try {
    await db.query("BEGIN");
    // Isolate all queries, indexes and triggers from event data. No public schema fallback.
    const schema = "test_" + id;
    await db.query("CREATE SCHEMA " + schema);
    await db.query("SET LOCAL search_path TO " + schema);
    await db.query(readFileSync("lib/schema.sql", "utf8"));
    await db.query("INSERT INTO festival(season,settings) VALUES($1,$2)", [event, defaults]);
    const { version } = await config(db, true);
    const settings = structuredClone(defaults);
    for (const g of Object.values(settings.windows)) g.open = true;
    await fails(admin, { action: "settings", data: settings, version });
    const png = async (text: string) => (await QRCode.toBuffer(text)).toString("base64");
    const upload: Command = {
      action: "replaceQR",
      previous: null,
      image: await png("upi://pay?pa=test@invalid&pn=Test"),
    };
    await fails(student, upload);
    await fails(admin, { ...upload, image: await png("invalid") });
    await act(admin, upload);
    const first = (await config(db)).qrId;
    assert.ok(first);
    await fails(admin, upload);
    await act(admin, { ...upload, previous: first, image: await png("upi://pay?pa=second@invalid&pn=Test") });
    assert.notEqual((await config(db)).qrId, first);
    await act(admin, { action: "settings", data: settings, version });
    const order: Extract<Command, { action: "order" }> = {
      action: "order",
      price: 400,
      data: {
        dept: "comp",
        roll: "1",
        division: id,
        year: "TE",
        name: "Test",
        gender: "Male",
        size: "M",
        print: "TEST",
        number: "07",
      },
    };
    await fails(student, { ...order, price: 1 });
    await act(student, order);
    await fails(other, order);
    await fails(student, { ...order, data: { ...order.data, roll: "2" } });
    await act(other, { ...order, data: { ...order.data, dept: "it" } });
    const payment: Command = { action: "pay", version: 1, reference: "TX" + id };
    await act(student, payment);
    await fails(other, payment);
    const mine = async () => (await personal(db, student)).order!;
    const initial = await mine();
    assert.equal(initial.status, "Under review");
    assert.ok(!initial.token);
    const item = { id: initial.id, version: 2 };
    const approve: Command = { action: "review", items: [item], status: "Confirmed", note: "" };
    await fails(student, approve);
    await act(admin, { ...approve, status: "Correction needed", note: "Check ID" });
    await act(student, { ...payment, version: 3, reference: "FIX" + id });
    await fails(admin, approve);
    const mark = async (status: "Confirmed" | "Ready for pickup") =>
      act(admin, { ...approve, status, items: [{ ...item, version: (await mine()).version }] });
    const undo = (version: number): Command => ({
      action: "undoVerification",
      id: initial.id,
      version,
      reason: "Check bank credit",
    });
    await mark("Confirmed");
    const confirmed = await mine();
    await fails(student, undo(confirmed.version));
    await fails(admin, undo(confirmed.version - 1));
    await act(admin, undo(confirmed.version));
    const reopened = await mine();
    assert.equal(reopened.status, "Under review");
    assert.equal(reopened.reference, confirmed.reference);
    assert.equal(reopened.verified, null);
    await mark("Confirmed");
    await mark("Ready for pickup");
    const original = await mine();
    await act(admin, undo(original.version));
    await mark("Confirmed");
    await mark("Ready for pickup");
    const ready = await mine();
    assert.notEqual(ready.token, original.token);
    assert.ok(ready.token);
    await fails(student, { ...order, version: ready.version });
    await assert.rejects(workspace(db, student));
    const grant: Command = { action: "assign", email: other.email, dept: "comp", remove: false };
    await act(admin, grant);
    const coordinator = (await actorFor(db, other))!;
    const w = await workspace(db, coordinator);
    assert.ok(w.orders.every((o) => o.dept === "comp" && !o.token && !o.reference));
    assert.ok(!w.logs.length);
    await fails(coordinator, approve);
    const collect: Command = { action: "collect", id: ready.id, token: ready.token };
    await fails(coordinator, { ...collect, token: "0000000000000000" });
    await fails(coordinator, undo(ready.version));
    await fails(coordinator, { ...collect, token: original.token! });
    await act(coordinator, collect);
    await fails(admin, undo((await mine()).version));
    await fails(coordinator, collect);
    assert.equal((await mine()).status, "Collected");
    const p = { ...order.data, email: student.email, phone: "9876543210" };
    await fails(coordinator, { action: "players", data: [{ ...p, dept: "it" }] });
    await act(coordinator, { action: "players", data: [p, { ...p, roll: "2", email: other.email }] });
    const players = (await workspace(db, coordinator)).players.filter((p) => p.division === id.toUpperCase());
    const t: Extract<Command, { action: "team" }> = {
      action: "team",
      data: {
        name: id,
        dept: "comp",
        sport: "cricket",
        gender: "Male",
        format: "Team",
        members: [{ id: players[0].id, role: "Captain" }],
      },
      submit: true,
    };
    await fails(student, t);
    await act(coordinator, t);
    await fails(coordinator, { ...t, data: { ...t.data, name: id + "B" } });
    await act(coordinator, {
      ...t,
      data: { ...t.data, name: id + "B", members: [{ id: players[1].id, role: "Captain" }] },
    });
    await act(coordinator, { ...t, data: { ...t.data, sport: "football" } });
    await fails(coordinator, { ...t, data: { ...t.data, sport: "throwball" } });
    const team = (await workspace(db, coordinator)).teams.find((t) => t.name === id)!;
    await fails(coordinator, { ...t, id: team.id, version: team.version });
    await act(admin, { action: "decide", id: team.id, version: team.version, status: "Approved" });
    const linked = players[0];
    const affected = (await workspace(db, admin)).teams.filter((t) =>
      t.members.some((m) => m.id === linked.id),
    );
    assert.equal(affected.length, 2);
    const remove: Command = {
      action: "deletePlayer",
      id: linked.id,
      version: linked.version,
      teams: affected,
    };
    await fails(coordinator, remove);
    await fails(admin, { ...remove, teams: [] });
    await db.query("UPDATE festival SET settings=$1 WHERE season=$2", [defaults, event]);
    const edit: Command = {
      action: "players",
      id: linked.id,
      version: linked.version,
      data: [{ ...linked, name: "Updated name" }],
    };
    await fails(coordinator, edit);
    await act(admin, edit);
    await fails(admin, remove);
    const afterEdit = await workspace(db, admin);
    assert.equal(afterEdit.players.find((p) => p.id === linked.id)?.name, "Updated name");
    assert.equal(afterEdit.teams.find((t) => t.id === team.id)?.status, "Approved");
    await act(admin, { ...remove, version: linked.version + 1 });
    const remaining = await workspace(db, admin);
    assert.equal(remaining.players.length, 1);
    assert.ok(remaining.teams.every((t) => !t.members.some((m) => m.id === linked.id)));
    for (const prev of affected) {
      const t = remaining.teams.find((t) => t.id === prev.id)!;
      assert.equal(t.status, "Draft");
      assert.equal(t.version, prev.version + 1);
    }
    assert.equal((await mine()).status, "Collected");
    await act(admin, { ...grant, remove: true });
    assert.equal((await actorFor(db, other))!.role, "student");
    await db.query("UPDATE festival SET settings=$1 WHERE season=$2", [defaults, event]);
    await fails(other, { ...payment, reference: "ABC" + id });
  } finally {
    await db.query("ROLLBACK");
    db.release();
    await pool().end();
  }
});
