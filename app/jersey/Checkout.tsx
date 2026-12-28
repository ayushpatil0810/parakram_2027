"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import { deptName, isOpen, paid, stages, type PublicData, type Command } from "@/lib/model";
import { Account } from "../components/Account";

function QR({ value, alt }: { value: string; alt: string }) {
  const [code, setCode] = useState("");
  useEffect(() => {
    let live = true;
    import("qrcode")
      .then((q) => q.toDataURL(value, { width: 480, margin: 4 }))
      .then((url) => {
        if (live) setCode(url);
      });
    return () => {
      live = false;
    };
  }, [value]);
  return code ? <Image src={code} width={176} height={176} unoptimized alt={alt} /> : null;
}
function PaymentCode({ price }: { price: number }) {
  const [url, setURL] = useState("");
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let current = "",
      version = "",
      loading = false;
    const controller = new AbortController();
    async function sync() {
      if (document.hidden || loading) return;
      loading = true;
      try {
        const response = await fetch("/api/payment-qr", {
          cache: "no-store",
          signal: controller.signal,
          headers: { "X-QR-Version": version },
        });
        if (response.status === 204) return;
        if (!response.ok) throw Error();
        const blob = await response.blob();
        if (controller.signal.aborted) return;
        if (current) URL.revokeObjectURL(current);
        current = URL.createObjectURL(blob);
        version = response.headers.get("X-QR-Version") || "";
        setURL(current);
        setFailed(false);
      } catch {
        if (!controller.signal.aborted) {
          version = "";
          setFailed(true);
          setURL("");
        }
      } finally {
        loading = false;
      }
    }
    void sync();
    const timer = setInterval(sync, 30000);
    document.addEventListener("visibilitychange", sync);
    return () => {
      controller.abort();
      clearInterval(timer);
      document.removeEventListener("visibilitychange", sync);
      if (current) URL.revokeObjectURL(current);
    };
  }, []);
  if (!url)
    return <p role="status">{failed ? "QR unavailable. Refresh before paying." : "Loading current QR…"}</p>;
  return (
    <div className="pk-scan">
      <Image
        className="payment-image"
        src={url}
        alt="Scan the current UPI payment QR"
        width={240}
        height={240}
        unoptimized
      />
      <div>
        <b>Pay ₹{price} via UPI</b>
        <small>
          Scan this QR or save it to open in your UPI app. Check the recipient and amount before paying.
        </small>
        <a className="action" href={url} download="parakram-payment.png">
          Save QR ↓
        </a>
      </div>
    </div>
  );
}
type Props = {
  data: PublicData;
  edit: () => void;
  refresh: () => void;
  run: (c: Command) => Promise<boolean>;
  busy: boolean;
};
export default function Checkout({ data, edit, refresh, run, busy }: Props) {
  const o = data.order!;
  const [ref, setRef] = useState("");
  const stage = stages.indexOf(o.status),
    review = stage === 1,
    ready = o.status === "Ready for pickup";
  const number = o.id.slice(0, 8).toUpperCase();
  const description = [
    "Your design is saved. Pay once, then send the UPI reference below.",
    "The organisers are checking your payment. Keep your UPI receipt and don’t pay again.",
    "Check your payment history before correcting your reference. Don’t pay twice.",
    "Payment verified. Your jersey is on the bulk order list. Check back for your pickup pass.",
    data.settings.pickup || "Show this pass and your student ID at the jersey counter.",
    "Your kit is off the rack. See you on the field!",
  ][stage];
  return (
    <div className="pk-pass">
      <div className="pk-meta">
        <span>PK27 / {number}</span>
        <button className="text-btn" onClick={refresh}>
          Refresh ↻
        </button>
      </div>
      <h1 className="display">{o.status}</h1>
      <ol className="pk-track">
        {["Design", "Payment", "Verified", "Pickup"].map((s, i) => (
          <li key={s} className={i <= (stage >= 4 ? 3 : stage >= 3 ? 2 : stage >= 1 ? 1 : 0) ? "on" : ""}>
            {s}
          </li>
        ))}
      </ol>
      <p>{description}</p>
      {o.note && <strong role="status">{o.note}</strong>}
      {stage < 3 &&
        !review &&
        (isOpen(data.settings, "payments") ? (
          <form
            className="pk-pay"
            onSubmit={async (e) => {
              e.preventDefault();
              await run({ action: "pay", version: o.version, reference: ref });
            }}
          >
            {data.qrId && <PaymentCode price={o.price} key={data.qrId} />}
            <label>
              UTR / UPI transaction ID
              <input
                required
                autoComplete="off"
                value={ref}
                maxLength={35}
                minLength={8}
                placeholder="From your payment receipt"
                onChange={(e) => setRef(e.target.value.trim().toUpperCase())}
              />
            </label>
            <button className="action" disabled={busy}>
              Submit for verification ↗
            </button>
          </form>
        ) : (
          <p>Payment submissions are closed. Contact the organisers if you’ve already paid.</p>
        ))}
      {ready &&
        (isOpen(data.settings, "collection") ? (
          <div className="pk-scan">
            <QR value={"PK27:" + o.id + ":" + o.token} alt="Personal pickup code" />
            <div>
              <b>Single-use pass</b>
              <small>{o.token}</small>Keep this private.
            </div>
          </div>
        ) : (
          <p>The pickup counter is closed.</p>
        ))}
      <div className="pk-stub">
        <b>
          {o.print} / #{o.number} · {deptName(o.dept)} kit · {o.size}
        </b>
        <span>
          {o.name} · {deptName(o.dept)} · {o.year} {o.division} / {o.roll} · {o.gender}
        </span>
        <span>
          {o.email} · ₹{o.price} {paid(o.status) ? "paid" : ""}
        </span>
        {o.reference && <span>UPI reference {o.reference}</span>}
        {o.verified && <span>Verified {new Date(o.verified).toLocaleString("en-IN")}</span>}
        {o.collected && <span>Collected {new Date(o.collected).toLocaleString("en-IN")}</span>}
      </div>
      <div className="pk-row">
        {stage < 4 && isOpen(data.settings, "edits") && (
          <button className="text-btn" onClick={edit}>
            Edit order
          </button>
        )}
        {paid(o.status) && (
          <button className="text-btn" onClick={() => window.print()}>
            Print / Save receipt
          </button>
        )}
      </div>
      <Account data={data} />
    </div>
  );
}
