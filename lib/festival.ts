import type { PoolClient } from "pg";
import { randomBytes } from "node:crypto";
import { auth, pool, configured } from "./server";
import {
  canonical,
  defaults,
  event,
  isOpen,
  rollKey,
  type Actor,
  type Command,
  type Order,
  type Player,
  type PublicData,
  type Settings,
  type Team,
  type Workspace,
} from "./model";
import { getSportBySlug } from "@/app/data/sports";
import { ZodError } from "zod";

export class Problem extends Error {
  constructor(
    message: string,
    readonly status = 400,
  ) {
    super(message);
  }
}
function check(ok: unknown, message = "You don’t have access to this action.", status = 403): asserts ok {
  if (!ok) throw new Problem(message, status);
}
const stale = "This record changed. Refresh and try again.";
export const unavailable: PublicData = {
  actor: null,
  order: null,
  settings: defaults,
  enabled: false,
  version: 0,
  qrId: null,
};

export async function identity(req: Request) {
  if (!configured()) return null;
  const session = await auth().api.getSession({ headers: req.headers });
  if (!session?.user.emailVerified || !canonical(session.user.email)) return null;
  return { email: canonical(session.user.email), name: session.user.name };
}
export async function transaction<T>(fn: (db: PoolClient) => Promise<T>) {
  const db = await pool().connect();
  try {
    await db.query("BEGIN");
    const result = await fn(db);
    await db.query("COMMIT");
    return result;
  } catch (e) {
    await db.query("ROLLBACK");
    throw e;
  } finally {
    db.release();
  }
}
export async function actorFor(db: PoolClient, user: Awaited<ReturnType<typeof identity>>) {
  if (!user) return null;
  const admin = process.env.ADMIN_EMAILS?.split(",").map(canonical).includes(user.email);
  const depts: string[] = admin
    ? []
    : (
        await db.query("SELECT dept FROM staff WHERE season=$1 AND email=$2 FOR SHARE", [event, user.email])
      ).rows.map((row) => row.dept);
  const actor: Actor = { ...user, depts, role: admin ? "admin" : depts.length ? "coordinator" : "student" };
  return actor;
}
export function requireStaff(actor: Actor | null): asserts actor is Actor {
  check(actor && actor.role !== "student");
}
export async function config(db: PoolClient, write = false) {
  const { rows } = await db.query<{ settings: Settings; version: number; qrId: string | null }>(
    'SELECT settings,version,qr_id AS "qrId" FROM festival WHERE season=$1 FOR ' +
      (write ? "UPDATE" : "SHARE"),
    [event],
  );
  if (!rows.length) throw new Problem("Festival setup is incomplete.", 503);
  return rows[0];
}
const orderFields = `id,email,details,status,price,coalesce(reference,'') as reference,note,created,version,verified,collected`;
function flatten<T>(row: { details: object }): T {
  const { details, ...rest } = row;
  return { ...details, ...rest } as T;
}
export async function personal(db: PoolClient, actor: Actor | null): Promise<PublicData> {
  const order =
    actor &&
    (
      await db.query(
        `SELECT ${orderFields},CASE WHEN status='Ready for pickup' THEN token END AS token FROM jersey_orders WHERE season=$1 AND email=$2`,
        [event, actor.email],
      )
    ).rows[0];
  return {
    enabled: true,
    actor,
    ...(await config(db)),
    order: order ? flatten<Order>(order) : null,
  };
}
export async function workspace(
  db: PoolClient,
  actor: Actor | null,
  exportActivity = false,
): Promise<Workspace> {
  requireStaff(actor);
  const admin = actor.role === "admin";
  const args = [event, admin ? null : actor.depts];
  const orders = (
    await db.query(
      `SELECT ${orderFields} FROM jersey_orders WHERE season=$1 AND ($2::text[] IS NULL OR details->>'dept'=ANY($2)) ORDER BY created DESC`,
      args,
    )
  ).rows.map((row) => flatten<Order>(row));
  if (!admin)
    for (const order of orders) {
      order.reference = "";
      order.note = "";
    }
  const players = (
    await db.query(
      `SELECT id,details,version,created FROM players WHERE season=$1 AND ($2::text[] IS NULL OR details->>'dept'=ANY($2)) ORDER BY details->>'name'`,
      args,
    )
  ).rows.map((row) => flatten<Player>(row));
  const teams = (
    await db.query<Team>(
      `SELECT t.*,coalesce(jsonb_agg(jsonb_build_object('id',m.player_id,'role',m.role) ORDER BY m.position) FILTER(WHERE m.player_id IS NOT NULL),'[]') AS members
    FROM teams t LEFT JOIN members m ON m.team_id=t.id WHERE t.season=$1 AND ($2::text[] IS NULL OR t.dept=ANY($2)) GROUP BY t.id ORDER BY t.created DESC`,
      args,
    )
  ).rows;
  const staff = admin
    ? (await db.query("SELECT email,dept FROM staff WHERE season=$1 ORDER BY dept,email", [event])).rows
    : [];
  const logs = admin
    ? (
        await db.query(
          exportActivity
            ? "SELECT actor,action,detail,created FROM activity WHERE season=$1 ORDER BY id DESC"
            : "SELECT actor,action,left(detail,200) AS detail,created FROM activity WHERE season=$1 ORDER BY id DESC LIMIT 200",
          [event],
        )
      ).rows
    : [];
  return {
    ...(await config(db)),
    enabled: true,
    actor,
    order: null,
    orders,
    players,
    teams,
    staff,
    logs,
  };
}
export async function log(db: PoolClient, actor: Actor, action: string, detail: string) {
  await db.query("INSERT INTO activity(season,actor,action,detail) VALUES($1,$2,$3,$4)", [
    event,
    actor.email,
    action,
    detail,
  ]);
}
function validateTeam(
  data: Extract<Command, { action: "team" }>["data"],
  settings: Settings,
  submit: boolean,
) {
  const { members, sport, format, gender } = data;
  const eligibility = getSportBySlug(sport)?.eligibility;
  check(
    eligibility === "Boys & Girls" || eligibility === (gender === "Male" ? "Boys only" : "Girls only"),
    "This division isn’t available.",
    400,
  );
  const rule = settings.rules[sport];
  check(rule.formats.includes(format), "This format is closed.", 400);
  const singles = format === "Singles",
    team = format === "Team";
  const starters = members.filter((m) => m.role !== "Reserve").length;
  const max = team ? rule.max : singles ? 1 : 2,
    min = team ? rule.min : max;
  check(
    starters <= max && (!submit || starters >= min) && members.length - starters <= (team ? rule.bench : 0),
    `Select ${min}–${max} starters and up to ${team ? rule.bench : 0} reserves.`,
    400,
  );
  const captains = members.filter((m) => m.role === "Captain").length;
  check(
    captains <= 1 &&
      members.filter((m) => m.role === "Vice captain").length <= 1 &&
      (!submit || !team || captains === 1),
    "Choose one captain and at most one vice captain.",
    400,
  );
}
export async function change(db: PoolClient, actor: Actor, c: Command) {
  const { settings, version, qrId } = await config(db, c.action === "settings" || c.action === "replaceQR");
  if (c.action === "assign" && actor.email === canonical(c.email))
    check(false, "An admin already has access to every department.", 400);
  const { email } = actor,
    admin = actor.role === "admin";
  const scope = (dept: string) => check(admin || actor.depts.includes(dept));
  const gate = (key: Parameters<typeof isOpen>[1]) =>
    check(isOpen(settings, key), "This window is closed. Contact the organisers.");
  const audit = (detail: string) => log(db, actor, c.action, detail);
  if (c.action === "order") {
    const data = c.data;
    const key = rollKey(data);
    if (c.version) {
      gate("edits");
      const r = await db.query(
        `UPDATE jersey_orders SET details=$1,roll_key=$2,version=version+1
        WHERE season=$3 AND email=$4 AND version=$5 AND status IN ('Awaiting payment','Correction needed','Under review','Confirmed') RETURNING id`,
        [data, key, event, email, c.version],
      );
      check(r.rowCount, stale, 409);
      return audit("Edit " + r.rows[0].id);
    }
    gate("orders");
    gate("payments");
    check(qrId, "Payments aren’t configured.", 503);
    check(c.price === settings.price, stale, 409);
    const result = await db.query(
      "INSERT INTO jersey_orders(season,email,roll_key,details,price,token) VALUES($1,$2,$3,$4,$5,$6) RETURNING id",
      [event, email, key, data, settings.price, randomBytes(8).toString("hex").toUpperCase()],
    );
    return audit("Create " + result.rows[0].id);
  }
  if (c.action === "pay") {
    gate("payments");
    const result = await db.query(
      `UPDATE jersey_orders SET reference=$1,status='Under review',note='',version=version+1
      WHERE season=$2 AND email=$3 AND version=$4 AND status IN ('Awaiting payment','Correction needed') RETURNING id`,
      [c.reference, event, email, c.version],
    );
    check(result.rowCount, stale, 409);
    return audit("Reference submitted " + result.rows[0].id);
  }
  requireStaff(actor);
  if (c.action === "replaceQR") {
    check(admin);
    check(qrId === c.previous, stale, 409);
    const { paymentImage } = await import("./payment-image");
    const png = await paymentImage(c.image);
    check(png, "Choose a readable UPI QR in PNG, JPEG or WebP format, up to 2 MB.", 400);
    const result = await db.query(
      "UPDATE festival SET payment_qr=$1,qr_id=gen_random_uuid() WHERE season=$2 RETURNING qr_id",
      [png, event],
    );
    return audit("Payment QR changed to " + result.rows[0].qr_id);
  }
  if (c.action === "settings") {
    check(admin);
    check(version === c.version, stale, 409);
    check(!c.data.windows.orders.open || qrId, "Upload a payment QR image first.", 400);
    await db.query("UPDATE festival SET settings=$1,version=version+1 WHERE season=$2", [c.data, event]);
    return audit("Settings revision " + (version + 1));
  }
  if (c.action === "assign") {
    check(admin);
    await db.query(
      c.remove
        ? "DELETE FROM staff WHERE season=$1 AND email=$2 AND dept=$3"
        : "INSERT INTO staff(season,email,dept) VALUES($1,$2,$3)",
      [event, canonical(c.email), c.dept],
    );
    return audit((c.remove ? "Remove " : "Add ") + c.email + " / " + c.dept);
  }
  if (c.action === "review") {
    check(admin);
    check(c.status !== "Correction needed" || c.note, "Give the student a reason.", 400);
    const previous = c.status === "Ready for pickup" ? "Confirmed" : "Under review";
    const result = await db.query(
      `UPDATE jersey_orders o SET status=$1,note=$2,version=o.version+1,verified=CASE WHEN $1='Confirmed' THEN now() ELSE verified END
      FROM jsonb_to_recordset($3) AS item(id uuid,version integer)
      WHERE o.season=$4 AND o.id=item.id AND o.version=item.version AND o.status=$5 RETURNING o.id`,
      [c.status, c.note, JSON.stringify(c.items), event, previous],
    );
    check(result.rowCount === c.items.length, stale, 409);
    await audit(c.status + " " + result.rows.map((r) => r.id).join(", ") + " " + c.note);
    return;
  }
  if (c.action === "undoVerification") {
    check(admin);
    // Preserve the submitted reference for review. Invalidate any issued pickup pass.
    const result = await db.query(
      `UPDATE jersey_orders SET status='Under review', verified=NULL, note='', token=$4,version=version+1
      WHERE season=$1 AND id=$2 AND version=$3 AND status IN ('Confirmed','Ready for pickup') AND collected IS NULL`,
      [event, c.id, c.version, randomBytes(8).toString("hex").toUpperCase()],
    );
    check(result.rowCount, stale, 409);
    return audit("Reopened payment " + c.id + " / " + c.reason);
  }
  if (c.action === "collect") {
    gate("collection");
    const result = await db.query(
      `UPDATE jersey_orders SET status='Collected',collected=now(),version=version+1
      WHERE id=$1 AND season=$2 AND token=$3 AND status='Ready for pickup' AND ($4::text[] IS NULL OR details->>'dept'=ANY($4))`,
      [c.id, event, c.token, admin ? null : actor.depts],
    );
    check(result.rowCount, "Wrong pickup code or already collected.", 409);
    return audit("Collected " + c.id);
  }

  // Serialize roster mutations to prevent an eligibility edit racing a submission.
  await db.query("SELECT pg_advisory_xact_lock(hashtext($1))", [event + "-rosters"]);
  // Only detach from the exact rosters shown to the admin before confirmation.
  async function withdraw(id: string, expected: { id: string; version: number }[]) {
    const teams = (
      await db.query<{ id: string; version: number }>(
        "SELECT t.id,t.version FROM teams t JOIN members m ON t.id=m.team_id WHERE t.season=$1 AND m.player_id=$2 FOR UPDATE OF t",
        [event, id],
      )
    ).rows;
    check(
      teams.length === expected.length &&
        teams.every((t) => expected.some((e) => t.id === e.id && t.version === e.version)),
      stale,
      409,
    );
    if (!teams.length) return "";
    await db.query("DELETE FROM members WHERE season=$1 AND player_id=$2", [event, id]);
    const ids = teams.map((t) => t.id);
    await db.query(
      "UPDATE teams SET status='Draft',version=version+1 WHERE season=$1 AND id=ANY($2::uuid[])",
      [event, ids],
    );
    return " / Returned to draft " + ids.join(", ");
  }
  if (c.action === "deletePlayer") {
    check(admin);
    const affected = await withdraw(c.id, c.teams);
    const result = await db.query(
      "DELETE FROM players WHERE season=$1 AND id=$2 AND version=$3 RETURNING details->>'name' AS name",
      [event, c.id, c.version],
    );
    check(result.rowCount, stale, 409);
    return audit("Removed " + result.rows[0].name + " / " + c.id + affected);
  }
  if (c.action === "players") {
    if (!admin || !c.id) gate("teams");
    for (const p of c.data) scope(p.dept);
    if (c.id) {
      const p = c.data[0];
      check(c.data.length === 1, "Edit one player at a time.", 400);
      if (admin) {
        const current = (
          await db.query("SELECT details FROM players WHERE season=$1 AND id=$2 AND version=$3 FOR UPDATE", [
            event,
            c.id,
            c.version,
          ])
        ).rows[0]?.details;
        check(current, stale, 409);
        const affected =
          current.dept !== p.dept || current.gender !== p.gender ? await withdraw(c.id, c.teams ?? []) : "";
        await db.query(
          "UPDATE players SET details=$1,roll_key=$2,email=$3,version=version+1 WHERE season=$4 AND id=$5",
          [p, rollKey(p), canonical(p.email), event, c.id],
        );
        return audit("Edited " + c.id + affected);
      }
      const result = await db.query(
        `UPDATE players SET details=$1,roll_key=$2,email=$3,version=version+1
        WHERE id=$4 AND season=$5 AND version=$6 AND details->>'dept'=$7 AND NOT EXISTS
        (SELECT 1 FROM members m JOIN teams t ON t.id=m.team_id WHERE m.player_id=$4 AND (t.status<>'Draft' OR t.gender<>$8))`,
        [p, rollKey(p), canonical(p.email), c.id, event, c.version, p.dept, p.gender],
      );
      check(result.rowCount, "Refresh, or reopen the player’s locked teams before editing.", 409);
      return audit("Edited " + c.id);
    }
    const rows = c.data.map((p) => ({ email: canonical(p.email), roll: rollKey(p), details: p }));
    const added = await db.query(
      `INSERT INTO players(season,email,roll_key,details)
      SELECT $1,email,roll,details FROM jsonb_to_recordset($2) AS p(email text,roll text,details jsonb) RETURNING id`,
      [event, JSON.stringify(rows)],
    );
    return audit("Added " + added.rows.map((r) => r.id).join(", "));
  }
  if (c.action === "decide") {
    const t = (
      await db.query<Team>("SELECT * FROM teams WHERE season=$1 AND id=$2 AND version=$3", [
        event,
        c.id,
        c.version,
      ])
    ).rows[0];
    check(t, stale, 409);
    scope(t.dept);
    if (c.status === "Delete") {
      gate("teams");
      check(t.status === "Draft");
      await db.query("DELETE FROM teams WHERE id=$1", [c.id]);
    } else {
      check(admin && (c.status === "Draft" || t.status === "Submitted"));
      if (c.status === "Approved") {
        const members = (await db.query("SELECT player_id AS id,role FROM members WHERE team_id=$1", [c.id]))
          .rows;
        validateTeam({ ...t, members }, settings, true);
      }
      await db.query("UPDATE teams SET status=$2,version=version+1 WHERE id=$1", [c.id, c.status]);
    }
    return audit(c.status + " " + c.id);
  }
  gate("teams");
  if (c.submit) gate("submissions");
  const { dept, sport, gender, name, format, members } = c.data;
  scope(dept);
  validateTeam(c.data, settings, c.submit);
  const valid = await db.query(
    "SELECT id FROM players WHERE season=$1 AND id=ANY($2::uuid[]) AND details->>'dept'=$3 AND details->>'gender'=$4",
    [event, members.map((m) => m.id), dept, gender],
  );
  check(valid.rowCount === members.length, "Check the players and division.", 400);
  const status = c.submit ? "Submitted" : "Draft";
  const args = [event, dept, sport, gender, format, name, status];
  const result = c.id
    ? await db.query(
        `UPDATE teams SET name=$6,status=$7,version=version+1
    WHERE season=$1 AND dept=$2 AND sport=$3 AND gender=$4 AND format=$5 AND id=$8 AND version=$9 AND status='Draft' RETURNING id`,
        [...args, c.id, c.version],
      )
    : await db.query(
        "INSERT INTO teams(season,dept,sport,gender,format,name,status) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id",
        args,
      );
  check(result.rowCount, stale, 409);
  const id = result.rows[0].id;
  await db.query("DELETE FROM members WHERE team_id=$1", [id]);
  await db.query(
    `INSERT INTO members(season,team_id,sport,format,player_id,role,position)
    SELECT $1,$2,$3,$4,id,role,position FROM jsonb_to_recordset($5) AS m(id uuid,role text,position integer)`,
    [event, id, sport, format, JSON.stringify(members.map((m, position) => ({ ...m, position })))],
  );
  return audit(status + " " + id);
}
export function failure(error: unknown) {
  if (error instanceof Problem) return Response.json({ error: error.message }, { status: error.status });
  if (error instanceof ZodError) {
    const issue = error.issues[0];
    return Response.json({ error: issue.path.join(".") + " — " + issue.message }, { status: 400 });
  }
  const code = (error as { code?: string })?.code;
  if (code === "23505")
    return Response.json(
      { error: "Already used. Check for a duplicate account, roll number, UPI reference, team or player." },
      { status: 409 },
    );
  console.error("Festival operation failed", code || "unknown");
  return Response.json({ error: "Service unavailable. Refresh before retrying." }, { status: 503 });
}
