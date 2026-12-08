/**
 * XLSX/CSV ↔ Univer workbook snapshot. Preserves: sheets and their order, values, formulas (with cached results),
 * number formats, fonts (bold/italic/underline/strike/size/name/colour), fills, alignment, wrap, borders,
 * merged cells, column widths, row heights, frozen panes, links, comments, data validation, conditional
 * formatting, pictures and the filter range. Charts are handled by xlsx-charts.ts.
 * NOT preserved: pivot tables, macros.
 */
import type { IWorkbookData } from "@univerjs/presets";
import { readComments, sheetParts } from "./xlsx-zip";
import { readCharts, splitRef, writeCharts, type Chart } from "./xlsx-charts";
import { DEFAULT_COL_PX, DEFAULT_ROW_PX, noResources, readSheetExtras, RES, writeSheetExtras, type Resources } from "./xlsx-extras";

type Json = Record<string, unknown>;

const EPOCH = Date.UTC(1899, 11, 30);
const toSerial = (d: Date) => (d.getTime() - EPOCH) / 86400000;
const fromSerial = (n: number) => new Date(EPOCH + Math.round(n * 86400000));

const argb = (c?: { argb?: string }) => (c?.argb && c.argb.length >= 6 ? `#${c.argb.slice(-6)}` : undefined);
const exArgb = (hex?: string) => (hex && /^#?[0-9a-f]{6}$/i.test(hex) ? `FF${hex.replace("#", "").toUpperCase()}` : undefined);

const BORDER_IN: Record<string, number> = { thin: 1, hair: 2, dotted: 3, dashed: 4, dashDot: 5, dashDotDot: 6, medium: 7, double: 1, thick: 13, mediumDashed: 8 };
const BORDER_OUT: Record<number, string> = { 1: "thin", 2: "hair", 3: "dotted", 4: "dashed", 5: "dashDot", 6: "dashDotDot", 7: "medium", 8: "mediumDashed", 13: "thick" };
const H_IN: Record<string, number> = { left: 1, center: 2, right: 3, justify: 4 };
const H_OUT: Record<number, string> = { 1: "left", 2: "center", 3: "right", 4: "justify" };
const V_IN: Record<string, number> = { top: 1, middle: 2, bottom: 3 };
const V_OUT: Record<number, string> = { 1: "top", 2: "middle", 3: "bottom" };

export const emptyWorkbook = (id: string, name = "Workbook"): IWorkbookData =>
  ({
    id, name, appVersion: "3.0.0", locale: "enUS", styles: {}, sheetOrder: ["sheet-1"],
    sheets: { "sheet-1": { id: "sheet-1", name: "Sheet1", rowCount: 1000, columnCount: 26, cellData: {} } },
  }) as unknown as IWorkbookData;

/** Plain rows → single-sheet workbook (used for CSV/TSV). */
export function rowsToWorkbook(rows: string[][], id: string, title: string): IWorkbookData {
  const wb = emptyWorkbook(id, title) as unknown as { sheets: Record<string, { cellData: Json; rowCount: number; columnCount: number }> };
  const sh = wb.sheets["sheet-1"]!;
  rows.forEach((r, ri) => {
    const row: Json = {};
    r.forEach((v, ci) => {
      if (v === "") return;
      const num = v.trim() !== "" && !Number.isNaN(Number(v)) && /^-?\d+(\.\d+)?$/.test(v.trim());
      row[ci] = num ? { v: Number(v), t: 2 } : { v, t: 1 };
    });
    sh.cellData[ri] = row;
  });
  sh.rowCount = Math.max(1000, rows.length + 50);
  sh.columnCount = Math.max(26, ...rows.map((r) => r.length + 5));
  return wb as unknown as IWorkbookData;
}

export function workbookToRows(wb: IWorkbookData): string[][] {
  const w = wb as unknown as { sheetOrder: string[]; sheets: Record<string, { cellData?: Record<string, Record<string, { v?: unknown }>> }> };
  const sh = w.sheets[w.sheetOrder[0]!];
  const cd = sh?.cellData ?? {};
  let maxR = -1;
  let maxC = -1;
  for (const [r, row] of Object.entries(cd))
    for (const [c, cell] of Object.entries(row)) if (cell && cell.v !== undefined && cell.v !== null && cell.v !== "") (maxR = Math.max(maxR, +r)), (maxC = Math.max(maxC, +c));
  const out: string[][] = [];
  for (let r = 0; r <= maxR; r++) out.push(Array.from({ length: maxC + 1 }, (_, c) => String(cd[r]?.[c]?.v ?? "")));
  return out;
}

/** A cell whose text is a hyperlink, in the engine's rich-text form. */
const linkDoc = (text: string, url: string) => ({
  id: "d",
  body: {
    dataStream: `${text}\r\n`,
    customRanges: [{ startIndex: 0, endIndex: text.length - 1, rangeType: 0, rangeId: Math.random().toString(36).slice(2, 10), properties: { url } }],
    paragraphs: [{ startIndex: text.length }],
    sectionBreaks: [{ startIndex: text.length + 1 }],
  },
  documentStyle: {},
});

/** Current values of the cells a chart refers to. */
export function chartValues(wb: IWorkbookData, charts: Chart[], ref: string): (string | number)[] {
  const w = wb as unknown as { sheetOrder: string[]; sheets: Record<string, { name?: string; cellData?: Record<string, Record<string, { v?: unknown; p?: { body?: { dataStream?: string } } }>> }> };
  const at = splitRef(ref);
  if (!at) return [];
  // The reference may still carry a name the sheet had before it was renamed.
  const renamed = charts.flatMap((c) => Object.entries(c.names)).find(([, name]) => name === at.sheet)?.[0];
  const sheet = w.sheets[w.sheetOrder.find((id) => w.sheets[id]?.name === at.sheet) ?? renamed ?? ""];
  const out: (string | number)[] = [];
  for (let r = at.range.startRow; r <= at.range.endRow && out.length < 5000; r++)
    for (let c = at.range.startColumn; c <= at.range.endColumn; c++) {
      const cell = sheet?.cellData?.[r]?.[c];
      const v = cell?.v ?? cell?.p?.body?.dataStream?.replace(/[\r\n]+$/, "");
      out.push(typeof v === "number" ? v : String(v ?? ""));
    }
  return out;
}

export function readResources(wb: IWorkbookData): Resources {
  const out = noResources();
  const list = (wb as unknown as { resources?: { name: string; data: string }[] }).resources ?? [];
  for (const k of Object.keys(RES) as (keyof typeof RES)[]) {
    const raw = list.find((r) => r.name === RES[k])?.data;
    if (raw) out[k] = JSON.parse(raw) as Record<string, unknown>;
  }
  return out;
}

export async function xlsxToWorkbook(buf: ArrayBuffer, id: string, title: string, charts?: Chart[]): Promise<IWorkbookData> {
  const ExcelJS = (await import("exceljs")).default;
  const book = new ExcelJS.Workbook();
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(buf);
  // Charts are lifted out first: the library can't parse them.
  const ids = new Map((await sheetParts(zip)).map((p, i) => [p.name, `sheet-${i + 1}`]));
  const found = await readCharts(zip, ids);
  charts?.push(...found.charts);
  await book.xlsx.load(found.stripped ? await zip.generateAsync({ type: "arraybuffer" }) : buf);
  const comments = new Map<string, { ref: string; text: string }[]>();
  for (const part of await sheetParts(zip)) comments.set(part.name, await readComments(zip, part));
  const styles: Record<string, Json> = {};
  const styleIds = new Map<string, string>();
  const sheets: Record<string, Json> = {};
  const order: string[] = [];
  const res = noResources();

  const styleOf = (cell: import("exceljs").Cell): string | undefined => {
    const s: Json = {};
    const f = cell.font;
    if (f) {
      if (f.bold) s.bl = 1;
      if (f.italic) s.it = 1;
      if (f.underline) s.ul = { s: 1 };
      if (f.strike) s.st = { s: 1 };
      if (f.size) s.fs = f.size;
      if (f.name) s.ff = f.name;
      const c = argb(f.color as { argb?: string });
      if (c) s.cl = { rgb: c };
    }
    const fill = cell.fill as { type?: string; fgColor?: { argb?: string } } | undefined;
    if (fill?.type === "pattern") {
      const c = argb(fill.fgColor);
      if (c && c !== "#000000") s.bg = { rgb: c };
    }
    const al = cell.alignment;
    if (al?.horizontal && H_IN[al.horizontal]) s.ht = H_IN[al.horizontal];
    if (al?.vertical && V_IN[al.vertical]) s.vt = V_IN[al.vertical];
    if (al?.wrapText) s.tb = 3;
    if (cell.numFmt && cell.numFmt !== "General") s.n = { pattern: cell.numFmt };
    const b = cell.border;
    if (b) {
      const bd: Json = {};
      (["top", "bottom", "left", "right"] as const).forEach((k) => {
        const side = b[k];
        if (side?.style && BORDER_IN[side.style]) bd[k[0]!] = { s: BORDER_IN[side.style], cl: { rgb: argb(side.color as { argb?: string }) ?? "#000000" } };
      });
      if (Object.keys(bd).length) s.bd = bd;
    }
    if (!Object.keys(s).length) return undefined;
    const key = JSON.stringify(s);
    if (!styleIds.has(key)) {
      const sid = `s${styleIds.size + 1}`;
      styleIds.set(key, sid);
      styles[sid] = s;
    }
    return styleIds.get(key);
  };

  book.eachSheet((ws) => {
    const sid = ids.get(ws.name) ?? `sheet-${order.length + 1}`;
    order.push(sid);
    const cellData: Record<number, Record<number, Json>> = {};
    const rowData: Record<number, Json> = {};
    const columnData: Record<number, Json> = {};
    ws.eachRow({ includeEmpty: true }, (row, rn) => {
      if (row.height) rowData[rn - 1] = { h: Math.round(row.height / 0.75) };
      row.eachCell({ includeEmpty: true }, (cell, cn) => {
        const out: Json = {};
        const val = cell.value as unknown;
        let hasValue = true;
        if (val === null || val === undefined) hasValue = false;
        else if (val instanceof Date) {
          out.v = toSerial(val);
          out.t = 2;
          if (!cell.numFmt || cell.numFmt === "General") (cell as { numFmt: string }).numFmt = "yyyy-mm-dd";
        } else if (typeof val === "number") (out.v = val), (out.t = 2);
        else if (typeof val === "boolean") (out.v = val ? 1 : 0), (out.t = 3);
        else if (typeof val === "string") (out.v = val), (out.t = 1);
        else if (typeof val === "object") {
          const o = val as { formula?: string; sharedFormula?: string; result?: unknown; richText?: { text: string }[]; text?: string; error?: string };
          if (o.richText) (out.v = o.richText.map((r) => r.text).join("")), (out.t = 1);
          else if (o.error) (out.v = o.error), (out.t = 1);
          else if (o.formula || o.sharedFormula) {
            const f = o.formula ?? cell.formula;
            if (f) out.f = `=${f}`;
            const r = o.result;
            if (r instanceof Date) (out.v = toSerial(r)), (out.t = 2);
            else if (typeof r === "number") (out.v = r), (out.t = 2);
            else if (typeof r === "boolean") (out.v = r ? 1 : 0), (out.t = 3);
            else if (typeof r === "string") (out.v = r), (out.t = 1);
            else if (r && typeof r === "object" && "error" in (r as object)) (out.v = (r as { error: string }).error), (out.t = 1);
          } else if (o.text !== undefined) {
            const text = String(o.text);
            out.v = text;
            out.t = 1;
            const url = (val as { hyperlink?: string }).hyperlink;
            if (url && text) out.p = linkDoc(text, url);
          } else hasValue = false;
        }
        const st = styleOf(cell);
        if (st) out.s = st;
        if (!hasValue && !st) return;
        (cellData[rn - 1] ??= {})[cn - 1] = out;
      });
    });
    ws.columns?.forEach((col, i) => {
      if (col?.width) columnData[i] = { w: Math.round(col.width * 7 + 5) };
    });
    const merges = Object.values((ws as unknown as { _merges: Record<string, { model: { top: number; left: number; bottom: number; right: number } }> })._merges ?? {}).map((m) => ({ startRow: m.model.top - 1, endRow: m.model.bottom - 1, startColumn: m.model.left - 1, endColumn: m.model.right - 1 }));
    const view = ws.views?.[0] as { state?: string; xSplit?: number; ySplit?: number } | undefined;
    const freeze = view?.state === "frozen" ? { xSplit: view.xSplit ?? 0, ySplit: view.ySplit ?? 0, startRow: view.ySplit ?? 0, startColumn: view.xSplit ?? 0 } : undefined;
    sheets[sid] = {
      id: sid, name: ws.name, cellData, rowData, columnData, mergeData: merges,
      rowCount: Math.max(1000, ws.rowCount + 50), columnCount: Math.max(26, ws.columnCount + 5),
      ...(freeze ? { freeze } : {}),
      ...(ws.state && ws.state !== "visible" ? { hidden: 1 } : {}),
    };
    readSheetExtras(book, ws, sid, id, res, {
      col: (c) => (columnData[c] as { w?: number } | undefined)?.w ?? DEFAULT_COL_PX,
      row: (r) => (rowData[r] as { h?: number } | undefined)?.h ?? DEFAULT_ROW_PX,
    }, comments.get(ws.name) ?? []);
  });
  if (!order.length) return emptyWorkbook(id, title);
  const resources = (Object.keys(RES) as (keyof typeof RES)[]).filter((k) => Object.keys(res[k]).length).map((k) => ({ name: RES[k], data: JSON.stringify(res[k]) }));
  return { id, name: title, appVersion: "3.0.0", locale: "enUS", styles, sheetOrder: order, sheets, resources } as unknown as IWorkbookData;
}

export async function workbookToXlsx(wb: IWorkbookData, charts: Chart[] = []): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const book = new ExcelJS.Workbook();
  book.creator = "SmartFileTools";
  const w = wb as unknown as { sheetOrder: string[]; styles: Record<string, Json>; sheets: Record<string, Json> };
  const resolve = (s: unknown): Json | undefined => (typeof s === "string" ? w.styles?.[s] : (s as Json | undefined));
  const res = readResources(wb);

  for (const sid of w.sheetOrder) {
    const sh = w.sheets[sid] as {
      name: string; cellData?: Record<string, Record<string, { v?: unknown; f?: string; t?: number; s?: unknown }>>; mergeData?: { startRow: number; endRow: number; startColumn: number; endColumn: number }[];
      columnData?: Record<string, { w?: number }>; rowData?: Record<string, { h?: number }>; freeze?: { xSplit: number; ySplit: number };
    };
    const ws = book.addWorksheet(sh.name || "Sheet");
    for (const [r, row] of Object.entries(sh.cellData ?? {})) {
      for (const [c, cell] of Object.entries(row)) {
        if (!cell) continue;
        const x = ws.getCell(+r + 1, +c + 1);
        const st = resolve(cell.s) as { bl?: number; it?: number; ul?: { s?: number }; st?: { s?: number }; fs?: number; ff?: string; cl?: { rgb?: string }; bg?: { rgb?: string }; ht?: number; vt?: number; tb?: number; n?: { pattern?: string }; bd?: Record<string, { s?: number; cl?: { rgb?: string } }> } | undefined;
        let v = cell.v as string | number | boolean | undefined | null;
        if (cell.t === 3) v = Boolean(v);
        // Rich-text cells keep their words in the document model, not in `v`.
        const doc = (cell as { p?: { body?: { dataStream?: string; customRanges?: { properties?: { url?: string } }[] } } }).p?.body;
        const rich = doc?.dataStream?.replace(/[\r\n]+$/, "").replace(/\r/g, "\n");
        const url = doc?.customRanges?.find((r) => r.properties?.url)?.properties?.url;
        if (cell.f) x.value = { formula: cell.f.replace(/^=/, ""), result: v as number | string | boolean } as never;
        else if (url && /^(https?:|mailto:|tel:)/i.test(url)) x.value = { text: rich || url, hyperlink: url };
        else if (rich) x.value = rich;
        else if (v !== undefined && v !== null && v !== "") x.value = v as never;
        if (st) {
          const color = exArgb(st.cl?.rgb);
          x.font = { bold: !!st.bl, italic: !!st.it, underline: st.ul?.s ? true : undefined, strike: !!st.st?.s, size: st.fs, name: st.ff, ...(color ? { color: { argb: color } } : {}) };
          const bg = exArgb(st.bg?.rgb);
          if (bg) x.fill = { type: "pattern", pattern: "solid", fgColor: { argb: bg } };
          if (st.ht || st.vt || st.tb) x.alignment = { horizontal: st.ht ? (H_OUT[st.ht] as "left") : undefined, vertical: st.vt ? (V_OUT[st.vt] as "top") : undefined, wrapText: st.tb === 3 };
          if (st.n?.pattern) x.numFmt = st.n.pattern;
          if (st.bd) {
            const side = (k: string) => (st.bd![k]?.s && BORDER_OUT[st.bd![k]!.s!] ? { style: BORDER_OUT[st.bd![k]!.s!] as "thin", color: { argb: exArgb(st.bd![k]!.cl?.rgb) ?? "FF000000" } } : undefined);
            x.border = { top: side("t"), bottom: side("b"), left: side("l"), right: side("r") };
          }
        }
      }
    }
    for (const m of sh.mergeData ?? []) ws.mergeCells(m.startRow + 1, m.startColumn + 1, m.endRow + 1, m.endColumn + 1);
    for (const [c, d] of Object.entries(sh.columnData ?? {})) if (d.w) ws.getColumn(+c + 1).width = Math.max(1, (d.w - 5) / 7);
    for (const [r, d] of Object.entries(sh.rowData ?? {})) if (d.h) ws.getRow(+r + 1).height = d.h * 0.75;
    if (sh.freeze && (sh.freeze.xSplit || sh.freeze.ySplit)) ws.views = [{ state: "frozen", xSplit: sh.freeze.xSplit, ySplit: sh.freeze.ySplit }];
    writeSheetExtras(book, ws, sid, res);
  }
  let buf = (await book.xlsx.writeBuffer()) as ArrayBuffer;
  if (charts.length) {
    const { default: JSZip } = await import("jszip");
    const zip = await JSZip.loadAsync(buf);
    const sheets = w.sheetOrder.map((id) => ({ id, name: (w.sheets[id] as { name?: string }).name || "Sheet" }));
    await writeCharts(zip, charts, sheets, (ref) => chartValues(wb, charts, ref));
    buf = await zip.generateAsync({ type: "arraybuffer", compression: "DEFLATE" });
  }
  return new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export { fromSerial };
