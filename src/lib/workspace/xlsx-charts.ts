/**
 * Charts, which the spreadsheet library neither reads nor writes. Charts already in a file are carried over
 * untouched; new ones are written as real Excel charts bound to the selected cells.
 */
import type JSZip from "jszip";
import { colName, parseRef, type Range } from "./xlsx-extras";
import { attrs, readRels, relsPath, resolvePart, sheetParts, unxml, xml } from "./xlsx-zip";

export type ChartKind = "column" | "bar" | "line" | "pie" | "other";
export type Series = { nameRef?: string; valuesRef: string; categoriesRef?: string };
type Corner = { col: number; row: number; colOff: number; rowOff: number };
export type Chart = {
  id: string;
  sheetId: string;
  kind: ChartKind;
  title: string;
  series: Series[];
  from: Corner;
  to: Corner;
  /** Sheet name the references were written with, so a renamed sheet can be followed. */
  names: Record<string, string>;
  /** Original chart part of an imported chart, plus anything it points to. */
  xml?: string;
  extras?: { type: string; contentType: string; file: string; data: Uint8Array }[];
};

const NS_C = "http://schemas.openxmlformats.org/drawingml/2006/chart";
const NS_A = "http://schemas.openxmlformats.org/drawingml/2006/main";
const NS_R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
const NS_XDR = "http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing";
const CT_CHART = "application/vnd.openxmlformats-officedocument.drawingml.chart+xml";
const CT_DRAWING = "application/vnd.openxmlformats-officedocument.drawing+xml";
const uid = () => Math.random().toString(36).slice(2, 10);

export const sheetRef = (name: string, g: Range) =>
  `'${name.replace(/'/g, "''")}'!$${colName(g.startColumn)}$${g.startRow + 1}:$${colName(g.endColumn)}$${g.endRow + 1}`;

/** "'My sheet'!$A$1:$A$3" → sheet name and range. */
export function splitRef(ref: string): { sheet: string; range: Range } | null {
  const i = ref.lastIndexOf("!");
  if (i < 0) return null;
  const sheet = ref.slice(0, i).replace(/^'|'$/g, "").replace(/''/g, "'");
  const range = parseRef(ref.slice(i + 1));
  return range ? { sheet, range } : null;
}

const ANCHOR = /<(?:xdr:)?(twoCellAnchor|oneCellAnchor|absoluteAnchor)\b[\s\S]*?<\/(?:xdr:)?\1>/g;
const hasChart = (anchor: string) => /<(?:\w+:)?chart\b[^>]*r:id=/.test(anchor);

function corner(anchor: string, tag: "from" | "to"): Corner | null {
  const block = anchor.match(new RegExp(`<(?:xdr:)?${tag}>([\\s\\S]*?)</(?:xdr:)?${tag}>`))?.[1];
  if (!block) return null;
  const num = (n: string) => Number(block.match(new RegExp(`<(?:xdr:)?${n}>(-?\\d+)<`))?.[1] ?? 0);
  return { col: num("col"), row: num("row"), colOff: num("colOff"), rowOff: num("rowOff") };
}

function describe(chartXml: string): { kind: ChartKind; title: string; series: Series[] } {
  const kind: ChartKind = /<c:barChart>/.test(chartXml)
    ? /<c:barDir val="bar"/.test(chartXml) ? "bar" : "column"
    : /<c:(line|area)Chart>/.test(chartXml) ? "line" : /<c:(pie|doughnut)Chart>/.test(chartXml) ? "pie" : "other";
  const title = [...(chartXml.match(/<c:title>[\s\S]*?<\/c:title>/)?.[0] ?? "").matchAll(/<a:t>([\s\S]*?)<\/a:t>/g)].map((m) => unxml(m[1]!)).join("");
  const series = [...chartXml.matchAll(/<c:ser>([\s\S]*?)<\/c:ser>/g)].flatMap((m) => {
    const ref = (tag: string) => {
      const block = m[1]!.match(new RegExp(`<c:${tag}>([\\s\\S]*?)</c:${tag}>`))?.[1];
      const f = block?.match(/<c:f>([\s\S]*?)<\/c:f>/)?.[1];
      return f ? unxml(f) : undefined;
    };
    const valuesRef = ref("val") ?? ref("yVal");
    return valuesRef ? [{ valuesRef, nameRef: ref("tx"), categoriesRef: ref("cat") ?? ref("xVal") }] : [];
  });
  return { kind, title, series };
}

/** Charts in a file, and a copy of the package with them removed (the library can't parse them). */
export async function readCharts(zip: JSZip, sheetIds: Map<string, string>): Promise<{ charts: Chart[]; stripped: boolean }> {
  const charts: Chart[] = [];
  let stripped = false;
  const types = (await zip.file("[Content_Types].xml")?.async("string")) ?? "";
  const contentType = (path: string) => attrs(types.match(new RegExp(`<Override[^>]*PartName="/${path.replace(/\./g, "\\.")}"[^>]*>`))?.[0] ?? "").ContentType ?? "application/xml";
  const names = Object.fromEntries([...sheetIds].map(([name, id]) => [id, name]));

  for (const sheet of await sheetParts(zip)) {
    const rel = sheet.rels.find((r) => r.type.endsWith("/drawing"));
    if (!rel) continue;
    const path = resolvePart(sheet.path, rel.target);
    const body = await zip.file(path)?.async("string");
    if (!body) continue;
    const rels = await readRels(zip, path);
    const anchors = body.match(ANCHOR) ?? [];
    for (const anchor of anchors) {
      if (!hasChart(anchor)) continue;
      const id = anchor.match(/<(?:\w+:)?chart\b[^>]*r:id="([^"]+)"/)?.[1];
      const target = rels.find((r) => r.id === id)?.target;
      if (!target) continue;
      const chartPath = resolvePart(path, target);
      const chartXml = await zip.file(chartPath)?.async("string");
      if (!chartXml) continue;
      const extras: NonNullable<Chart["extras"]> = [];
      for (const r of await readRels(zip, chartPath)) {
        if (r.external) continue;
        const p = resolvePart(chartPath, r.target);
        const data = await zip.file(p)?.async("uint8array");
        if (data) extras.push({ type: r.type, contentType: contentType(p), file: p.split("/").pop()!, data });
      }
      const from = corner(anchor, "from") ?? { col: 0, row: 0, colOff: 0, rowOff: 0 };
      charts.push({
        id: uid(),
        sheetId: sheetIds.get(sheet.name) ?? "",
        ...describe(chartXml),
        from,
        to: corner(anchor, "to") ?? { ...from, col: from.col + 8, row: from.row + 15 },
        names,
        xml: chartXml,
        extras,
      });
    }
    if (anchors.some(hasChart)) {
      stripped = true;
      zip.file(path, body.replace(ANCHOR, (a) => (hasChart(a) ? "" : a)));
    }
  }
  return { charts, stripped };
}

type Cells = (ref: string) => (string | number)[];

/** Chart XML for a chart made in the editor. Cached values let viewers draw it before recalculating. */
export function chartXml(c: Chart, cells: Cells): string {
  const cache = (kind: "str" | "num", ref: string) => {
    const values = cells(ref);
    const points = values.map((v, i) => `<c:pt idx="${i}"><c:v>${xml(String(v))}</c:v></c:pt>`).join("");
    return `<c:${kind}Ref><c:f>${xml(ref)}</c:f><c:${kind}Cache>${kind === "num" ? "<c:formatCode>General</c:formatCode>" : ""}<c:ptCount val="${values.length}"/>${points}</c:${kind}Cache></c:${kind}Ref>`;
  };
  const series = c.series
    .map((s, i) =>
      `<c:ser><c:idx val="${i}"/><c:order val="${i}"/>${s.nameRef ? `<c:tx>${cache("str", s.nameRef)}</c:tx>` : ""}${c.kind === "line" ? '<c:marker><c:symbol val="circle"/></c:marker>' : ""}${s.categoriesRef ? `<c:cat>${cache("str", s.categoriesRef)}</c:cat>` : ""}<c:val>${cache("num", s.valuesRef)}</c:val></c:ser>`,
    )
    .join("");
  const axes = '<c:axId val="500"/><c:axId val="501"/>';
  const plot =
    c.kind === "pie"
      ? `<c:pieChart><c:varyColors val="1"/>${series}<c:firstSliceAng val="0"/></c:pieChart>`
      : c.kind === "line"
        ? `<c:lineChart><c:grouping val="standard"/><c:varyColors val="0"/>${series}<c:marker val="1"/>${axes}</c:lineChart>`
        : `<c:barChart><c:barDir val="${c.kind === "bar" ? "bar" : "col"}"/><c:grouping val="clustered"/><c:varyColors val="0"/>${series}<c:gapWidth val="150"/>${axes}</c:barChart>`;
  const axis = (tag: "catAx" | "valAx", id: number, cross: number, pos: string) =>
    `<c:${tag}><c:axId val="${id}"/><c:scaling><c:orientation val="minMax"/></c:scaling><c:delete val="0"/><c:axPos val="${pos}"/>${tag === "valAx" ? '<c:majorGridlines/><c:numFmt formatCode="General" sourceLinked="1"/>' : ""}<c:crossAx val="${cross}"/></c:${tag}>`;
  const title = c.title
    ? `<c:title><c:tx><c:rich><a:bodyPr/><a:p><a:r><a:t>${xml(c.title)}</a:t></a:r></a:p></c:rich></c:tx><c:overlay val="0"/></c:title><c:autoTitleDeleted val="0"/>`
    : '<c:autoTitleDeleted val="1"/>';
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><c:chartSpace xmlns:c="${NS_C}" xmlns:a="${NS_A}" xmlns:r="${NS_R}"><c:chart>${title}<c:plotArea><c:layout/>${plot}${c.kind === "pie" ? "" : axis("catAx", 500, 501, c.kind === "bar" ? "l" : "b") + axis("valAx", 501, 500, c.kind === "bar" ? "b" : "l")}</c:plotArea><c:legend><c:legendPos val="b"/><c:overlay val="0"/></c:legend><c:plotVisOnly val="1"/></c:chart></c:chartSpace>`;
}

const addRel = (rels: string | undefined, id: string, type: string, target: string) => {
  const base = rels ?? '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"></Relationships>';
  const rel = `<Relationship Id="${id}" Type="${type}" Target="${xml(target)}"/>`;
  return base.includes("</Relationships>") ? base.replace("</Relationships>", `${rel}</Relationships>`) : base.replace(/\/>\s*$/, `>${rel}</Relationships>`);
};

/** Adds charts to a package already written by the spreadsheet library. `sheets` is in workbook order. */
export async function writeCharts(zip: JSZip, charts: Chart[], sheets: { id: string; name: string }[], cells: Cells): Promise<void> {
  if (!charts.length) return;
  const parts = await sheetParts(zip);
  let types = (await zip.file("[Content_Types].xml")!.async("string"));
  const override = (path: string, type: string) => {
    if (!types.includes(`PartName="/${path}"`)) types = types.replace("</Types>", `<Override PartName="/${path}" ContentType="${type}"/></Types>`);
  };
  let chartNo = 0;
  let drawingNo = Object.keys(zip.files).filter((f) => /^xl\/drawings\/drawing\d+\.xml$/.test(f)).length;
  const current = new Map(sheets.map((s) => [s.id, s.name]));

  for (const [index, sheet] of sheets.entries()) {
    const mine = charts.filter((c) => c.sheetId === sheet.id);
    const part = parts[index];
    if (!mine.length || !part) continue;

    const existing = part.rels.find((r) => r.type.endsWith("/drawing"));
    const drawingPath = existing ? resolvePart(part.path, existing.target) : `xl/drawings/drawing${++drawingNo}.xml`;
    let drawing = (await zip.file(drawingPath)?.async("string")) ?? `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><xdr:wsDr xmlns:xdr="${NS_XDR}" xmlns:a="${NS_A}"></xdr:wsDr>`;
    let drawingRels = await zip.file(relsPath(drawingPath))?.async("string");

    for (const c of mine) {
      const n = ++chartNo;
      const chartPath = `xl/charts/chart${n}.xml`;
      let body = c.xml ?? chartXml(c, cells);
      // Follow sheets that were renamed since the chart was made.
      for (const [id, old] of Object.entries(c.names)) {
        const now = current.get(id);
        if (now && now !== old) {
          const quoted = (s: string) => xml(`'${s.replace(/'/g, "''")}'!`);
          body = body.split(quoted(old)).join(quoted(now)).split(`<c:f>${xml(old)}!`).join(`<c:f>${quoted(now)}`);
        }
      }
      // Relationship ids inside an imported chart must keep working.
      let chartRels: string | undefined;
      const original = [...(c.xml ?? "").matchAll(/r:id="([^"]+)"/g)].map((m) => m[1]!);
      for (const [i, extra] of (c.extras ?? []).entries()) {
        const file = `c${n}-${extra.file}`;
        zip.file(`xl/charts/${file}`, extra.data);
        override(`xl/charts/${file}`, extra.contentType);
        chartRels = addRel(chartRels, original[i] ?? `rIdX${i + 1}`, extra.type, file);
      }
      // External data links can't be carried over.
      body = body.replace(/<c:externalData\b[\s\S]*?<\/c:externalData>|<c:externalData\b[^>]*\/>|<c:userShapes\b[^>]*\/>/g, "");
      zip.file(chartPath, body);
      if (chartRels) zip.file(relsPath(chartPath), chartRels);
      override(chartPath, CT_CHART);

      const relId = `rIdChart${n}`;
      drawingRels = addRel(drawingRels, relId, `${NS_R}/chart`, `../charts/chart${n}.xml`);
      const at = (tag: string, k: Corner) => `<xdr:${tag}><xdr:col>${k.col}</xdr:col><xdr:colOff>${k.colOff}</xdr:colOff><xdr:row>${k.row}</xdr:row><xdr:rowOff>${k.rowOff}</xdr:rowOff></xdr:${tag}>`;
      const anchor = `<xdr:twoCellAnchor>${at("from", c.from)}${at("to", c.to)}<xdr:graphicFrame macro=""><xdr:nvGraphicFramePr><xdr:cNvPr id="${1000 + n}" name="Chart ${n}"/><xdr:cNvGraphicFramePr/></xdr:nvGraphicFramePr><xdr:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/></xdr:xfrm><a:graphic><a:graphicData uri="${NS_C}"><c:chart xmlns:c="${NS_C}" xmlns:r="${NS_R}" r:id="${relId}"/></a:graphicData></a:graphic></xdr:graphicFrame><xdr:clientData/></xdr:twoCellAnchor>`;
      drawing = drawing.includes("</xdr:wsDr>") ? drawing.replace("</xdr:wsDr>", `${anchor}</xdr:wsDr>`) : drawing.replace(/<xdr:wsDr([^>]*)\/>/, `<xdr:wsDr$1>${anchor}</xdr:wsDr>`);
    }

    zip.file(drawingPath, drawing);
    zip.file(relsPath(drawingPath), drawingRels!);
    override(drawingPath, CT_DRAWING);
    if (!existing) {
      const relId = "rIdDrawingSft";
      zip.file(relsPath(part.path), addRel(await zip.file(relsPath(part.path))?.async("string"), relId, `${NS_R}/drawing`, `/${drawingPath}`));
      let ws = await zip.file(part.path)!.async("string");
      if (!ws.includes("xmlns:r=")) ws = ws.replace("<worksheet ", `<worksheet xmlns:r="${NS_R}" `);
      const after = ws.search(/<(legacyDrawing|legacyDrawingHF|picture|oleObjects|controls|webPublishItems|tableParts|extLst)\b|<\/worksheet>/);
      zip.file(part.path, `${ws.slice(0, after)}<drawing r:id="${relId}"/>${ws.slice(after)}`);
    }
  }
  zip.file("[Content_Types].xml", types);
}

/** A chart for the selected cells: a text first row names the series, a text first column labels the points. */
export function chartFromSelection(sheetId: string, sheetName: string, g: Range, kind: ChartKind, value: (r: number, c: number) => unknown, existing: number): Chart | null {
  const isText = (v: unknown) => typeof v === "string" && v.trim() !== "" && Number.isNaN(Number(v));
  const cols = Array.from({ length: g.endColumn - g.startColumn + 1 }, (_, i) => g.startColumn + i);
  const rows = Array.from({ length: g.endRow - g.startRow + 1 }, (_, i) => g.startRow + i);
  const header = rows.length > 1 && cols.some((c) => isText(value(g.startRow, c)));
  const labels = cols.length > 1 && rows.slice(header ? 1 : 0).some((r) => isText(value(r, g.startColumn)));
  const startRow = g.startRow + (header ? 1 : 0);
  const column = (c: number, from = startRow) => sheetRef(sheetName, { startRow: from, endRow: g.endRow, startColumn: c, endColumn: c });
  const series = cols
    .slice(labels ? 1 : 0)
    .filter((c) => rows.some((r) => r >= startRow && typeof value(r, c) === "number"))
    .map((c) => ({
      valuesRef: column(c),
      nameRef: header ? sheetRef(sheetName, { startRow: g.startRow, endRow: g.startRow, startColumn: c, endColumn: c }) : undefined,
      categoriesRef: labels ? column(g.startColumn) : undefined,
    }));
  if (!series.length) return null;
  const from = { col: g.endColumn + 2, row: g.startRow + existing * 16, colOff: 0, rowOff: 0 };
  return { id: uid(), sheetId, kind, title: "", series: kind === "pie" ? series.slice(0, 1) : series, names: { [sheetId]: sheetName }, from, to: { col: from.col + 8, row: from.row + 15, colOff: 0, rowOff: 0 } };
}

/** Keeps charts pointing at the same data when rows or columns are inserted (count > 0) or removed (count < 0). */
export function shiftCharts(charts: Chart[], sheetId: string, sheetName: string, axis: "row" | "column", at: number, count: number): Chart[] {
  const [startKey, endKey] = axis === "row" ? (["startRow", "endRow"] as const) : (["startColumn", "endColumn"] as const);
  const move = (ref: string, names: Record<string, string>) => {
    const p = splitRef(ref);
    if (!p || (p.sheet !== sheetName && p.sheet !== names[sheetId])) return ref;
    const g = { ...p.range };
    if (count > 0) {
      if (g[startKey] >= at) g[startKey] += count;
      if (g[endKey] >= at) g[endKey] += count;
    } else {
      const gone = -count;
      const after = (i: number) => (i < at ? i : Math.max(at, i - gone));
      const lastRemoved = at + gone - 1;
      if (g[startKey] >= at && g[endKey] <= lastRemoved) return ref;
      g[endKey] = g[endKey] <= lastRemoved && g[endKey] >= at ? at - 1 : after(g[endKey]);
      g[startKey] = after(g[startKey]);
    }
    return sheetRef(p.sheet, g);
  };
  return charts.map((c) => ({
    ...c,
    series: c.series.map((s) => ({
      valuesRef: move(s.valuesRef, c.names),
      nameRef: s.nameRef && move(s.nameRef, c.names),
      categoriesRef: s.categoriesRef && move(s.categoriesRef, c.names),
    })),
    xml: c.xml?.replace(/<c:f>([\s\S]*?)<\/c:f>/g, (_, f: string) => `<c:f>${xml(move(unxml(f), c.names))}</c:f>`),
  }));
}
