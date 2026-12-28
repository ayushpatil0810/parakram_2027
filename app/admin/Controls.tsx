import PaymentQR from "./PaymentQR";
import { useState } from "react";
import { deptName, formats, gates, labels, type Settings } from "@/lib/model";
import { sports } from "../data/sports";
import { ChooseDept, Downloads, type Props } from "./shared";
export function Access({ data, allowed, dept, run }: Props) {
  return (
    <>
      <form
        className="control"
        onSubmit={async (e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const f = new FormData(form);
          if (
            await run(
              { action: "assign", email: String(f.get("email")), dept: String(f.get("dept")), remove: false },
              "Coordinator added",
            )
          )
            form.reset();
        }}
      >
        <label>
          Personal Gmail
          <input type="email" name="email" required />
        </label>
        <ChooseDept {...{ allowed, dept }} />
        <button className="op-btn">Add coordinator +</button>
      </form>
      <Downloads kind="coordinators" dept={dept} />
      {data.staff
        .filter((s) => !dept || s.dept === dept)
        .map((s) => (
          <div key={s.email + s.dept} className="record">
            <b>{deptName(s.dept)}</b>
            <span>{s.email}</span>
            <button
              className="op-btn"
              onClick={() =>
                confirm("Remove access for " + s.email + "?") &&
                run({ action: "assign", ...s, remove: true }, "Access removed")
              }
            >
              Remove
            </button>
          </div>
        ))}
    </>
  );
}
const india = (s: string) => (s ? new Date(Date.parse(s) + 19800000).toISOString().slice(0, 16) : "");
export function Controls({ data, run }: Props) {
  const [s, set] = useState<Settings>(data.settings);
  function rule(slug: string, patch: Partial<Settings["rules"][string]>) {
    set({ ...s, rules: { ...s.rules, [slug]: { ...s.rules[slug], ...patch } } });
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run({ action: "settings", data: s, version: data.version }, "Settings saved");
      }}
    >
      <div className="ops-fields">
        <label>
          Price for new orders (₹)
          <input
            type="number"
            required
            min={1}
            max={10000}
            value={s.price || ""}
            onChange={(e) => set({ ...s, price: Number(e.target.value) })}
          />
        </label>
        <label>
          Pickup instructions
          <input value={s.pickup} maxLength={240} onChange={(e) => set({ ...s, pickup: e.target.value })} />
        </label>
      </div>
      <PaymentQR data={data} run={run} />
      <h2>Windows</h2>
      <p>
        Check to open. Optional cutoffs use Indian Standard Time. New orders require payment submissions too.
      </p>
      {gates.map((key) => {
        const gate = s.windows[key];
        return (
          <div className="record" key={key}>
            <label>
              <input
                type="checkbox"
                checked={gate.open}
                onChange={(e) =>
                  set({ ...s, windows: { ...s.windows, [key]: { ...gate, open: e.target.checked } } })
                }
              />
              {labels[key]}
            </label>
            <label>
              Close at (IST)
              <input
                type="datetime-local"
                value={india(gate.until)}
                onChange={(e) =>
                  set({
                    ...s,
                    windows: {
                      ...s.windows,
                      [key]: {
                        ...gate,
                        until: e.target.value ? new Date(e.target.value + ":00+05:30").toISOString() : "",
                      },
                    },
                  })
                }
              />
            </label>
          </div>
        );
      })}
      <h2>Team rules</h2>
      <p>Limits apply to the team format. Singles and doubles use one and two players respectively.</p>
      {sports.map(({ name, slug }) => {
        const r = s.rules[slug];
        return (
          <div className="record" key={slug}>
            <b>{name}</b>
            <div className="pk-row">
              {formats.map((f) => (
                <label key={f}>
                  <input
                    type="checkbox"
                    checked={r.formats.includes(f)}
                    onChange={(e) =>
                      rule(slug, {
                        formats: e.target.checked ? [...r.formats, f] : r.formats.filter((x) => x !== f),
                      })
                    }
                  />
                  {f}
                </label>
              ))}
            </div>
            {r.formats.includes("Team") && (
              <div className="rule">
                {(["min", "max", "bench"] as const).map((key) => (
                  <label key={key}>
                    {key}
                    <input
                      required
                      type="number"
                      min={key === "bench" ? 0 : 1}
                      max={key === "bench" ? 30 : 50}
                      value={r[key]}
                      onChange={(e) => rule(slug, { [key]: Number(e.target.value) })}
                    />
                  </label>
                ))}
              </div>
            )}
          </div>
        );
      })}
      <button className="op-btn">Save settings ↗</button>
    </form>
  );
}
