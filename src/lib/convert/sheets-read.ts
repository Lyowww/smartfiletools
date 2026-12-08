/**
 * Reads every worksheet of an .xlsx as display strings: formula results (not formulas), dates as ISO dates,
 * percentages as "12%". Used by the converters.
 */
export interface SheetRows {
  name: string;
  rows: string[][];
}

const pad = (n: number) => String(n).padStart(2, "0");

function formatDate(d: Date, numFmt: string): string {
  // ExcelJS returns dates as UTC wall-clock time.
  const date = `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
  const time = `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}${d.getUTCSeconds() ? `:${pad(d.getUTCSeconds())}` : ""}`;
  if (d.getUTCFullYear() <= 1900) return time; // time-only cell
  return /h|s/i.test(numFmt) || d.getUTCHours() || d.getUTCMinutes() ? `${date} ${time}` : date;
}

export function cellText(value: unknown, numFmt = ""): string {
  if (value === null || value === undefined) return "";
  if (value instanceof Date) return formatDate(value, numFmt);
  if (typeof value === "number") {
    if (numFmt.includes("%")) {
      const decimals = /0\.(0+)%/.exec(numFmt)?.[1]?.length ?? 0;
      return `${(value * 100).toFixed(decimals)}%`;
    }
    // Hide binary floating point noise (0.1 + 0.2 → 0.3).
    return String(Number.isInteger(value) ? value : Number(value.toPrecision(15)));
  }
  if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
  if (typeof value === "object") {
    const o = value as { result?: unknown; richText?: { text: string }[]; text?: unknown; error?: string; formula?: string; sharedFormula?: string };
    if (o.richText) return o.richText.map((r) => r.text).join("");
    if (o.error) return o.error;
    if ("formula" in o || "sharedFormula" in o) return cellText(o.result, numFmt);
    if (o.text !== undefined) return cellText(o.text, numFmt); // hyperlink
    return "";
  }
  return String(value);
}

export async function readWorkbook(data: ArrayBuffer): Promise<SheetRows[]> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(data);
  } catch {
    throw new Error("This file is damaged or isn't a valid XLSX workbook.");
  }
  const sheets: SheetRows[] = [];
  wb.eachSheet((ws) => {
    const rows: string[][] = [];
    ws.eachRow({ includeEmpty: true }, (row, r) => {
      const out: string[] = (rows[r - 1] ??= []);
      row.eachCell({ includeEmpty: true }, (cell, c) => {
        // Merged slaves repeat the master's value; keep only the master.
        out[c - 1] = cell.isMerged && cell.master.address !== cell.address ? "" : cellText(cell.value, cell.numFmt ?? "");
      });
    });
    const filled = Array.from(rows, (r) => r ?? []);
    while (filled.length && filled[filled.length - 1]!.every((v) => !v)) filled.pop();
    const width = Math.max(0, ...filled.map((r) => r.reduce((n, v, i) => (v ? i + 1 : n), 0)));
    sheets.push({ name: ws.name, rows: filled.map((r) => Array.from({ length: width }, (_, i) => r[i] ?? "")) });
  });
  if (!sheets.length) throw new Error("No worksheet found in this XLSX file.");
  return sheets;
}
