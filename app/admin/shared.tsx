import { useState, type ReactNode } from "react";
import { departments } from "../data/departments";
import type { Command, Workspace } from "@/lib/model";

export type Props = {
  data: Workspace;
  admin: boolean;
  busy: boolean;
  dept: string;
  allowed: typeof departments;
  run: (cmd: Command, note?: string) => Promise<boolean>;
};

export function Downloads({
  kind,
  dept = "",
  status = "",
  team = "",
  q = "",
  sport = "",
}: {
  kind: string;
  dept?: string;
  status?: string;
  team?: string;
  q?: string;
  sport?: string;
}) {
  return (
    <div className="op-download">
      <span>
        {kind === "printing" ? "Bulk order" : kind === "distribution" ? "Pickup list" : "Export " + kind}
      </span>
      {["xlsx", "pdf"].map((format) => (
        <a
          key={format}
          href={"/api/reports?" + new URLSearchParams({ kind, dept, status, team, q, format, sport })}
          download
        >
          {format === "xlsx" ? "Excel" : "PDF"}
        </a>
      ))}
    </div>
  );
}
export function Pages<T>({ rows, render }: { rows: T[]; render: (r: T) => ReactNode }) {
  const [index, set] = useState(0);
  const last = Math.max(0, Math.ceil(rows.length / 30) - 1),
    page = Math.min(index, last);
  const nav = (
    <div className="pages">
      <span>
        {rows.length} {rows.length === 1 ? "record" : "records"}
      </span>
      {last > 0 && (
        <>
          <button disabled={!page} onClick={() => set(page - 1)}>
            ← Previous
          </button>
          {page + 1} / {last + 1}
          <button disabled={page === last} onClick={() => set(page + 1)}>
            Next →
          </button>
        </>
      )}
    </div>
  );
  return (
    <div className="desk-list">
      {nav}
      {!rows.length && <p className="empty-state">No matching records.</p>}
      {rows.slice(page * 30, page * 30 + 30).map((r, i) => (
        <div key={i}>{render(r)}</div>
      ))}
      {last > 0 && nav}
    </div>
  );
}
export function ChooseDept({
  allowed,
  dept,
  onChange,
}: Pick<Props, "allowed" | "dept"> & { onChange?: (value: string) => void }) {
  return (
    <label>
      Department
      <select
        name="dept"
        onChange={(e) => onChange?.(e.target.value)}
        required
        defaultValue={dept || allowed[0].slug}
      >
        {allowed.map((d) => (
          <option key={d.slug} value={d.slug}>
            {d.shortName}
          </option>
        ))}
      </select>
    </label>
  );
}
export async function readSheet(file: File, headers: string[]) {
  if (file.size > 2500000) throw Error("Choose a file under 2.5 MB.");
  let rows: string[][] = [];
  if (file.name.toLowerCase().endsWith(".csv")) {
    const Papa = (await import("papaparse")).default;
    const sheet = Papa.parse<string[]>(await file.text(), { skipEmptyLines: "greedy" });
    if (sheet.errors.length) throw Error("Check the CSV formatting.");
    rows = sheet.data;
  } else {
    const { Workbook } = await import("exceljs");
    const workbook = new Workbook();
    await workbook.xlsx.load(await file.arrayBuffer());
    workbook.worksheets[0]?.eachRow((row) => {
      if (row.cellCount > 100) throw Error("Too many columns.");
      rows.push(Array.from({ length: row.cellCount }, (_, i) => row.getCell(i + 1).text));
    });
  }
  const columns = rows.shift()?.map((s) => s.trim().toLowerCase());
  if (!columns || headers.some((h) => !columns.includes(h)))
    throw Error("Required columns — " + headers.join(", "));
  if (!rows.length || rows.length > 2500) throw Error("Choose 1–2,500 rows.");
  return rows.map((row) =>
    Object.fromEntries(headers.map((h) => [h, row[columns.indexOf(h)]?.trim() || ""])),
  );
}
export function Importer({
  columns,
  load,
}: {
  columns: string[];
  load: (rows: Record<string, string>[]) => void;
}) {
  const [message, set] = useState("");
  return (
    <div className="importer">
      <a
        download="parakram-template.csv"
        href={"data:text/csv;charset=utf-8," + encodeURIComponent(columns.join(",") + "\n")}
      >
        CSV template ↓
      </a>
      <input
        type="file"
        aria-label="Import CSV or Excel"
        accept=".csv,.xlsx"
        onChange={async (e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (!file) return;
          set("Reading…");
          try {
            load(await readSheet(file, columns));
            set("");
          } catch (e) {
            set((e as Error).message);
          }
        }}
      />
      {message && <span role="alert">{message}</span>}
    </div>
  );
}
