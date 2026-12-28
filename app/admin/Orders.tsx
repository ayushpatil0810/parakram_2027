import { useEffect, useRef, useState } from "react";
import { deptName, isOpen, stages, type Order, type Command } from "@/lib/model";
import ConfirmAction from "./ConfirmAction";
import { Downloads, Importer, Pages, type Props } from "./shared";

function Camera({ scan }: { scan: (value: string) => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, set] = useState(false);
  useEffect(() => {
    let done = false,
      stop: (() => void) | undefined;
    async function start() {
      const { BrowserQRCodeReader } = await import("@zxing/browser");
      if (done) return;
      const controls = await new BrowserQRCodeReader().decodeFromVideoDevice(
        undefined,
        video.current!,
        (result) => {
          if (!result || done) return;
          done = true;
          scan(result.getText());
        },
      );
      stop = () => controls.stop();
      if (done) stop();
    }
    start().catch(() => set(true));
    return () => {
      done = true;
      stop?.();
    };
  }, [scan]);
  return failed ? (
    <p>Camera unavailable. Use the code on the student’s pass.</p>
  ) : (
    <video ref={video} muted playsInline width={320} />
  );
}
type Next = Extract<Command, { action: "review" }>["status"];
export default function Orders({ admin, data, dept, run }: Props) {
  const [undo, setUndo] = useState<Order>();
  const [q, search] = useState("");
  const [status, filter] = useState("");
  const [bank, setBank] = useState<Record<string, string>[]>([]);
  const [camera, setCamera] = useState(false);
  const [pass, setPass] = useState("");
  const [invalid, warn] = useState("");
  const inside = data.orders.filter((o) => !dept || dept === o.dept);
  const rows = inside.filter(
    (o) =>
      (!status || o.status === status) &&
      [o.name, o.email, o.roll, o.id, o.reference, o.print].join(" ").toLowerCase().includes(q.toLowerCase()),
  );
  const collecting = isOpen(data.settings, "collection");
  const refs = new Map<string, number>();
  for (const b of bank) {
    const ref = b.reference.toUpperCase();
    refs.set(ref, refs.has(ref) ? NaN : Number(b.amount.replace(/[,₹]/g, "")));
  }
  const matches = inside.filter((o) => o.status === "Under review" && refs.get(o.reference) === o.price);
  async function review(selected: Order[], next: Next, note = "") {
    if (!confirm(next + " — update " + selected.length + " order(s)?")) return false;
    return run(
      { action: "review", items: selected.map(({ id, version }) => ({ id, version })), status: next, note },
      "Updated " + selected.length + " order(s)",
    );
  }
  function scan(text: string) {
    setCamera(false);
    const [, id, token] = text.split(":");
    const found = inside.find((o) => o.id === id && o.status === "Ready for pickup");
    if (!found || !token || !text.startsWith("PK27:")) {
      warn("No matching pickup pass in this department.");
      return;
    }
    warn("");
    filter("Ready for pickup");
    search(id);
    setPass(token);
  }
  return (
    <>
      {undo && (
        <ConfirmAction
          title="Undo payment verification?"
          confirm="Return to review"
          danger
          reasonLabel="Reason for the activity log"
          onCancel={() => setUndo(undefined)}
          onAccept={(reason) =>
            run(
              { action: "undoVerification", id: undo.id, version: undo.version, reason },
              "Payment returned to review",
            )
          }
        >
          <p>
            <b>{undo.name}</b> · ₹{undo.price} · {undo.reference}
          </p>
          <p>
            The reference stays on file. This order will leave the paid lists and any pickup pass will stop
            working. Check any bulk order files you already downloaded.
          </p>
        </ConfirmAction>
      )}
      <div className="control">
        <label>
          Find an order
          <input
            placeholder={admin ? "Name, roll or reference" : "Name or roll number"}
            value={q}
            onChange={(e) => {
              search(e.target.value);
              setPass("");
            }}
          />
        </label>
        <label>
          Status
          <select
            value={status}
            onChange={(e) => {
              filter(e.target.value);
              setPass("");
            }}
          >
            <option value="">All orders</option>
            {stages.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <Downloads kind="orders" {...{ dept, status, q }} />
      </div>
      <div className="report-links">
        {admin && <Downloads kind="printing" dept={dept} />}
        <Downloads kind="distribution" dept={dept} />
        {collecting && (
          <button className="op-btn" onClick={() => setCamera(!camera)}>
            {camera ? "Close camera" : "Scan pickup QR"}
          </button>
        )}
      </div>
      {camera && <Camera scan={scan} />}
      {invalid && <p role="alert">{invalid}</p>}
      {admin && (
        <details className="editor">
          <summary>Match UPI credits with pending orders</summary>
          <p>
            Import settled credits only, with reference and amount in rupees. The file stays on this device.
            Matching uses the selected department, independent of search or status.
          </p>
          <Importer columns={["reference", "amount"]} load={setBank} />
          {bank.length > 0 && (
            <>
              <p>
                {matches.length} exact matches · {bank.length - matches.length} unmatched or duplicate rows
              </p>
              <div className="picker">
                {matches.map((o) => (
                  <p key={o.id}>
                    {o.name} · {o.reference} · ₹{o.price}
                  </p>
                ))}
              </div>
              <button
                className="op-btn"
                disabled={!matches.length}
                onClick={async () => {
                  if (await review(matches, "Confirmed")) setBank([]);
                }}
              >
                Approve matched credits
              </button>
              <button className="text-btn" onClick={() => setBank([])}>
                Clear file
              </button>
            </>
          )}
        </details>
      )}
      {admin && rows.length > 0 && status === "Confirmed" && (
        <button className="op-btn" onClick={() => review(rows, "Ready for pickup")}>
          Mark {rows.length} filtered {rows.length === 1 ? "jersey" : "jerseys"} ready for pickup
        </button>
      )}
      <Pages
        rows={rows}
        render={(o) => (
          <div className="order-record" key={o.id}>
            <div className="record">
              <div>
                <b>{o.name}</b>
                <small>
                  {deptName(o.dept)} · {o.year} {o.division} / {o.roll} · {o.gender}
                </small>
                <small>{o.email}</small>
              </div>
              <div>
                <b>
                  {o.print} / #{o.number}
                </b>
                <small>
                  {deptName(o.dept)} kit · {o.size}
                </small>
              </div>
              <div>
                ₹{o.price} · {o.id.slice(0, 8).toUpperCase()}
                <small>{o.reference || new Date(o.created).toLocaleDateString("en-IN")}</small>
              </div>
              <span className="order-status" data-status={o.status}>
                {o.status}
              </span>
            </div>
            {o.note && <p>{o.note}</p>}
            {admin && o.status === "Under review" && (
              <div className="pk-row">
                <button className="op-btn" onClick={() => review([o], "Confirmed")}>
                  Verify payment
                </button>
                <button
                  onClick={() => {
                    const note = prompt("What should the student correct?");
                    if (note) review([o], "Correction needed", note);
                  }}
                >
                  Request correction
                </button>
              </div>
            )}
            {admin && (o.status === "Confirmed" || o.status === "Ready for pickup") && (
              <div className="pk-row">
                {o.status === "Confirmed" && (
                  <button className="op-btn" onClick={() => review([o], "Ready for pickup")}>
                    Mark ready for pickup
                  </button>
                )}
                <button className="secondary" onClick={() => setUndo(o)}>
                  Undo verification
                </button>
              </div>
            )}
            {o.status === "Ready for pickup" && collecting && (
              <form
                className="control"
                key={o.id + pass}
                onSubmit={async (e) => {
                  e.preventDefault();
                  const token = String(new FormData(e.currentTarget).get("code"));
                  if (
                    confirm("Hand this jersey to " + o.name + "?") &&
                    (await run({ action: "collect", id: o.id, token }, "Collection recorded"))
                  ) {
                    search("");
                    setPass("");
                  }
                }}
              >
                <label>
                  Pickup code
                  <input
                    required
                    name="code"
                    defaultValue={pass}
                    autoComplete="off"
                    minLength={16}
                    maxLength={16}
                  />
                </label>
                <button className="op-btn">Confirm handover</button>
              </form>
            )}
          </div>
        )}
      />
    </>
  );
}
