import { actorFor, failure, identity, transaction } from "@/lib/festival";
import { event, isOpen } from "@/lib/model";

export async function GET(req: Request) {
  try {
    const user = await identity(req);
    if (!user) return new Response(null, { status: 401 });
    const row = await transaction(async (db) => {
      const actor = await actorFor(db, user);
      const { rows } = await db.query(
        `SELECT qr_id,CASE WHEN qr_id::text<>$4 THEN payment_qr END AS payment_qr,settings FROM festival WHERE season=$1 AND qr_id IS NOT NULL AND
        ($2 OR EXISTS(SELECT 1 FROM jersey_orders WHERE season=$1 AND email=$3 AND status IN ('Awaiting payment','Correction needed')))`,
        [event, actor?.role === "admin", user.email, req.headers.get("X-QR-Version") || ""],
      );
      if (!rows[0] || (actor?.role !== "admin" && !isOpen(rows[0].settings, "payments"))) return null;
      return rows[0];
    });
    if (!row) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
    if (!row.payment_qr) return new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
    return new Response(new Uint8Array(row.payment_qr), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": "image/png",
        "X-Content-Type-Options": "nosniff",
        "X-QR-Version": row.qr_id,
      },
    });
  } catch (e) {
    return failure(e);
  }
}
