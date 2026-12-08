/**
 * The parts of a spreadsheet that live outside cell values: comments, data validation, conditional
 * formatting, pictures and the filter range. Translates between ExcelJS and Univer's snapshot resources.
 */
import type { Workbook, Worksheet } from "exceljs";

export type Range = { startRow: number; endRow: number; startColumn: number; endColumn: number };
type Json = Record<string, unknown>;

export const RES = {
  cf: "SHEET_CONDITIONAL_FORMATTING_PLUGIN",
  dv: "SHEET_DATA_VALIDATION_PLUGIN",
  note: "SHEET_NOTE_PLUGIN",
  drawing: "SHEET_DRAWING_PLUGIN",
  filter: "SHEET_FILTER_PLUGIN",
} as const;
export type Resources = Record<keyof typeof RES, Record<string, unknown>>;
export const noResources = (): Resources => ({ cf: {}, dv: {}, note: {}, drawing: {}, filter: {} });

export const DEFAULT_COL_PX = 88;
export const DEFAULT_ROW_PX = 24;
const EMU = 9525;

export const colName = (c: number): string => (c >= 26 ? colName(Math.floor(c / 26) - 1) : "") + String.fromCharCode(65 + (c % 26));
export const a1 = (r: number, c: number) => `${colName(c)}${r + 1}`;
export const rangeRef = (g: Range) => `${a1(g.startRow, g.startColumn)}:${a1(g.endRow, g.endColumn)}`;
export function parseRef(ref: string): Range | null {
  const m = ref.replace(/\$/g, "").replace(/^.*!/, "").match(/^([A-Z]+)(\d+)(?::([A-Z]+)(\d+))?$/);
  if (!m) return null;
  const col = (s: string) => [...s].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
  const startColumn = col(m[1]!);
  const startRow = Number(m[2]) - 1;
  return { startRow, startColumn, endRow: m[4] ? Number(m[4]) - 1 : startRow, endColumn: m[3] ? col(m[3]) : startColumn };
}

/** "#rrggbb" or "rgb(r,g,b)" → ARGB. */
export function toArgb(color: unknown): string | undefined {
  if (typeof color !== "string") return undefined;
  const hex = color.match(/^#?([0-9a-f]{6})$/i)?.[1];
  if (hex) return `FF${hex.toUpperCase()}`;
  const m = color.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
  return m ? `FF${[m[1], m[2], m[3]].map((n) => Math.min(255, Number(n)).toString(16).padStart(2, "0")).join("").toUpperCase()}` : undefined;
}
const fromArgb = (c?: { argb?: string }) => (c?.argb && c.argb.length >= 6 ? `#${c.argb.slice(-6)}` : undefined);
const uid = () => Math.random().toString(36).slice(2, 10);

/** Cell addresses → as few rectangles as possible (runs down each column, then equal neighbours joined). */
export function toRanges(cells: { r: number; c: number }[]): Range[] {
  const sorted = [...cells].sort((a, b) => a.c - b.c || a.r - b.r);
  const runs: Range[] = [];
  for (const { r, c } of sorted) {
    const last = runs[runs.length - 1];
    if (last && last.startColumn === c && last.endRow === r - 1) last.endRow = r;
    else runs.push({ startRow: r, endRow: r, startColumn: c, endColumn: c });
  }
  const out: Range[] = [];
  for (const g of runs) {
    const left = out.find((o) => o.startRow === g.startRow && o.endRow === g.endRow && o.endColumn === g.startColumn - 1);
    if (left) left.endColumn = g.startColumn;
    else out.push({ ...g });
  }
  return out;
}

/* ── Conditional formatting ───────────────────────────────────────── */
type CfRule = { type: string; subType?: string; operator?: string; value?: unknown; style?: Json; isBottom?: boolean; isPercent?: boolean; isShowValue?: boolean; config?: unknown };

function styleToExcel(s: Json | undefined) {
  const st = (s ?? {}) as { bg?: { rgb?: string }; cl?: { rgb?: string }; bl?: number; it?: number; ul?: { s?: number }; st?: { s?: number } };
  const font: Json = {};
  if (st.bl) font.bold = true;
  if (st.it) font.italic = true;
  if (st.ul?.s) font.underline = true;
  if (st.st?.s) font.strike = true;
  if (toArgb(st.cl?.rgb)) font.color = { argb: toArgb(st.cl?.rgb) };
  const bg = toArgb(st.bg?.rgb);
  return {
    ...(Object.keys(font).length ? { font } : {}),
    ...(bg ? { fill: { type: "pattern", pattern: "solid", bgColor: { argb: bg } } } : {}),
  };
}
function styleFromExcel(s: unknown): Json {
  const x = (s ?? {}) as { font?: { bold?: boolean; italic?: boolean; underline?: unknown; strike?: boolean; color?: { argb?: string } }; fill?: { bgColor?: { argb?: string }; fgColor?: { argb?: string } } };
  const out: Json = {};
  if (x.font?.bold) out.bl = 1;
  if (x.font?.italic) out.it = 1;
  if (x.font?.underline) out.ul = { s: 1 };
  if (x.font?.strike) out.st = { s: 1 };
  if (fromArgb(x.font?.color)) out.cl = { rgb: fromArgb(x.font?.color) };
  const bg = fromArgb(x.fill?.bgColor) ?? fromArgb(x.fill?.fgColor);
  if (bg) out.bg = { rgb: bg };
  return out;
}

const quote = (s: unknown) => `"${String(s ?? "").replace(/"/g, '""')}"`;
const formulaText = (v: unknown) => String(v ?? "").replace(/^=/, "");

/** One Univer rule → ExcelJS rule. Kinds ExcelJS can't name are written as an equivalent formula. */
export function cfToExcel(rule: CfRule, range: Range): Json | null {
  const first = a1(range.startRow, range.startColumn);
  const all = `$${colName(range.startColumn)}$${range.startRow + 1}:$${colName(range.endColumn)}$${range.endRow + 1}`;
  const style = styleToExcel(rule.style);
  const formula = (f: string) => ({ type: "expression", formulae: [f], style });
  if (rule.type === "colorScale") {
    const cfg = rule.config as { color: string; value: { type: string; value?: unknown } }[];
    return { type: "colorScale", cfvo: cfg.map((c) => ({ type: c.value.type, value: c.value.value })), color: cfg.map((c) => ({ argb: toArgb(c.color) ?? "FFFFFFFF" })) };
  }
  if (rule.type === "dataBar") {
    const cfg = rule.config as { min: { type: string; value?: unknown }; max: { type: string; value?: unknown }; positiveColor?: string; isGradient?: boolean };
    return { type: "dataBar", cfvo: [cfg.min, cfg.max].map((v) => ({ type: v.type, value: v.value })), color: { argb: toArgb(cfg.positiveColor) ?? "FF638EC6" }, gradient: cfg.isGradient !== false, showValue: rule.isShowValue !== false };
  }
  if (rule.type === "iconSet") {
    const cfg = rule.config as { iconType: string; value: { type: string; value?: unknown } }[];
    // Univer lists the highest threshold first; Excel the lowest.
    const cfvo = [...cfg].reverse().map((c, i) => (i === 0 ? { type: "percent", value: 0 } : { type: c.value.type, value: c.value.value }));
    return { type: "iconSet", iconSet: cfg[0]?.iconType ?? "3Arrows", cfvo, showValue: rule.isShowValue !== false };
  }
  if (rule.type !== "highlightCell") return null;
  const values = Array.isArray(rule.value) ? rule.value : [rule.value];
  switch (rule.subType) {
    case "number":
      return { type: "cellIs", operator: rule.operator, formulae: values.map((v) => String(v)), style };
    case "formula":
      return formula(formulaText(rule.value));
    case "rank":
      return { type: "top10", rank: Number(rule.value) || 10, percent: !!rule.isPercent, bottom: !!rule.isBottom, style };
    case "average": {
      if (rule.operator === "greaterThan" || rule.operator === "lessThan") return { type: "aboveAverage", aboveAverage: rule.operator === "greaterThan", style };
      const op = ({ greaterThanOrEqual: ">=", lessThanOrEqual: "<=", equal: "=", notEqual: "<>" } as Record<string, string>)[rule.operator ?? ""] ?? "=";
      return formula(`${first}${op}AVERAGE(${all})`);
    }
    case "duplicateValues":
      return formula(`COUNTIF(${all},${first})>1`);
    case "uniqueValues":
      return formula(`COUNTIF(${all},${first})=1`);
    case "timePeriod":
      return { type: "timePeriod", timePeriod: rule.operator, style, formulae: [] };
    case "text": {
      const v = quote(rule.value);
      const len = String(rule.value ?? "").length;
      switch (rule.operator) {
        case "containsText":
          return { type: "containsText", operator: "containsText", text: String(rule.value ?? ""), style };
        case "containsBlanks":
        case "notContainsBlanks":
        case "containsErrors":
        case "notContainsErrors":
          return { type: "containsText", operator: rule.operator, style };
        case "notContainsText":
          return formula(`ISERROR(SEARCH(${v},${first}))`);
        case "beginsWith":
          return formula(`LEFT(${first},${len})=${v}`);
        case "endsWith":
          return formula(`RIGHT(${first},${len})=${v}`);
        case "notEqual":
          return formula(`${first}<>${v}`);
        default:
          return formula(`${first}=${v}`);
      }
    }
  }
  return null;
}

export function cfFromExcel(x: Json): CfRule | null {
  const r = x as { type?: string; operator?: string; formulae?: unknown[]; style?: unknown; text?: string; rank?: number; percent?: boolean; bottom?: boolean; aboveAverage?: boolean; timePeriod?: string; cfvo?: { type: string; value?: unknown }[]; color?: unknown; gradient?: boolean; showValue?: boolean; iconSet?: string };
  const style = styleFromExcel(r.style);
  const high = (subType: string, extra: Partial<CfRule>): CfRule => ({ type: "highlightCell", subType, style, ...extra });
  switch (r.type) {
    case "cellIs": {
      const nums = (r.formulae ?? []).map(Number);
      // Comparisons against a cell or text can't be expressed as a number rule.
      if (nums.some(Number.isNaN)) return null;
      return high("number", { operator: r.operator, value: r.operator === "between" || r.operator === "notBetween" ? nums : nums[0] });
    }
    case "expression":
      return high("formula", { value: `=${formulaText(r.formulae?.[0])}` });
    case "top10":
      return high("rank", { value: r.rank ?? 10, isPercent: !!r.percent, isBottom: !!r.bottom });
    case "aboveAverage":
      return high("average", { operator: r.aboveAverage === false ? "lessThan" : "greaterThan" });
    case "timePeriod":
      return high("timePeriod", { operator: r.timePeriod });
    case "containsText":
      return high("text", { operator: r.operator ?? "containsText", value: r.text ?? String(r.formulae?.[0] ?? "").match(/SEARCH\("([^"]*)"/)?.[1] ?? "" });
    case "colorScale": {
      const colors = (r.color ?? []) as { argb?: string }[];
      return { type: "colorScale", style: {}, config: (r.cfvo ?? []).map((v, index) => ({ index, color: fromArgb(colors[index]) ?? "#ffffff", value: { type: v.type, value: v.value } })) };
    }
    case "dataBar": {
      const [min, max] = r.cfvo ?? [{ type: "min" }, { type: "max" }];
      return { type: "dataBar", isShowValue: r.showValue !== false, config: { min, max, isGradient: r.gradient !== false, positiveColor: fromArgb(r.color as { argb?: string }) ?? "#638ec6", nativeColor: "#ff4d4f" } };
    }
    case "iconSet": {
      const cfvo = r.cfvo ?? [];
      const config = cfvo.map((v, i) => ({ operator: "greaterThanOrEqual", value: { type: v.type, value: v.value }, iconType: r.iconSet ?? "3TrafficLights1", iconId: String(cfvo.length - 1 - i) })).reverse();
      return { type: "iconSet", isShowValue: r.showValue !== false, config };
    }
  }
  return null;
}

/* ── Data validation ──────────────────────────────────────────────── */
type DvRule = { type: string; operator?: string; formula1?: string; formula2?: string; allowBlank?: boolean; showErrorMessage?: boolean; error?: string; errorStyle?: number; prompt?: string; showInputMessage?: boolean; ranges: Range[] };

function listItems(formula: string): string[] {
  try {
    const parsed = JSON.parse(formula);
    if (Array.isArray(parsed)) return parsed.map(String);
  } catch {
    /* plain comma list */
  }
  return formula.split(",");
}

export function dvToExcel(rule: DvRule): Json | null {
  const base: Json = { allowBlank: rule.allowBlank !== false, showErrorMessage: rule.showErrorMessage !== false };
  if (rule.error) base.error = rule.error;
  if (rule.prompt) Object.assign(base, { prompt: rule.prompt, showInputMessage: true });
  const f1 = rule.formula1 ?? "";
  if (rule.type === "checkbox") return { ...base, type: "list", formulae: [`"${f1 || "1"},${rule.formula2 || "0"}"`] };
  if (rule.type === "list" || rule.type === "listMultiple")
    return { ...base, type: "list", formulae: [f1.startsWith("=") ? f1.slice(1) : `"${listItems(f1).join(",").replace(/"/g, '""')}"`] };
  if (rule.type === "custom") return { ...base, type: "custom", formulae: [formulaText(f1)] };
  if (!["whole", "decimal", "date", "textLength"].includes(rule.type)) return null;
  const val = (f: string) => (f.startsWith("=") ? f.slice(1) : rule.type === "date" && Number.isNaN(Number(f)) ? new Date(`${f.slice(0, 10)}T00:00:00Z`) : f);
  const formulae = [val(f1)];
  if (rule.operator === "between" || rule.operator === "notBetween") formulae.push(val(rule.formula2 ?? ""));
  return { ...base, type: rule.type, operator: rule.operator ?? "between", formulae };
}

export function dvFromExcel(x: Json): Omit<DvRule, "ranges"> | null {
  const r = x as { type?: string; operator?: string; formulae?: unknown[]; allowBlank?: boolean; showErrorMessage?: boolean; error?: string; prompt?: string };
  if (!r.type || r.type === "any") return null;
  const f = (r.formulae ?? []).map((v) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v)));
  const common = { allowBlank: r.allowBlank, showErrorMessage: r.showErrorMessage, error: r.error, prompt: r.prompt };
  if (r.type === "list") {
    const raw = f[0] ?? "";
    return { ...common, type: "list", formula1: raw.startsWith('"') ? JSON.stringify(raw.slice(1, -1).replace(/""/g, '"').split(",")) : `=${raw}` };
  }
  if (r.type === "custom") return { ...common, type: "custom", formula1: `=${f[0] ?? ""}` };
  return { ...common, type: r.type, operator: r.operator ?? "between", formula1: f[0], formula2: f[1] };
}

/* ── Whole sheet ──────────────────────────────────────────────────── */
const MAX_RULE_CELLS = 20000;

type Drawing = { source: string; sheetTransform?: Anchor; axisAlignSheetTransform?: Anchor; transform?: { width?: number; height?: number } };
type Anchor = { from: { row: number; rowOffset: number; column: number; columnOffset: number }; to: { row: number; rowOffset: number; column: number; columnOffset: number } };
type Note = { row: number; col: number; note: string };

export function writeSheetExtras(book: Workbook, ws: Worksheet, sheetId: string, res: Resources) {
  const notes = (res.note[sheetId] ?? {}) as Record<string, Record<string, Note>>;
  for (const row of Object.values(notes)) for (const n of Object.values(row)) if (n?.note) ws.getCell(n.row + 1, n.col + 1).note = n.note;

  for (const rule of (res.dv[sheetId] ?? []) as DvRule[]) {
    const dv = dvToExcel(rule);
    if (!dv) continue;
    let budget = MAX_RULE_CELLS;
    for (const g of rule.ranges)
      for (let r = g.startRow; r <= g.endRow && budget > 0; r++)
        for (let c = g.startColumn; c <= g.endColumn && budget > 0; c++, budget--) ws.getCell(r + 1, c + 1).dataValidation = dv as never;
  }

  let priority = 1;
  for (const entry of (res.cf[sheetId] ?? []) as { rule: CfRule; ranges: Range[]; stopIfTrue?: boolean }[]) {
    for (const g of entry.ranges) {
      const rule = cfToExcel(entry.rule, g);
      if (rule) ws.addConditionalFormatting({ ref: rangeRef(g), rules: [{ ...rule, priority: priority++ } as never] });
    }
  }

  const drawings = res.drawing[sheetId] as { data?: Record<string, Drawing>; order?: string[] } | undefined;
  for (const id of drawings?.order ?? Object.keys(drawings?.data ?? {})) {
    const d = drawings?.data?.[id];
    const m = d?.source?.match(/^data:image\/(png|jpe?g|gif);base64,(.+)$/i);
    const at = d?.sheetTransform ?? d?.axisAlignSheetTransform;
    if (!d || !m || !at) continue;
    const imageId = book.addImage({ base64: m[2]!, extension: m[1]!.toLowerCase().replace("jpg", "jpeg") as "png" });
    ws.addImage(imageId, {
      tl: { nativeCol: at.from.column, nativeColOff: Math.round(at.from.columnOffset * EMU), nativeRow: at.from.row, nativeRowOff: Math.round(at.from.rowOffset * EMU) } as never,
      ext: { width: d.transform?.width ?? 200, height: d.transform?.height ?? 150 },
    });
  }

  const filter = res.filter[sheetId] as { ref?: Range } | undefined;
  if (filter?.ref) ws.autoFilter = rangeRef(filter.ref);
}

export function readSheetExtras(book: Workbook, ws: Worksheet, sheetId: string, unitId: string, res: Resources, size: { col: (c: number) => number; row: (r: number) => number }, comments: { ref: string; text: string }[]) {
  const onSheet = (g: Range) => ({ ...g, unitId, sheetId });

  const notes: Record<number, Record<number, unknown>> = {};
  for (const { ref, text } of comments) {
    const g = parseRef(ref);
    if (g && text) (notes[g.startRow] ??= {})[g.startColumn] = { id: uid(), row: g.startRow, col: g.startColumn, width: 220, height: 90, note: text, show: false };
  }
  if (Object.keys(notes).length) res.note[sheetId] = notes;

  const model = (ws as unknown as { dataValidations?: { model?: Record<string, Json> } }).dataValidations?.model ?? {};
  const groups = new Map<string, { rule: Json; cells: { r: number; c: number }[] }>();
  for (const [address, rule] of Object.entries(model)) {
    if (!rule) continue;
    // Keys are single cells, or "range:A1:A5" for validations that cover a block.
    const g = parseRef(address.replace(/^range:/, ""));
    if (!g) continue;
    const key = JSON.stringify(rule);
    const group = groups.get(key) ?? { rule, cells: [] };
    for (let r = g.startRow; r <= g.endRow && group.cells.length < MAX_RULE_CELLS; r++)
      for (let c = g.startColumn; c <= g.endColumn; c++) group.cells.push({ r, c });
    groups.set(key, group);
  }
  const validations = [...groups.values()].flatMap(({ rule, cells }) => {
    const dv = dvFromExcel(rule);
    return dv ? [{ uid: uid(), ...dv, showDropDown: true, ranges: toRanges(cells).map(onSheet) }] : [];
  });
  if (validations.length) res.dv[sheetId] = validations;

  const formats: unknown[] = [];
  const list = (ws as unknown as { conditionalFormattings?: { ref: string; rules: (Json & { priority?: number })[] }[] }).conditionalFormattings ?? [];
  for (const { ref, rules } of list) {
    const ranges = ref.split(/\s+/).map(parseRef).filter((g): g is Range => !!g);
    for (const x of [...rules].sort((a, b) => (a.priority ?? 0) - (b.priority ?? 0))) {
      const rule = cfFromExcel(x);
      if (rule && ranges.length) formats.push({ cfId: uid(), ranges: ranges.map(onSheet), stopIfTrue: false, rule });
    }
  }
  if (formats.length) res.cf[sheetId] = formats;

  const data: Record<string, unknown> = {};
  const order: string[] = [];
  const offset = (index: number, of: (i: number) => number) => Array.from({ length: index }, (_, i) => of(i)).reduce((a, b) => a + b, 0);
  for (const img of ws.getImages()) {
    const file = book.getImage(Number(img.imageId)) as { buffer?: ArrayBuffer | Uint8Array; base64?: string; extension: string } | undefined;
    if (!file) continue;
    let b64 = file.base64?.replace(/^data:[^,]+,/, "");
    if (!b64 && file.buffer) {
      const bytes = new Uint8Array(file.buffer as ArrayBuffer);
      let bin = "";
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      b64 = btoa(bin);
    }
    if (!b64) continue;
    const range = img.range as unknown as { tl: Native; br?: Native; ext?: { width: number; height: number } };
    type Native = { nativeCol: number; nativeColOff: number; nativeRow: number; nativeRowOff: number };
    const point = (n: Native) => ({ column: n.nativeCol, columnOffset: n.nativeColOff / EMU, row: n.nativeRow, rowOffset: n.nativeRowOff / EMU });
    const from = point(range.tl);
    const left = offset(from.column, size.col) + from.columnOffset;
    const top = offset(from.row, size.row) + from.rowOffset;
    const width = range.ext?.width ?? (range.br ? offset(range.br.nativeCol, size.col) + range.br.nativeColOff / EMU - left : 200);
    const height = range.ext?.height ?? (range.br ? offset(range.br.nativeRow, size.row) + range.br.nativeRowOff / EMU - top : 150);
    const walk = (start: number, extra: number, of: (i: number) => number) => {
      let i = start;
      let rest = extra;
      while (rest > of(i) && of(i) > 0) rest -= of(i++);
      return [i, rest] as const;
    };
    const [toCol, toColOff] = walk(from.column, from.columnOffset + width, size.col);
    const [toRow, toRowOff] = walk(from.row, from.rowOffset + height, size.row);
    const anchor = { from, to: { column: toCol, columnOffset: toColOff, row: toRow, rowOffset: toRowOff } };
    const drawingId = uid();
    order.push(drawingId);
    data[drawingId] = {
      drawingId,
      drawingType: 0,
      imageSourceType: "BASE64",
      source: `data:image/${file.extension};base64,${b64}`,
      unitId,
      subUnitId: sheetId,
      sheetTransform: anchor,
      axisAlignSheetTransform: anchor,
      // 46×20 is the row and column header area.
      transform: { left: left + 46, top: top + 20, width, height },
    };
  }
  if (order.length) res.drawing[sheetId] = { data, order };

  const auto = ws.autoFilter as unknown;
  const ref = typeof auto === "string" ? parseRef(auto) : null;
  if (ref) res.filter[sheetId] = { ref };
}
