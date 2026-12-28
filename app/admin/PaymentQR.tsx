import Image from "next/image";
import { useState } from "react";
import type { Props } from "./shared";

export default function PaymentQR({ data, run }: Pick<Props, "data" | "run">) {
  const [file, select] = useState("");
  const [error, warn] = useState("");
  return (
    <section className="payment-control">
      <h2>UPI payment QR</h2>
      <p>
        Customers see the active image at checkout. Use a reusable QR without a fixed amount. Verify the
        recipient in your payment app before activating it.
      </p>
      <div className="pk-row">
        {data.qrId ? (
          <figure>
            <Image
              width={196}
              height={196}
              alt="Current payment QR"
              src={"/api/payment-qr?v=" + data.qrId}
              unoptimized
            />
            <figcaption>Active QR</figcaption>
          </figure>
        ) : (
          <b>No QR uploaded yet</b>
        )}
        {file && (
          <figure>
            <Image src={file} unoptimized width={196} height={196} alt="New QR preview" />
            <figcaption>Replacement preview</figcaption>
          </figure>
        )}
      </div>
      <label>
        Choose QR image · PNG, JPEG or WebP · 2 MB maximum
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={(e) => {
            const f = e.target.files?.[0];
            e.target.value = "";
            if (!f) return;
            warn("");
            select("");
            if (!["image/png", "image/webp", "image/jpeg"].includes(f.type) || f.size > 2 * 1024 * 1024) {
              warn("Choose a PNG, JPEG or WebP under 2 MB.");
              return;
            }
            const reader = new FileReader();
            reader.onload = () => select(String(reader.result));
            reader.onerror = () => warn("Image could not be read.");
            reader.readAsDataURL(f);
          }}
        />
      </label>
      {error && <p role="alert">{error}</p>}
      {file && (
        <div className="pk-row">
          <button
            type="button"
            className="op-btn"
            onClick={async () => {
              if (
                confirm("Make this QR active for all unpaid orders?") &&
                (await run(
                  { action: "replaceQR", previous: data.qrId, image: file.split(",")[1] },
                  "Payment QR updated",
                ))
              )
                select("");
            }}
          >
            Activate QR
          </button>
          <button type="button" onClick={() => select("")}>
            Cancel
          </button>
        </div>
      )}
    </section>
  );
}
