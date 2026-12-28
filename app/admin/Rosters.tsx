import { useState } from "react";
import {
  canonical,
  deptName,
  genders,
  isOpen,
  player,
  rollKey,
  sportName,
  yearsFor,
  type Player,
  type Team,
} from "@/lib/model";
import ConfirmAction from "./ConfirmAction";
import DepartmentYear from "../components/DepartmentYear";
import { sports } from "../data/sports";
import { ChooseDept, Downloads, Importer, Pages, type Props } from "./shared";

const columns = ["name", "email", "phone", "dept", "year", "division", "roll", "gender"];
function PlayerDepartment({
  allowed,
  dept,
  edit,
  admin,
}: {
  admin: boolean;
  allowed: Props["allowed"];
  dept: string;
  edit?: Player;
}) {
  const [branch, setBranch] = useState(edit?.dept || dept || allowed[0].slug);
  const [year, setYear] = useState(edit?.year || yearsFor(branch)[0]);
  return (
    <>
      <ChooseDept
        allowed={edit && !admin ? allowed.filter((d) => d.slug === edit.dept) : allowed}
        dept={branch}
        onChange={(value) => {
          setBranch(value);
          if (!yearsFor(value).includes(year)) setYear(yearsFor(value)[0]);
        }}
      />
      <DepartmentYear dept={branch} year={year} change={setYear} />
    </>
  );
}
export function Players({ data, allowed, dept, run, admin }: Props) {
  const [pending, confirmChange] = useState<{ player: Player; replacement?: Player; teams: Team[] }>();
  const memberships = (id: string) => data.teams.filter((t) => t.members.some((m) => m.id === id));
  const canEdit = admin || isOpen(data.settings, "teams");
  const [edit, set] = useState<Player>();
  const [q, search] = useState("");
  const [batch, load] = useState<Record<string, string>[]>([]);
  const rows = data.players.filter(
    (p) =>
      (!dept || p.dept === dept) &&
      [p.name, p.email, p.roll, p.phone].join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  const open = isOpen(data.settings, "teams");
  const keys = new Set(data.players.flatMap((p) => [canonical(p.email), rollKey(p)]));
  const issues: string[] = [];
  const valid = batch.flatMap((row, i) => {
    const parsed = player.safeParse(row);
    if (!parsed.success) {
      issues.push(
        "Row " + (i + 2) + " — check " + parsed.error.issues.map((e) => e.path.join(".")).join(", "),
      );
      return [];
    }
    const p = parsed.data;
    if (!allowed.some((d) => d.slug === p.dept) || keys.has(canonical(p.email)) || keys.has(rollKey(p)))
      issues.push("Row " + (i + 2) + " — duplicate or unassigned department");
    keys.add(canonical(p.email));
    keys.add(rollKey(p));
    return [p];
  });
  return (
    <>
      {pending && (
        <ConfirmAction
          title={pending.replacement ? "Change player eligibility?" : "Delete player?"}
          confirm={pending.replacement ? "Save and remove from teams" : "Delete player"}
          danger
          onCancel={() => confirmChange(undefined)}
          onAccept={async () => {
            const { player: p, replacement, teams } = pending;
            const identifiers = {
              id: p.id,
              version: p.version,
              teams: teams.map(({ id, version }) => ({ id, version })),
            };
            const ok = await run(
              replacement
                ? { action: "players", ...identifiers, data: [replacement] }
                : { action: "deletePlayer", ...identifiers },
              replacement ? "Player updated" : "Player removed",
            );
            if (ok) set(undefined);
            return ok;
          }}
        >
          <p>
            <b>{pending.player.name}</b> · {deptName(pending.player.dept)} · Roll {pending.player.roll}
          </p>
          {!pending.replacement && (
            <p>This permanently removes the player from the event. Their jersey order stays unchanged.</p>
          )}
          {pending.teams.length > 0 && (
            <>
              <p>
                The player will be removed from the following teams. These teams will return to draft for
                roster review.
              </p>
              <ul>
                {pending.teams.map((t) => (
                  <li key={t.id}>
                    {t.name} · {sportName(t.sport)} · {t.status}
                  </li>
                ))}
              </ul>
            </>
          )}
        </ConfirmAction>
      )}
      {open || (admin && edit) ? (
        <details key={edit?.id || "new"} open={!!edit} className="editor">
          <summary>{edit ? "Edit player" : "Add player +"}</summary>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const form = e.currentTarget;
              const row = Object.fromEntries(new FormData(form)) as unknown as Player;
              if (admin && edit && (row.gender !== edit.gender || row.dept !== edit.dept)) {
                const teams = memberships(edit.id);
                if (teams.length) {
                  confirmChange({ player: edit, replacement: row, teams });
                  return;
                }
              }
              if (
                await run(
                  { action: "players", id: edit?.id, version: edit?.version, data: [row] },
                  "Player saved",
                )
              ) {
                set(undefined);
                form.reset();
              }
            }}
          >
            <div className="ops-fields">
              <label>
                Full name
                <input name="name" required defaultValue={edit?.name} />
              </label>
              <label>
                Personal Gmail
                <input name="email" required type="email" defaultValue={edit?.email} />
              </label>
              <label>
                Mobile
                <input name="phone" type="tel" required pattern="[6-9][0-9]{9}" defaultValue={edit?.phone} />
              </label>
              <PlayerDepartment {...{ allowed, dept, edit, admin }} />
              <label>
                Division
                <input required name="division" maxLength={8} defaultValue={edit?.division} />
              </label>
              <label>
                Roll number
                <input required name="roll" defaultValue={edit?.roll} />
              </label>
              <label>
                Gender
                <select name="gender" defaultValue={edit?.gender}>
                  {genders.map((y) => (
                    <option key={y}>{y}</option>
                  ))}
                </select>
              </label>
            </div>
            <div className="pk-row">
              <button className="op-btn">Save player</button>
              {edit && (
                <button type="button" onClick={() => set(undefined)}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </details>
      ) : (
        <p>
          {admin
            ? "New entries are closed. You can still edit or delete existing players."
            : "Roster changes are closed."}
        </p>
      )}
      {open && (
        <details className="editor">
          <summary>Import players from CSV or Excel</summary>
          <p>
            Up to 2,000 rows. Use FE for fy only, SE, TE or BE for all other departments, and Male or Female.
            Department codes are {allowed.map((d) => d.slug).join(", ")}. Format roll numbers as text.
          </p>
          <Importer columns={columns} load={load} />
          {batch.length > 0 && (
            <>
              <p>
                {batch.length} rows · {issues.length} issues
              </p>
              {issues.slice(0, 10).map((s) => (
                <div key={s}>{s}</div>
              ))}
              <button
                className="op-btn"
                disabled={!!issues.length || batch.length > 2000}
                onClick={async () => {
                  if (await run({ action: "players", data: valid }, "Players imported")) load([]);
                }}
              >
                Confirm import
              </button>
              <button className="text-btn" onClick={() => load([])}>
                Clear file
              </button>
            </>
          )}
        </details>
      )}
      <div className="control">
        <label>
          Search players
          <input
            value={q}
            onChange={(e) => search(e.target.value)}
            placeholder="Name, email, roll or phone"
          />
        </label>
        <Downloads kind="players" {...{ dept, q }} />
      </div>
      <Pages
        rows={rows}
        render={(p) => (
          <div key={p.id} className="record player-row">
            <div>
              <b>{p.name}</b>
              <small>
                {deptName(p.dept)} · {p.year} {p.division} / {p.roll} · {p.gender}
              </small>
            </div>
            <div>
              {p.email}
              <small>{p.phone}</small>
            </div>
            <div>
              {data.teams
                .filter((t) => t.members.some((m) => m.id === p.id))
                .map((t) => t.name)
                .join(", ")}
            </div>
            <div className="row-actions">
              {canEdit && (
                <button
                  className="op-btn"
                  onClick={() => {
                    set(p);
                    window.scrollTo(0, 0);
                  }}
                >
                  Edit
                </button>
              )}
              {admin && (
                <button
                  className="danger-link"
                  onClick={() => confirmChange({ player: p, teams: memberships(p.id) })}
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        )}
      />
    </>
  );
}
type Draft = Omit<Team, "version" | "created" | "id" | "status"> & Partial<Team>;
export function Teams({ data, allowed, dept, run, admin }: Props) {
  const [draft, set] = useState<Draft>();
  const [q, search] = useState("");
  const [sport, filter] = useState("");
  const open = isOpen(data.settings, "teams");
  const rows = data.teams.filter((t) => (!dept || t.dept === dept) && (!sport || t.sport === sport));
  const rules = draft && data.settings.rules[draft.sport];
  const players = draft
    ? data.players.filter(
        (p) =>
          p.dept === draft.dept &&
          p.gender === draft.gender &&
          [p.name, p.roll, p.email].join(" ").toLowerCase().includes(q.toLowerCase()),
      )
    : [];
  function division(slug: string) {
    return {
      sport: slug,
      gender: (sports.find((s) => s.slug === slug)?.eligibility === "Girls only"
        ? "Female"
        : "Male") as Team["gender"],
      format: data.settings.rules[slug].formats[0],
      members: [],
    };
  }
  async function save(submit: boolean) {
    if (
      draft &&
      (await run(
        { action: "team", data: draft, id: draft.id, version: draft.version, submit },
        submit ? "Team submitted" : "Draft saved",
      ))
    )
      set(undefined);
  }
  return (
    <>
      <div className="control">
        <label>
          Sport
          <select value={sport} onChange={(e) => filter(e.target.value)}>
            <option value="">All sports</option>
            {sports.map((s) => (
              <option key={s.slug} value={s.slug}>
                {s.name}
              </option>
            ))}
          </select>
        </label>
        {open && !draft && (
          <button
            className="op-btn"
            onClick={() => {
              search("");
              set({ name: "", dept: dept || allowed[0].slug, ...division(sport || "cricket") });
            }}
          >
            New team +
          </button>
        )}
        <Downloads kind="teams" {...{ dept, sport }} />
      </div>
      {!open && <p>Roster changes are closed.</p>}
      {draft && rules && (
        <div className="editor">
          <h2>{draft.id ? "Edit team" : "New team"}</h2>
          <div className="ops-fields">
            <label>
              Team name
              <input value={draft.name} onChange={(e) => set({ ...draft, name: e.target.value })} />
            </label>
            <label>
              Department
              <select
                disabled={!!draft.id}
                value={draft.dept}
                onChange={(e) => set({ ...draft, dept: e.target.value, members: [] })}
              >
                {allowed.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.shortName}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Sport
              <select
                disabled={!!draft.id}
                value={draft.sport}
                onChange={(e) => set({ ...draft, ...division(e.target.value) })}
              >
                {sports.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Format
              <select
                disabled={!!draft.id}
                value={draft.format}
                onChange={(e) => set({ ...draft, format: e.target.value as Team["format"], members: [] })}
              >
                {rules.formats.map((f) => (
                  <option key={f}>{f}</option>
                ))}
              </select>
            </label>
            <label>
              Division
              <select
                disabled={
                  !!draft.id || sports.find((s) => s.slug === draft.sport)?.eligibility !== "Boys & Girls"
                }
                value={draft.gender}
                onChange={(e) => set({ ...draft, gender: e.target.value as Team["gender"], members: [] })}
              >
                {genders.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Find a player
              <input value={q} onChange={(e) => search(e.target.value)} />
            </label>
          </div>
          <p>
            {draft.members.length} selected ·{" "}
            {draft.format === "Team"
              ? rules.min +
                "–" +
                rules.max +
                " starters, including one captain. Up to " +
                rules.bench +
                " reserves."
              : draft.format === "Singles"
                ? "Select one player."
                : "Select two players."}
          </p>
          {!players.length && <p>No matching players. Add them in Players first.</p>}
          <div className="picker">
            {players.map((p) => {
              const selected = draft.members.find((m) => m.id === p.id);
              const taken = data.teams.find(
                (t) =>
                  t.id !== draft.id &&
                  t.sport === draft.sport &&
                  t.format === draft.format &&
                  t.members.some((m) => m.id === p.id),
              );
              const rest = draft.members.filter((m) => m.id !== p.id);
              return (
                <div className="record" key={p.id}>
                  <label>
                    <input
                      type="checkbox"
                      disabled={!!taken}
                      checked={!!selected}
                      onChange={(e) =>
                        set({
                          ...draft,
                          members: e.target.checked ? [...rest, { id: p.id, role: "Player" }] : rest,
                        })
                      }
                    />
                    {p.name} · {p.year} {p.division} / {p.roll}
                  </label>
                  {taken && <small>On {taken.name}</small>}
                  {selected && draft.format === "Team" && (
                    <select
                      aria-label={p.name + " role"}
                      value={selected.role}
                      onChange={(e) =>
                        set({
                          ...draft,
                          members: [...rest, { id: p.id, role: e.target.value as typeof selected.role }],
                        })
                      }
                    >
                      {["Player", "Captain", "Vice captain", "Reserve"].map((r) => (
                        <option key={r}>{r}</option>
                      ))}
                    </select>
                  )}
                </div>
              );
            })}
          </div>
          <div className="pk-row">
            <button className="op-btn" onClick={() => save(false)}>
              Save draft
            </button>
            <button
              className="op-btn"
              disabled={!isOpen(data.settings, "submissions")}
              onClick={() => save(true)}
            >
              Submit & lock
            </button>
            <button onClick={() => set(undefined)}>Cancel</button>
          </div>
        </div>
      )}
      <Pages
        rows={rows}
        render={(t) => (
          <details className="editor">
            <summary>
              {t.name} · {deptName(t.dept)} / {sportName(t.sport)} / {t.format} / {t.gender} ·{" "}
              {t.members.length} · {t.status}
            </summary>
            {t.members.map((m) => {
              const p = data.players.find((p) => p.id === m.id);
              return (
                <p key={m.id}>
                  {p?.name} / {p?.roll} · {m.role}
                </p>
              );
            })}
            <div className="pk-row">
              {t.status === "Draft" && open && (
                <>
                  <button
                    className="op-btn"
                    onClick={() => {
                      set(t);
                      search("");
                      window.scrollTo(0, 0);
                    }}
                  >
                    Edit roster
                  </button>
                  <button
                    onClick={() =>
                      confirm("Delete this draft?") &&
                      run({ action: "decide", id: t.id, version: t.version, status: "Delete" })
                    }
                  >
                    Delete
                  </button>
                </>
              )}
              {admin && t.status === "Submitted" && (
                <button
                  className="op-btn"
                  onClick={() => run({ action: "decide", id: t.id, version: t.version, status: "Approved" })}
                >
                  Approve
                </button>
              )}
              {admin && t.status !== "Draft" && (
                <button
                  className="op-btn"
                  onClick={() => run({ action: "decide", id: t.id, version: t.version, status: "Draft" })}
                >
                  Reopen
                </button>
              )}
              <Downloads kind="teams" team={t.id} />
            </div>
          </details>
        )}
      />
    </>
  );
}
