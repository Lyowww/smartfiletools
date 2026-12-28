/**
 * Slide deck model used by the presentation editor, plus PPTX import / export.
 *
 * Coordinates are in "slide pixels": 960 px wide (13.33 in → 72 px per inch), so 1 px = 1 pt of text.
 * Supported in PPTX round-trip: text boxes (one style per box), shapes (rect, rounded rect, ellipse, triangle,
 * arrow, line, star), pictures, simple tables, solid backgrounds, rotation and speaker notes.
 * Not supported: animations, transitions, charts, SmartArt, gradients/effects, per-run formatting inside one box.
 */

export const SLIDE_W = 960;

export type Align = "left" | "center" | "right" | "justify";
export type ShapeKind = "rect" | "round" | "ellipse" | "triangle" | "arrow" | "line" | "star";

export interface TextStyle {
  size: number;
  font: string;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  align: Align;
  valign: "top" | "middle" | "bottom";
  bullets: boolean;
}

interface Base {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  rot: number;
}
export interface TextEl extends Base {
  type: "text";
  text: string;
  style: TextStyle;
  fill: string | null;
  stroke: string | null;
}
export interface ShapeEl extends Base {
  type: "shape";
  shape: ShapeKind;
  fill: string | null;
  stroke: string | null;
  strokeW: number;
  text: string;
  style: TextStyle;
}
export interface ImageEl extends Base {
  type: "image";
  src: string;
}
export interface TableEl extends Base {
  type: "table";
  cells: string[][];
  style: TextStyle;
  header: boolean;
  headerFill: string;
  border: string;
}
export type El = TextEl | ShapeEl | ImageEl | TableEl;

export interface Slide {
  id: string;
  bg: string;
  els: El[];
  notes: string;
}
export interface Theme {
  name: string;
  bg: string;
  fg: string;
  accent: string;
  accent2: string;
  font: string;
}
export interface Deck {
  w: number;
  h: number;
  theme: Theme;
  slides: Slide[];
}

export const uid = () => Math.random().toString(36).slice(2, 10);

export const THEMES: Theme[] = [
  { name: "Office", bg: "#ffffff", fg: "#1f2937", accent: "#2563eb", accent2: "#f59e0b", font: "Calibri" },
  { name: "Dark", bg: "#111827", fg: "#f9fafb", accent: "#818cf8", accent2: "#34d399", font: "Arial" },
  { name: "Sunset", bg: "#fff7ed", fg: "#431407", accent: "#ea580c", accent2: "#be123c", font: "Georgia" },
  { name: "Forest", bg: "#f0fdf4", fg: "#14532d", accent: "#16a34a", accent2: "#ca8a04", font: "Verdana" },
  { name: "Ocean", bg: "#ecfeff", fg: "#083344", accent: "#0891b2", accent2: "#7c3aed", font: "Trebuchet MS" },
  { name: "Mono", bg: "#fafafa", fg: "#171717", accent: "#171717", accent2: "#737373", font: "Courier New" },
  { name: "Bold", bg: "#1e1b4b", fg: "#ffffff", accent: "#facc15", accent2: "#fb7185", font: "Impact" },
];

export const FONTS = ["Calibri", "Arial", "Times New Roman", "Georgia", "Verdana", "Trebuchet MS", "Courier New", "Comic Sans MS", "Impact", "Garamond", "Tahoma"];

export function baseStyle(theme: Theme, over: Partial<TextStyle> = {}): TextStyle {
  return {
    size: 20,
    font: theme.font,
    color: theme.fg,
    bold: false,
    italic: false,
    underline: false,
    align: "left",
    valign: "top",
    bullets: false,
    ...over,
  };
}

export function makeText(theme: Theme, x: number, y: number, w: number, h: number, text: string, over: Partial<TextStyle> = {}): TextEl {
  return { id: uid(), type: "text", x, y, w, h, rot: 0, text, style: baseStyle(theme, over), fill: null, stroke: null };
}

export function makeShape(theme: Theme, shape: ShapeKind, x: number, y: number, w: number, h: number): ShapeEl {
  return {
    id: uid(),
    type: "shape",
    shape,
    x,
    y,
    w,
    h,
    rot: 0,
    fill: shape === "line" ? null : theme.accent,
    stroke: shape === "line" ? theme.accent : null,
    strokeW: shape === "line" ? 4 : 0,
    text: "",
    style: baseStyle(theme, { align: "center", valign: "middle", color: "#ffffff" }),
  };
}

export function makeTable(theme: Theme, rows: number, cols: number, x = 80, y = 160, w = 800): TableEl {
  return {
    id: uid(),
    type: "table",
    x,
    y,
    w,
    h: rows * 48,
    rot: 0,
    cells: Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (r === 0 ? `Column ${c + 1}` : ""))),
    style: baseStyle(theme, { size: 18 }),
    header: true,
    headerFill: theme.accent,
    border: "#9ca3af",
  };
}

export type LayoutId = "title" | "content" | "two" | "section" | "titleOnly" | "blank" | "picture";
export const LAYOUTS: { id: LayoutId; label: string }[] = [
  { id: "title", label: "Title slide" },
  { id: "content", label: "Title and content" },
  { id: "two", label: "Two columns" },
  { id: "section", label: "Section header" },
  { id: "titleOnly", label: "Title only" },
  { id: "picture", label: "Picture with caption" },
  { id: "blank", label: "Blank" },
];

export function makeSlide(theme: Theme, layout: LayoutId, h: number, title = ""): Slide {
  const els: El[] = [];
  const T = (y: number, hh: number, text: string, o: Partial<TextStyle> = {}, x = 60, w = 840) => makeText(theme, x, y, w, hh, text, { size: 40, bold: true, color: theme.fg, valign: "middle", ...o });
  switch (layout) {
    case "title":
      els.push(T(h * 0.28, 110, title || "Presentation title", { size: 54, align: "center" }, 80, 800));
      els.push(makeText(theme, 160, h * 0.28 + 130, 640, 60, "Subtitle", { size: 26, align: "center", color: theme.accent }));
      break;
    case "content":
      els.push(T(30, 80, title || "Slide title"));
      els.push(makeText(theme, 60, 130, 840, h - 180, "First point\nSecond point\nThird point", { size: 26, bullets: true }));
      break;
    case "two":
      els.push(T(30, 80, title || "Slide title"));
      els.push(makeText(theme, 60, 130, 410, h - 180, "Left column\nPoint\nPoint", { size: 24, bullets: true }));
      els.push(makeText(theme, 490, 130, 410, h - 180, "Right column\nPoint\nPoint", { size: 24, bullets: true }));
      break;
    case "section": {
      const bar = makeShape(theme, "rect", 60, h / 2 - 4, 120, 8);
      els.push(bar, T(h / 2 - 110, 100, title || "Section title", { size: 48, valign: "bottom" }));
      els.push(makeText(theme, 60, h / 2 + 24, 840, 50, "Optional description", { size: 22, color: theme.accent }));
      break;
    }
    case "titleOnly":
      els.push(T(30, 80, title || "Slide title"));
      break;
    case "picture":
      els.push(T(30, 80, title || "Slide title"));
      els.push(makeShape(theme, "rect", 60, 130, 560, h - 180));
      (els[els.length - 1] as ShapeEl).fill = "#e5e7eb";
      (els[els.length - 1] as ShapeEl).text = "Insert a picture";
      (els[els.length - 1] as ShapeEl).style.color = "#6b7280";
      els.push(makeText(theme, 650, 130, 250, h - 180, "Caption or notes", { size: 20 }));
      break;
  }
  return { id: uid(), bg: theme.bg, els, notes: "" };
}

export function newDeck(title = "Untitled"): Deck {
  const theme = THEMES[0]!;
  const h = 540;
  return { w: SLIDE_W, h, theme, slides: [makeSlide(theme, "title", h, title), makeSlide(theme, "content", h)] };
}

/** Re-colours existing slides when the theme changes (best effort: recolours text that used the old fg/accent). */
export function applyTheme(deck: Deck, theme: Theme): Deck {
  const old = deck.theme;
  const map = (c: string | null) => {
    if (!c) return c;
    const l = c.toLowerCase();
    if (l === old.fg.toLowerCase()) return theme.fg;
    if (l === old.accent.toLowerCase()) return theme.accent;
    if (l === old.accent2.toLowerCase()) return theme.accent2;
    return c;
  };
  return {
    ...deck,
    theme,
    slides: deck.slides.map((s) => ({
      ...s,
      bg: s.bg.toLowerCase() === old.bg.toLowerCase() ? theme.bg : s.bg,
      els: s.els.map((e) => {
        const st = "style" in e ? { ...e.style, color: map(e.style.color)!, font: e.style.font === old.font ? theme.font : e.style.font } : undefined;
        if (e.type === "text") return { ...e, style: st!, fill: map(e.fill), stroke: map(e.stroke) };
        if (e.type === "shape") return { ...e, style: st!, fill: map(e.fill), stroke: map(e.stroke) };
        if (e.type === "table") return { ...e, style: st!, headerFill: map(e.headerFill)! };
        return e;
      }),
    })),
  };
}

/* ── Export ─────────────────────────────────────────────────────────── */

const hex = (c: string | null | undefined, fb = "000000") => {
  const m = (c ?? "").trim().replace("#", "");
  return /^[0-9a-f]{6}$/i.test(m) ? m.toUpperCase() : /^[0-9a-f]{3}$/i.test(m) ? m.replace(/./g, "$&$&").toUpperCase() : fb;
};
const inch = (px: number) => px / 72;

export async function deckToPptx(deck: Deck): Promise<Blob> {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.author = "SmartFileTools";
  pptx.defineLayout({ name: "SFT", width: inch(deck.w), height: inch(deck.h) });
  pptx.layout = "SFT";
  const SHAPE: Record<ShapeKind, string> = { rect: "rect", round: "roundRect", ellipse: "ellipse", triangle: "triangle", arrow: "rightArrow", line: "line", star: "star5" };

  const textOpts = (e: { x: number; y: number; w: number; h: number; rot: number }, st: TextStyle) => ({
    x: inch(e.x),
    y: inch(e.y),
    w: inch(e.w),
    h: inch(e.h),
    rotate: e.rot || undefined,
    fontSize: st.size,
    fontFace: st.font,
    color: hex(st.color),
    bold: st.bold,
    italic: st.italic,
    underline: st.underline ? { style: "sng" as const } : undefined,
    align: st.align,
    valign: st.valign === "middle" ? ("middle" as const) : st.valign,
    margin: 4,
  });
  const paras = (text: string, st: TextStyle) => text.split("\n").map((t, i, a) => ({ text: t, options: { bullet: st.bullets ? true : undefined, breakLine: i < a.length - 1 } }));

  for (const s of deck.slides) {
    const slide = pptx.addSlide();
    slide.background = { color: hex(s.bg, "FFFFFF") };
    for (const e of s.els) {
      if (e.type === "text") {
        slide.addText(paras(e.text, e.style), {
          ...textOpts(e, e.style),
          fill: e.fill ? { color: hex(e.fill) } : undefined,
          line: e.stroke ? { color: hex(e.stroke), width: 1 } : undefined,
        });
      } else if (e.type === "shape") {
        const o = {
          x: inch(e.x),
          y: inch(e.y),
          w: inch(e.w),
          h: inch(e.h),
          rotate: e.rot || undefined,
          fill: e.fill ? { color: hex(e.fill) } : undefined,
          line: e.stroke ? { color: hex(e.stroke), width: e.strokeW || 1 } : e.shape === "line" ? { color: "000000", width: 2 } : undefined,
        };
        if (e.text) slide.addText(paras(e.text, e.style), { ...textOpts(e, e.style), shape: SHAPE[e.shape] as never, fill: o.fill, line: o.line });
        else slide.addShape(SHAPE[e.shape] as never, o);
      } else if (e.type === "image") {
        if (/^data:image\/(png|jpe?g|gif|webp|bmp)/i.test(e.src))
          slide.addImage({ data: e.src, x: inch(e.x), y: inch(e.y), w: inch(e.w), h: inch(e.h), rotate: e.rot || undefined });
      } else if (e.type === "table") {
        const rowH = inch(e.h / Math.max(1, e.cells.length));
        slide.addTable(
          e.cells.map((row, r) =>
            row.map((c) => ({
              text: c,
              options: {
                bold: e.header && r === 0 ? true : e.style.bold,
                color: e.header && r === 0 ? "FFFFFF" : hex(e.style.color),
                fill: e.header && r === 0 ? { color: hex(e.headerFill) } : undefined,
                fontSize: e.style.size,
                fontFace: e.style.font,
                align: e.style.align as "left",
                valign: "middle" as const,
                border: { type: "solid" as const, color: hex(e.border), pt: 1 },
              },
            })),
          ),
          { x: inch(e.x), y: inch(e.y), w: inch(e.w), rowH },
        );
      }
    }
    if (s.notes.trim()) slide.addNotes(s.notes);
  }
  return (await pptx.write({ outputType: "blob" })) as Blob;
}

/* ── Import ─────────────────────────────────────────────────────────── */

const EMU_PX = (deckW: number, cx: number) => deckW / cx;
const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", bmp: "image/bmp" };

function kids(el: Element, name: string): Element[] {
  return Array.from(el.children).filter((c) => c.tagName === name);
}
function first(el: Element | null | undefined, path: string): Element | null {
  let cur: Element | null | undefined = el;
  for (const p of path.split("/")) {
    if (!cur) return null;
    cur = kids(cur, p)[0] ?? null;
  }
  return cur ?? null;
}
function descend(el: Element, tag: string): Element[] {
  return Array.from(el.getElementsByTagName(tag));
}

export async function pptxToDeck(data: ArrayBuffer): Promise<Deck> {
  const { default: JSZip } = await import("jszip");
  const zip = await JSZip.loadAsync(data);
  const parse = async (path: string) => {
    const f = zip.file(path);
    return f ? new DOMParser().parseFromString(await f.async("string"), "application/xml") : null;
  };
  const relsOf = async (part: string) => {
    const dir = part.slice(0, part.lastIndexOf("/") + 1);
    const base = part.slice(part.lastIndexOf("/") + 1);
    const doc = await parse(`${dir}_rels/${base}.rels`);
    const map: Record<string, { target: string; type: string }> = {};
    if (doc)
      for (const r of descend(doc.documentElement, "Relationship")) {
        let t = r.getAttribute("Target") ?? "";
        if (!/^https?:/i.test(t)) {
          const parts = (t.startsWith("/") ? t.slice(1) : dir + t).split("/");
          const out: string[] = [];
          for (const p of parts) {
    if (p === "..") out.pop();
    else if (p !== ".") out.push(p);
  }
          t = out.join("/");
        }
        map[r.getAttribute("Id") ?? ""] = { target: t, type: r.getAttribute("Type") ?? "" };
      }
    return map;
  };

  const pres = await parse("ppt/presentation.xml");
  if (!pres) throw new Error("This doesn't look like a PowerPoint file.");
  const sz = descend(pres.documentElement, "p:sldSz")[0];
  const cx = Number(sz?.getAttribute("cx")) || 12192000;
  const cy = Number(sz?.getAttribute("cy")) || 6858000;
  const w = SLIDE_W;
  const h = Math.round((SLIDE_W * cy) / cx);
  const k = EMU_PX(w, cx);

  // Theme colours (used when a run or shape refers to a scheme colour).
  const scheme: Record<string, string> = {};
  const th = await parse("ppt/theme/theme1.xml");
  if (th) {
    const cs = descend(th.documentElement, "a:clrScheme")[0];
    if (cs)
      for (const c of Array.from(cs.children)) {
        const v = c.firstElementChild;
        const val = v?.tagName === "a:sysClr" ? v.getAttribute("lastClr") : v?.getAttribute("val");
        if (val && /^[0-9a-f]{6}$/i.test(val)) scheme[c.tagName.replace("a:", "")] = "#" + val;
      }
    scheme.tx1 = scheme.dk1 ?? "#000000";
    scheme.bg1 = scheme.lt1 ?? "#ffffff";
    scheme.tx2 = scheme.dk2 ?? "#333333";
    scheme.bg2 = scheme.lt2 ?? "#eeeeee";
  }
  const colorOf = (fillParent: Element | null | undefined): string | null => {
    if (!fillParent) return null;
    const sf = first(fillParent, "a:solidFill");
    if (!sf) return null;
    const c = sf.firstElementChild;
    if (!c) return null;
    if (c.tagName === "a:srgbClr") return "#" + c.getAttribute("val");
    if (c.tagName === "a:schemeClr") return scheme[c.getAttribute("val") ?? ""] ?? null;
    if (c.tagName === "a:sysClr") return "#" + (/^[0-9a-f]{6}$/i.test(c.getAttribute("lastClr") ?? "") ? c.getAttribute("lastClr") : "000000");
    return null;
  };

  const sldIds = descend(pres.documentElement, "p:sldId").map((s) => s.getAttribute("r:id") ?? "");
  const presRels = await relsOf("ppt/presentation.xml");
  const theme0: Theme = { ...THEMES[0]!, bg: scheme.bg1 ?? "#ffffff", fg: scheme.tx1 ?? "#1f2937", accent: scheme.accent1 ?? "#2563eb", accent2: scheme.accent2 ?? "#f59e0b" };
  const slides: Slide[] = [];

  for (const rid of sldIds) {
    const part = presRels[rid]?.target;
    if (!part) continue;
    const doc = await parse(part);
    if (!doc) continue;
    const rels = await relsOf(part);
    const layoutPart = Object.values(rels).find((r) => r.type.endsWith("/slideLayout"))?.target;
    const layoutDoc = layoutPart ? await parse(layoutPart) : null;
    const layoutRels = layoutPart ? await relsOf(layoutPart) : {};
    const masterPart = Object.values(layoutRels).find((r) => r.type.endsWith("/slideMaster"))?.target;
    const masterDoc = masterPart ? await parse(masterPart) : null;

    const phBox = (ph: Element | null): { x: number; y: number; w: number; h: number } | null => {
      if (!ph) return null;
      const idx = ph.getAttribute("idx");
      const type = ph.getAttribute("type");
      for (const src of [layoutDoc, masterDoc]) {
        if (!src) continue;
        for (const sp of descend(src.documentElement, "p:sp")) {
          const p2 = descend(sp, "p:ph")[0];
          if (!p2) continue;
          const match = (idx && p2.getAttribute("idx") === idx) || (type && p2.getAttribute("type") === type && !idx);
          if (!match) continue;
          const xf = descend(sp, "a:xfrm")[0];
          if (xf) {
            const off = first(xf, "a:off");
            const ext = first(xf, "a:ext");
            if (off && ext) return { x: +off.getAttribute("x")! * k, y: +off.getAttribute("y")! * k, w: +ext.getAttribute("cx")! * k, h: +ext.getAttribute("cy")! * k };
          }
        }
      }
      return null;
    };

    const bgFill = colorOf(first(doc.documentElement, "p:cSld/p:bg/p:bgPr"));
    const slide: Slide = { id: uid(), bg: bgFill ?? theme0.bg, els: [], notes: "" };
    const tree = first(doc.documentElement, "p:cSld/p:spTree");
    if (!tree) continue;

    type Xf = { ox: number; oy: number; sx: number; sy: number };
    const walk = async (parent: Element, g: Xf) => {
      for (const node of Array.from(parent.children)) {
        const tag = node.tagName;
        if (tag === "p:grpSp") {
          const xf = first(node, "p:grpSpPr/a:xfrm");
          const off = first(xf, "a:off");
          const ext = first(xf, "a:ext");
          const choff = first(xf, "a:chOff");
          const chext = first(xf, "a:chExt");
          if (off && ext && choff && chext) {
            const sx = +ext.getAttribute("cx")! / (+chext.getAttribute("cx")! || 1);
            const sy = +ext.getAttribute("cy")! / (+chext.getAttribute("cy")! || 1);
            await walk(node, { ox: g.ox + (+off.getAttribute("x")! - +choff.getAttribute("x")! * sx) * g.sx, oy: g.oy + (+off.getAttribute("y")! - +choff.getAttribute("y")! * sy) * g.sy, sx: g.sx * sx, sy: g.sy * sy });
          } else await walk(node, g);
          continue;
        }
        if (!/^p:(sp|pic|cxnSp|graphicFrame)$/.test(tag)) continue;
        const spPr = first(node, tag === "p:graphicFrame" ? "p:xfrm" : "p:spPr");
        const xfrm = tag === "p:graphicFrame" ? spPr : first(spPr, "a:xfrm");
        const ph = descend(node, "p:ph")[0] ?? null;
        let box: { x: number; y: number; w: number; h: number } | null = null;
        let rot = 0;
        const off = first(xfrm, "a:off");
        const ext = first(xfrm, "a:ext");
        if (off && ext) {
          box = {
            x: (g.ox + +off.getAttribute("x")! * g.sx) * k,
            y: (g.oy + +off.getAttribute("y")! * g.sy) * k,
            w: +ext.getAttribute("cx")! * g.sx * k,
            h: +ext.getAttribute("cy")! * g.sy * k,
          };
          rot = Math.round(+(xfrm?.getAttribute("rot") ?? 0) / 60000);
        } else box = phBox(ph);
        if (!box) box = { x: 60, y: 60, w: w - 120, h: 120 };
        const round = (n: number) => Math.round(n * 10) / 10;
        const base = { id: uid(), x: round(box.x), y: round(box.y), w: round(box.w), h: round(box.h), rot };

        if (tag === "p:pic") {
          const rId = descend(node, "a:blip")[0]?.getAttribute("r:embed");
          const target = rId ? rels[rId]?.target : null;
          const ext2 = target?.split(".").pop()?.toLowerCase() ?? "";
          if (target && MIME[ext2] && zip.file(target)) {
            const b64 = await zip.file(target)!.async("base64");
            slide.els.push({ ...base, type: "image", src: `data:${MIME[ext2]};base64,${b64}` });
          }
          continue;
        }
        if (tag === "p:graphicFrame") {
          const tbl = descend(node, "a:tbl")[0];
          if (!tbl) continue;
          const cells = kids(tbl, "a:tr").map((tr) => kids(tr, "a:tc").map((tc) => descend(tc, "a:p").map((p) => descend(p, "a:t").map((t) => t.textContent ?? "").join("")).join("\n")));
          if (!cells.length) continue;
          slide.els.push({ ...base, type: "table", cells, style: baseStyle(theme0, { size: 16 }), header: true, headerFill: theme0.accent, border: "#9ca3af" });
          continue;
        }

        // sp / cxnSp
        const prst = first(spPr, "a:prstGeom")?.getAttribute("prst") ?? (ph ? "rect" : "rect");
        const fill = colorOf(spPr);
        const ln = first(spPr, "a:ln");
        const stroke = colorOf(ln);
        const strokeW = ln ? Math.round(+(ln.getAttribute("w") ?? 0) * k * 100) / 100 : 0;
        const tx = first(node, "p:txBody");
        const ps = tx ? kids(tx, "a:p") : [];
        const text = ps.map((p) => kids(p, "a:r").concat(kids(p, "a:br"), kids(p, "a:fld")).length ? Array.from(p.children).map((c) => (c.tagName === "a:br" ? "\n" : c.tagName === "a:r" || c.tagName === "a:fld" ? (first(c, "a:t")?.textContent ?? "") : "")).join("") : "").join("\n").replace(/\n+$/, "");
        const firstRun = ps.flatMap((p) => kids(p, "a:r"))[0];
        const rPr = first(firstRun, "a:rPr");
        const pPr = ps[0] ? first(ps[0], "a:pPr") : null;
        const isTitle = /title/i.test(ph?.getAttribute("type") ?? "");
        const algn = pPr?.getAttribute("algn");
        const anchor = first(tx, "a:bodyPr")?.getAttribute("anchor");
        const style: TextStyle = {
          size: rPr?.getAttribute("sz") ? Math.round(+rPr.getAttribute("sz")! / 100) : isTitle ? 36 : 20,
          font: first(rPr, "a:latin")?.getAttribute("typeface")?.replace(/^\+.*/, "") || theme0.font,
          color: colorOf(rPr) ?? (fill && luminance(fill) < 0.5 ? "#ffffff" : theme0.fg),
          bold: rPr?.getAttribute("b") === "1" || (isTitle && rPr?.getAttribute("b") !== "0"),
          italic: rPr?.getAttribute("i") === "1",
          underline: (rPr?.getAttribute("u") ?? "none") !== "none",
          align: algn === "ctr" ? "center" : algn === "r" ? "right" : algn === "just" ? "justify" : "left",
          valign: anchor === "ctr" ? "middle" : anchor === "b" ? "bottom" : "top",
          bullets: !!(pPr && (first(pPr, "a:buChar") || first(pPr, "a:buAutoNum"))) || (!!ph && !isTitle && ph.getAttribute("type") !== "subTitle" && ps.length > 1),
        };
        const kind: ShapeKind | null =
          prst === "roundRect" ? "round" : prst === "ellipse" ? "ellipse" : prst === "triangle" ? "triangle" : prst === "rightArrow" ? "arrow" : /line|Connector/i.test(prst) ? "line" : prst === "star5" ? "star" : null;
        const isShape = tag === "p:cxnSp" || kind !== null || (fill !== null && !ph) || (stroke !== null && !ph);
        if (isShape && !(ph && text)) {
          slide.els.push({ ...base, type: "shape", shape: kind ?? "rect", fill: kind === "line" ? null : fill, stroke: kind === "line" ? (stroke ?? "#000000") : stroke, strokeW: kind === "line" ? (strokeW || 2) : strokeW, text, style });
        } else if (text.trim()) slide.els.push({ ...base, type: "text", text, style, fill, stroke });
      }
    };
    await walk(tree, { ox: 0, oy: 0, sx: 1, sy: 1 });

    const notesPart = Object.values(rels).find((r) => r.type.endsWith("/notesSlide"))?.target;
    if (notesPart) {
      const nd = await parse(notesPart);
      if (nd) {
        const body = descend(nd.documentElement, "p:sp").find((sp) => descend(sp, "p:ph")[0]?.getAttribute("type") === "body");
        if (body) slide.notes = descend(body, "a:p").map((p) => descend(p, "a:t").map((t) => t.textContent ?? "").join("")).join("\n").trim();
      }
    }
    slides.push(slide);
  }
  if (!slides.length) slides.push(makeSlide(theme0, "title", h));
  return { w, h, theme: theme0, slides };
}

function luminance(c: string): number {
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!m) return 1;
  const n = parseInt(m[1]!, 16);
  return (0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255)) / 255;
}
