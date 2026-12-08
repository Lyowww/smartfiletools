/** Turns the active sheet into text for the AI and applies its operations through the spreadsheet API. */
import { AiAnswerError, type Op } from "@/lib/ai/edit";
import { chartFromSelection, type Chart, type ChartKind } from "@/lib/workspace/xlsx-charts";
import { a1, parseRef, rangeRef, type Range } from "@/lib/workspace/xlsx-extras";

export type AiRange = {
  getRange: () => Range;
  getValues: () => unknown[][];
  setValues: (v: unknown[][]) => unknown;
  clearContent: () => unknown;
  setFontWeight: (v: string) => unknown;
  setFontStyle: (v: string) => unknown;
  setFontColor: (v: string) => unknown;
  setFontSize: (v: number) => unknown;
  setBackgroundColor: (v: string) => unknown;
  setHorizontalAlignment: (v: string) => unknown;
  setNumberFormat?: (v: string) => unknown;
  sort?: (spec: { column: number; ascending: boolean }) => unknown;
};
export type AiSheet = {
  getSheetId: () => string;
  getSheetName: () => string;
  getRange: (row: number, column: number, rows?: number, columns?: number) => AiRange;
  getActiveRange?: () => AiRange | null;
  insertRows: (index: number, count: number) => unknown;
  deleteRows: (index: number, count: number) => unknown;
  insertColumns: (index: number, count: number) => unknown;
  deleteColumns: (index: number, count: number) => unknown;
};

type Snapshot = { sheets: Record<string, { cellData?: Record<string, Record<string, { v?: unknown; f?: string; p?: { body?: { dataStream?: string } } }>> }> };

export function sheetContent(snapshot: unknown, sheet: AiSheet): string {
  const cells: Record<string, unknown> = {};
  for (const [r, row] of Object.entries((snapshot as Snapshot).sheets[sheet.getSheetId()]?.cellData ?? {}))
    for (const [c, cell] of Object.entries(row)) {
      const v = cell.f || cell.v || cell.p?.body?.dataStream?.replace(/[\r\n]+$/, "");
      if (v !== undefined && v !== null && v !== "") cells[a1(Number(r), Number(c))] = v;
      else if (cell.v === 0) cells[a1(Number(r), Number(c))] = 0;
    }
  const selected = sheet.getActiveRange?.()?.getRange();
  return JSON.stringify({ sheet: sheet.getSheetName(), selection: selected ? rangeRef(selected) : null, cells });
}

const column = (v: unknown) => (typeof v === "string" ? parseRef(`${v}1`)?.startColumn : undefined);
const count = (v: unknown) => Math.min(1000, Math.max(1, Math.floor(Number(v) || 1)));
// Formulas that make Excel contact other servers or run programs are written as plain text.
const UNSAFE = /^=.*(\b(WEBSERVICE|IMPORTDATA|IMPORTXML|IMPORTHTML|IMPORTRANGE|IMPORTFEED)\s*\(|\|)/i;

function cellOf(raw: unknown): { v?: unknown; f?: string | null } {
  // Some models wrap a cell as {"f": "=…"} or {"value": …}.
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : null;
  const v = o ? (o.f ?? o.formula ?? o.v ?? o.value ?? "") : raw;
  if (typeof v === "number" || typeof v === "boolean") return { v, f: null };
  const s = String(v ?? "");
  if (s.startsWith("=")) return UNSAFE.test(s) ? { v: `'${s}`, f: null } : { f: s, v: null };
  return { v: s === "" ? null : s, f: null };
}

/** Returns how many operations were applied, and any charts to add. */
export function applySheetOps(sheet: AiSheet, ops: Op[], charts: Chart[]): { applied: number; charts: Chart[] } {
  let applied = 0;
  const added: Chart[] = [];
  for (const o of ops) {
    const g = typeof o.range === "string" ? parseRef(o.range) : null;
    const rows = g ? g.endRow - g.startRow + 1 : 0;
    const cols = g ? g.endColumn - g.startColumn + 1 : 0;
    if (g && rows * cols > 50_000) continue;
    const range = g ? sheet.getRange(g.startRow, g.startColumn, rows, cols) : null;
    if (o.op === "set" && range && Array.isArray(o.values)) {
      const values = o.values as unknown[][];
      // The data decides the size: models often give a range one row or column short.
      values.slice(0, 2000).forEach((row, i) =>
        (Array.isArray(row) ? row : [row]).slice(0, 200).forEach((v, j) => {
          if (v !== null) sheet.getRange(g!.startRow + i, g!.startColumn + j).setValues([[cellOf(v)]]);
        }),
      );
    } else if (o.op === "format" && range) {
      if (typeof o.bold === "boolean") range.setFontWeight(o.bold ? "bold" : "normal");
      if (typeof o.italic === "boolean") range.setFontStyle(o.italic ? "italic" : "normal");
      if (typeof o.color === "string") range.setFontColor(o.color);
      if (typeof o.background === "string") range.setBackgroundColor(o.background);
      if (typeof o.fontSize === "number") range.setFontSize(o.fontSize);
      if (["left", "center"].includes(o.align as string)) range.setHorizontalAlignment(o.align as string);
      if (typeof o.numberFormat === "string") range.setNumberFormat?.(o.numberFormat);
    } else if (o.op === "clear" && range) range.clearContent();
    else if (o.op === "insertRows" && Number(o.at) >= 1) sheet.insertRows(Number(o.at) - 1, count(o.count));
    else if (o.op === "deleteRows" && Number(o.at) >= 1) sheet.deleteRows(Number(o.at) - 1, count(o.count));
    else if (o.op === "insertColumns" && column(o.at) !== undefined) sheet.insertColumns(column(o.at)!, count(o.count));
    else if (o.op === "deleteColumns" && column(o.at) !== undefined) sheet.deleteColumns(column(o.at)!, count(o.count));
    else if (o.op === "sort" && range?.sort && column(o.by) !== undefined) range.sort({ column: column(o.by)! - g!.startColumn, ascending: o.ascending !== false });
    else if (o.op === "chart" && g && ["column", "bar", "line", "pie"].includes(o.type as string)) {
      const chart = chartFromSelection(sheet.getSheetId(), sheet.getSheetName(), g, o.type as ChartKind, (r, c) => sheet.getRange(r, c).getValues()[0]?.[0], charts.length + added.length);
      if (!chart) continue;
      added.push(chart);
    } else continue;
    applied++;
  }
  if (!applied && ops.length) throw new AiAnswerError("The AI didn't return a change. Try saying it differently.");
  return { applied, charts: added };
}
