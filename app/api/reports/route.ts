import { actorFor, failure, identity, log, Problem, transaction, workspace } from "@/lib/festival";
import { deptName, paid, sportName, type Workspace } from "@/lib/model";
import ExcelJS from "exceljs";
import PDFDocument from "pdfkit";

export const maxDuration = 60;
type Cell = string | number;
type Row = Record<string, Cell>;
const date = (s: string | null) =>
  s ? new Date(s).toLocaleString("en-GB", { timeZone: "Asia/Kolkata" }) : "";
function report(data: Workspace, params: URLSearchParams, kind: string): Row[] {
  const admin = data.actor.role === "admin";
  const q = params.get("q")?.toLowerCase() || "",
    dept = params.get("dept"),
    sport = params.get("sport"),
    team = params.get("team"),
    status = params.get("status");
  const inside = (d: { dept: string }) => !dept || d.dept === dept;
  const players = new Map(data.players.map((p) => [p.id, p]));
  const find = (...args: string[]) => args.join(" ").toLowerCase().includes(q);
  if (kind === "activity" && admin)
    return data.logs.flatMap(
      (l) =>
        l.detail
          .match(/[\s\S]{1,800}/g)
          ?.map((chunk) => ({ Time: date(l.created), Actor: l.actor, Action: l.action, Detail: chunk })) ||
        [],
    );
  if (kind === "coordinators" && admin)
    return data.staff.filter(inside).map((s) => ({ Department: deptName(s.dept), Email: s.email }));
  const player = (id: string) => {
    const p = players.get(id);
    return p
      ? {
          Player: p.name,
          Email: p.email,
          Phone: p.phone,
          Roll: p.roll,
          Year: p.year,
          Division: p.division,
          Gender: p.gender,
          Added: date(p.created),
        }
      : { Player: "", Email: "", Phone: "", Roll: "", Year: "", Division: "", Gender: "", Added: "" };
  };
  if (kind === "players")
    return data.players
      .filter((p) => inside(p) && find(p.name, p.email, p.roll, p.phone))
      .map((p) => ({ Department: deptName(p.dept), ...player(p.id) }));
  if (kind === "teams")
    return data.teams
      .filter((t) => inside(t) && (!team || t.id === team) && (!sport || t.sport === sport))
      .flatMap((t) =>
        (t.members.length ? t.members : [{ role: "", id: "" }]).map((m) => ({
          Team: t.name,
          Department: deptName(t.dept),
          Sport: sportName(t.sport),
          Format: t.format,
          Category: t.gender,
          Status: t.status,
          Role: m.role,
          ...player(m.id),
        })),
      );
  const orders = data.orders.filter(inside);
  const verified = orders.filter((o) => paid(o.status));
  const kit = (o: (typeof orders)[number]) => ({
    Order: o.id.slice(0, 8).toUpperCase(),
    Department: deptName(o.dept),
    Size: o.size,
    Print: o.print,
    Number: o.number,
  });
  if (kind === "printing" && admin)
    return verified
      .map(kit)
      .sort((a, b) => a.Department.localeCompare(b.Department) || a.Size.localeCompare(b.Size));
  if (kind === "distribution")
    return verified.map((o) => ({
      ...kit(o),
      Name: o.name,
      Year: o.year,
      Division: o.division,
      Roll: o.roll,
      Status: o.status,
      Collected: date(o.collected),
      Signature: "____________",
    }));
  if (kind === "orders")
    return orders
      .filter(
        (o) => (!status || o.status === status) && find(o.name, o.email, o.roll, o.id, o.reference, o.print),
      )
      .map((o) => {
        const row: Row = {
          ...kit(o),
          Name: o.name,
          Email: o.email,
          Year: o.year,
          Division: o.division,
          Roll: o.roll,
          Gender: o.gender,
          INR: o.price,
          Status: o.status,
          Ordered: date(o.created),
          Verified: date(o.verified),
          Collected: date(o.collected),
        };
        if (admin) {
          row.Reference = o.reference;
          row.Note = o.note;
        }
        return row;
      });
  throw new Problem("Unavailable report.", 403);
}
async function excel(rows: Row[]) {
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet("Parakram 2027", { views: [{ state: "frozen", ySplit: 1 }] });
  const cols = Object.keys(rows[0] || { Result: "" });
  sheet.columns = cols.map((key) => ({
    header: key,
    key,
    width: Math.min(
      52,
      Math.max(key.length + 5, 14, ...rows.slice(0, 100).map((r) => String(r[key]).length + 3)),
    ),
  }));
  sheet.addRows(rows.length ? rows : [{ Result: "No records" }]);
  sheet.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: cols.length } };
  const header = sheet.getRow(1);
  header.font = { bold: true, color: { argb: "FFFFFFFF" } };
  header.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF1038DC" } };
  header.height = 24;
  return book.xlsx.writeBuffer();
}
async function pdf(rows: Row[], kind: string) {
  const doc = new PDFDocument({ size: "A4", layout: "landscape", margin: 28, autoFirstPage: false });
  const chunks: Buffer[] = [];
  const result = new Promise<Buffer>((resolve, reject) => {
    doc.on("data", (c) => chunks.push(c));
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
  let pageNumber = 0,
    y = 0;
  const cols = Object.keys(rows[0] || { Result: "" });
  const lines: string[][] = [];
  for (let i = 0; i < cols.length; i += 6) lines.push(cols.slice(i, i + 6));
  function page() {
    doc.addPage();
    y = 72;
    doc
      .font("Helvetica-Bold")
      .fontSize(17)
      .fillColor("#1038dc")
      .text("PARAKRAM 2027    /    " + kind.toUpperCase(), 28, 28);
    doc.fontSize(10).text(rows.length + " records    /    IST    /    Page " + ++pageNumber, 575, 31, {
      width: 236,
      align: "right",
    });
    doc.moveTo(28, 57).lineTo(812, 57).stroke("#1038dc");
  }
  page();
  if (!rows.length) doc.text("No matching records.", 28, y);
  for (const row of rows) {
    const parts = lines.map((keys) => {
      const w = 784 / keys.length;
      const cells = keys.map((key) => {
        const value = String(row[key] ?? "");
        const font = /[\u0900-\u097F]/.test(value)
          ? process.cwd() +
            "/node_modules/@fontsource/tiro-devanagari-marathi/files/tiro-devanagari-marathi-devanagari-400-normal.woff2"
          : "Helvetica";
        return {
          key,
          value,
          font,
          h: doc
            .font(font)
            .fontSize(10)
            .heightOfString(value, { width: w - 10 }),
        };
      });
      return { cells, w, h: Math.max(12, ...cells.map((c) => c.h)) + 14 };
    });
    if (y + parts.reduce((n, l) => n + l.h, 0) > 552) page();
    for (const { cells, w, h } of parts) {
      cells.forEach(({ key, value, font }, i) => {
        const x = 28 + i * w;
        doc
          .fillColor("#1038dc")
          .font("Helvetica-Bold")
          .fontSize(8)
          .text(key.toUpperCase(), x, y, { width: w - 10 });
        doc
          .fillColor("#0c1017")
          .font(font)
          .fontSize(10)
          .text(value, x, y + 10, { width: w - 10 });
      });
      y += h;
    }
    doc
      .moveTo(28, y + 1)
      .lineTo(812, y + 1)
      .stroke("#c0c5d1");
    y += 8;
  }
  doc.end();
  return result;
}
export async function GET(req: Request) {
  try {
    const user = await identity(req);
    const params = new URL(req.url).searchParams;
    const kind = params.get("kind") || "",
      format = params.get("format");
    if (format !== "pdf" && format !== "xlsx") throw new Problem("Unknown format.");
    const rows = await transaction(async (db) => {
      const data = await workspace(db, await actorFor(db, user), kind === "activity");
      const result = report(data, params, kind);
      await log(db, data.actor, "export", kind + " " + format + " / " + result.length);
      return result;
    });
    const bytes = format === "xlsx" ? await excel(rows) : await pdf(rows, kind);
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Disposition": `attachment; filename="parakram-${kind}.${format}"`,
        "Content-Type":
          format === "pdf"
            ? "application/pdf"
            : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch (e) {
    return failure(e);
  }
}
