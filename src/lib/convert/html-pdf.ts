/**
 * Lays sanitised HTML out into a real, selectable-text PDF (headings, paragraphs, inline styles, lists,
 * quotes, code, tables, images, page breaks). Returns null when the text uses a script the bundled fonts
 * can't draw (e.g. CJK, Arabic, emoji), so the caller can fall back to picture pages.
 */
import type { PDFFont, PDFPage, RGB } from "pdf-lib";

const DRAWABLE = /^[\p{Script=Latin}\p{Script=Cyrillic}\p{Script=Greek}\p{Script=Armenian}\p{Script=Georgian}\p{Script=Common}\p{Script=Inherited}]*$/u;
export const canDraw = (text: string) => DRAWABLE.test(text) && !/\p{Extended_Pictographic}/u.test(text.replace(/[©®™]/g, ""));

type Script = "base" | "hy" | "ka";
const scriptOf = (ch: string): Script => (/\p{Script=Armenian}/u.test(ch) ? "hy" : /\p{Script=Georgian}/u.test(ch) ? "ka" : "base");

interface Style {
  size: number;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  color: [number, number, number];
}
interface Token {
  text: string;
  style: Style;
  space?: boolean;
  br?: boolean;
}
type Align = "left" | "center" | "right" | "justify";

export interface PdfLayoutOptions {
  landscape?: boolean;
  /** Fetches a bundled font; overridable for tests. */
  loadFont?: (file: string) => Promise<ArrayBuffer>;
}

const INK: [number, number, number] = [0.1, 0.11, 0.14];
const HEADING: Record<string, number> = { H1: 22, H2: 17, H3: 14, H4: 12, H5: 11, H6: 11 };

function parseColor(v: string): [number, number, number] | null {
  const hex = /^#([0-9a-f]{6})$/i.exec(v.trim());
  if (hex) {
    const n = parseInt(hex[1]!, 16);
    return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
  }
  const m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i.exec(v.trim());
  return m ? [Number(m[1]) / 255, Number(m[2]) / 255, Number(m[3]) / 255] : null;
}

const defaultLoad = async (file: string) => {
  const res = await fetch(`/fonts/${file}`);
  if (!res.ok) throw new Error("Couldn't load the PDF font.");
  return res.arrayBuffer();
};

export async function htmlToTextPdf(html: string, opts: PdfLayoutOptions = {}): Promise<Blob | null> {
  const body = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body;
  const all = body.textContent ?? "";
  if (!canDraw(all)) return null;

  const lib = await import("pdf-lib");
  const { PDFDocument, rgb, degrees } = lib;
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setCreator("SmartFileTools");
  const load = opts.loadFont ?? defaultLoad;
  // Embedded whole: pdf-lib's subsetter drops glyphs. The files are pre-trimmed to keep PDFs small.
  const embed = async (f: string) => doc.embedFont(await load(f), { subset: false });
  const family = async (suffix: "" | "-Bold"): Promise<Record<Script, PDFFont>> => {
    const base = await embed(`NotoSansDoc${suffix}.ttf`);
    return {
      base,
      hy: /\p{Script=Armenian}/u.test(all) ? await embed(`NotoSansArmenian${suffix}.ttf`) : base,
      ka: /\p{Script=Georgian}/u.test(all) ? await embed(`NotoSansGeorgian${suffix}.ttf`) : base,
    };
  };
  const regular = await family("");
  // The bold face is only embedded when something in the document is bold.
  const bold = body.querySelector("b,strong,th,h1,h2,h3,h4,h5,h6,[style*='font-weight']") ? await family("-Bold") : regular;
  const base = regular.base;

  const [W, H] = opts.landscape ? [841.89, 595.28] : [595.28, 841.89];
  const M = 54;
  let page: PDFPage = doc.addPage([W, H]);
  let y = H - M;
  const newPage = () => {
    page = doc.addPage([W, H]);
    y = H - M;
  };
  const ensure = (h: number) => {
    if (y - h < M && y < H - M) newPage();
  };

  const col = (c: [number, number, number]): RGB => rgb(c[0], c[1], c[2]);
  const runs = (text: string, heavy = false): { text: string; font: PDFFont }[] => {
    const out: { text: string; font: PDFFont }[] = [];
    for (const ch of text) {
      const font = (heavy ? bold : regular)[scriptOf(ch)];
      const last = out[out.length - 1];
      if (last && last.font === font) last.text += ch;
      else out.push({ text: ch, font });
    }
    return out;
  };
  const widthOf = (text: string, size: number, heavy = false) => runs(text, heavy).reduce((n, r) => n + r.font.widthOfTextAtSize(r.text, size), 0);

  /* ── inline content → tokens → lines ───────────────────────────── */

  function tokens(node: Node, style: Style, out: Token[], pre = false) {
    if (node.nodeType === 3) {
      let t = node.textContent ?? "";
      if (!pre) t = t.replace(/[\t\n\r ]+/g, " ");
      for (const part of t.split(pre ? /(\n| )/ : /( )/)) {
        if (part === "") continue;
        if (part === "\n") out.push({ text: "", style, br: true });
        else out.push({ text: part.replace(/\t/g, "    "), style, space: part === " " });
      }
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (tag === "BR") return void out.push({ text: "", style, br: true });
    if (tag === "IMG" || tag === "UL" || tag === "OL" || tag === "TABLE") return;
    const s: Style = { ...style };
    if (tag === "B" || tag === "STRONG") s.bold = true;
    if (tag === "I" || tag === "EM") s.italic = true;
    if (tag === "U") s.underline = true;
    if (tag === "S" || tag === "DEL" || tag === "STRIKE") s.strike = true;
    if (tag === "A") {
      s.underline = true;
      s.color = [0.02, 0.39, 0.76];
    }
    const css = el.style;
    if (css?.color) s.color = parseColor(css.color) ?? s.color;
    if (css?.fontSize) {
      const n = parseFloat(css.fontSize);
      if (n > 0) s.size = Math.min(72, css.fontSize.endsWith("px") ? n * 0.75 : n);
    }
    if (css?.fontWeight === "bold" || Number(css?.fontWeight) >= 600) s.bold = true;
    if (css?.fontStyle === "italic") s.italic = true;
    el.childNodes.forEach((c) => tokens(c, s, out, pre));
  }

  function wrap(list: Token[], maxW: number, keepSpaces = false): Token[][] {
    const lines: Token[][] = [];
    let line: Token[] = [];
    let w = 0;
    const push = () => {
      while (!keepSpaces && line.length && line[line.length - 1]!.space) line.pop();
      lines.push(line);
      line = [];
      w = 0;
    };
    // Group adjacent non-space tokens so a word with mixed styles is never split.
    const words: Token[][] = [];
    for (const t of list) {
      const prev = words[words.length - 1];
      if (!t.space && !t.br && prev && !prev[0]!.space && !prev[0]!.br) prev.push(t);
      else words.push([t]);
    }
    for (const word of words) {
      const first = word[0]!;
      if (first.br) {
        push();
        continue;
      }
      const ww = word.reduce((n, t) => n + widthOf(t.text, t.style.size, t.style.bold), 0);
      if (first.space) {
        if (line.length || keepSpaces) {
          line.push(first);
          w += ww;
        }
        continue;
      }
      if (line.length && w + ww > maxW) push();
      if (ww <= maxW) {
        line.push(...word);
        w += ww;
        continue;
      }
      // A single word wider than the column: break it by characters.
      for (const t of word) {
        let chunk = "";
        for (const ch of t.text) {
          if (chunk && w + widthOf(chunk + ch, t.style.size, t.style.bold) > maxW) {
            line.push({ ...t, text: chunk });
            push();
            chunk = "";
          }
          chunk += ch;
        }
        line.push({ ...t, text: chunk });
        w += widthOf(chunk, t.style.size, t.style.bold);
      }
    }
    if (line.length) push();
    return lines;
  }

  const lineHeight = (line: Token[], fallback: number) => Math.max(fallback, ...line.map((t) => t.style.size)) * 1.42;

  function drawLine(line: Token[], x: number, top: number, maxW: number, align: Align, size: number, last: boolean) {
    const lw = line.reduce((n, t) => n + widthOf(t.text, t.style.size, t.style.bold), 0);
    const spaces = line.filter((t) => t.space).length;
    const extra = align === "justify" && !last && spaces ? (maxW - lw) / spaces : 0;
    let cx = x + (align === "center" ? (maxW - lw) / 2 : align === "right" ? maxW - lw : 0);
    const baseline = top - Math.max(size, ...line.map((t) => t.style.size)) * 1.06;
    for (const t of line) {
      const s = t.style;
      const start = cx;
      if (!t.space) {
        for (const r of runs(t.text, s.bold)) {
          page.drawText(r.text, { x: cx, y: baseline, size: s.size, font: r.font, color: col(s.color), ySkew: s.italic ? degrees(11) : undefined });
          cx += r.font.widthOfTextAtSize(r.text, s.size);
        }
      } else cx += widthOf(t.text, s.size, s.bold) + extra;
      if (s.underline) page.drawLine({ start: { x: start, y: baseline - 1.5 }, end: { x: cx, y: baseline - 1.5 }, thickness: 0.6, color: col(s.color) });
      if (s.strike) page.drawLine({ start: { x: start, y: baseline + s.size * 0.3 }, end: { x: cx, y: baseline + s.size * 0.3 }, thickness: 0.6, color: col(s.color) });
    }
  }

  function paragraph(list: Token[], x: number, maxW: number, o: { align?: Align; size: number; after?: number; marker?: string; keepSpaces?: boolean; bar?: boolean }) {
    const lines = wrap(list, maxW, o.keepSpaces);
    lines.forEach((line, i) => {
      const lh = lineHeight(line, o.size);
      ensure(lh);
      if (i === 0 && o.marker) page.drawText(o.marker, { x: x - widthOf(o.marker, o.size) - 6, y: y - o.size * 1.06, size: o.size, font: base, color: col(INK) });
      if (o.bar) page.drawRectangle({ x: x - 12, y: y - lh, width: 2.5, height: lh, color: rgb(0.72, 0.74, 0.8) });
      drawLine(line, x, y, maxW, o.align ?? "left", o.size, i === lines.length - 1);
      y -= lh;
    });
    if (lines.length) y -= o.after ?? 0;
  }

  /* ── images ────────────────────────────────────────────────────── */

  async function image(el: HTMLImageElement, x: number, maxW: number) {
    const src = el.getAttribute("src") ?? "";
    if (!src.startsWith("data:image/")) return;
    try {
      const bytes = new Uint8Array(await (await fetch(src)).arrayBuffer());
      let img;
      if (/^data:image\/png/i.test(src)) img = await doc.embedPng(bytes);
      else if (/^data:image\/jpe?g/i.test(src)) img = await doc.embedJpg(bytes);
      else {
        const bmp = await createImageBitmap(new Blob([bytes as BlobPart]));
        const c = document.createElement("canvas");
        c.width = bmp.width;
        c.height = bmp.height;
        c.getContext("2d")!.drawImage(bmp, 0, 0);
        img = await doc.embedPng(c.toDataURL("image/png"));
      }
      const wanted = parseFloat(el.getAttribute("width") ?? "") * 0.75 || img.width * 0.75;
      let w = Math.min(wanted, maxW);
      let h = (img.height / img.width) * w;
      const maxH = H - M * 2;
      if (h > maxH) {
        w *= maxH / h;
        h = maxH;
      }
      ensure(h);
      page.drawImage(img, { x, y: y - h, width: w, height: h });
      y -= h + 8;
    } catch {
      /* an unreadable image must not fail the whole document */
    }
  }

  /* ── tables ────────────────────────────────────────────────────── */

  function table(el: HTMLTableElement, x: number, maxW: number, style: Style) {
    const rows = Array.from(el.rows).map((tr) => Array.from(tr.cells));
    const cols = Math.max(0, ...rows.map((r) => r.reduce((n, c) => n + Math.max(1, c.colSpan), 0)));
    if (!cols) return;
    const size = cols > 8 ? 7.5 : cols > 5 ? 9 : 10;
    // Column widths follow the longest content, with a floor so narrow columns stay readable.
    const weight = Array<number>(cols).fill(3);
    for (const r of rows) {
      let c = 0;
      for (const cell of r) {
        if (cell.colSpan <= 1) weight[c] = Math.max(weight[c] ?? 3, Math.min(40, (cell.textContent ?? "").trim().length));
        c += Math.max(1, cell.colSpan);
      }
    }
    const total = weight.reduce((a, b) => a + b, 0);
    const widths = weight.map((w) => (w / total) * maxW);
    const header = rows[0]?.every((c) => c.tagName === "TH") ? rows[0] : null;

    const layout = (r: HTMLTableCellElement[]) => {
      let c = 0;
      const cells = r.map((cell) => {
        const span = Math.max(1, cell.colSpan);
        const w = widths.slice(c, c + span).reduce((a, b) => a + b, 0);
        const left = x + widths.slice(0, c).reduce((a, b) => a + b, 0);
        c += span;
        const t: Token[] = [];
        tokens(cell, { ...style, size, bold: cell.tagName === "TH" }, t);
        return { left, w, head: cell.tagName === "TH", lines: wrap(t, w - 8), align: (cell.style.textAlign || "left") as Align };
      });
      const h = Math.max(size * 1.42, ...cells.map((cl) => cl.lines.reduce((n, l) => n + lineHeight(l, size), 0))) + 6;
      return { cells, h };
    };
    const drawRow = (r: ReturnType<typeof layout>) => {
      for (const cl of r.cells) {
        page.drawRectangle({ x: cl.left, y: y - r.h, width: cl.w, height: r.h, borderColor: rgb(0.76, 0.78, 0.84), borderWidth: 0.6, color: cl.head ? rgb(0.94, 0.94, 0.97) : undefined });
        let top = y - 3;
        for (const [i, l] of cl.lines.entries()) {
          const lh = lineHeight(l, size);
          if (top - lh < y - r.h) break;
          drawLine(l, cl.left + 4, top, cl.w - 8, cl.align, size, i === cl.lines.length - 1);
          top -= lh;
        }
      }
      y -= r.h;
    };
    for (const [i, row] of rows.entries()) {
      const r = layout(row);
      // A row taller than the page is clipped to the page height.
      r.h = Math.min(r.h, H - M * 2);
      if (y - r.h < M) {
        newPage();
        if (header && i > 0) drawRow(layout(header));
      }
      drawRow(r);
    }
    y -= 10;
  }

  /* ── block walker ──────────────────────────────────────────────── */

  const BLOCKISH = /^(P|DIV|H[1-6]|UL|OL|LI|TABLE|PRE|BLOCKQUOTE|SECTION|ARTICLE|HEADER|FOOTER|MAIN|NAV|FIGURE|HR|IMG|DL)$/;

  async function block(node: Node, x: number, maxW: number, style: Style, ctx: { quote?: boolean; depth: number }): Promise<void> {
    if (node.nodeType === 3) {
      const t: Token[] = [];
      tokens(node, style, t);
      if (t.some((k) => !k.space)) paragraph(t, x, maxW, { size: style.size, after: 7, bar: ctx.quote });
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as HTMLElement;
    const tag = el.tagName;
    const align = (el.style.textAlign || undefined) as Align | undefined;
    if (tag === "HR") {
      if (el.hasAttribute("data-page-break")) return newPage();
      ensure(14);
      page.drawLine({ start: { x, y: y - 6 }, end: { x: x + maxW, y: y - 6 }, thickness: 0.7, color: rgb(0.78, 0.8, 0.85) });
      y -= 16;
      return;
    }
    if (tag === "IMG") return image(el as HTMLImageElement, x, maxW);
    if (tag === "TABLE") return table(el as HTMLTableElement, x, maxW, style);
    if (HEADING[tag]) {
      const s = { ...style, size: HEADING[tag]!, bold: true };
      const t: Token[] = [];
      tokens(el, s, t);
      if (y < H - M) y -= s.size * 0.45;
      ensure(s.size * 3); // keep a heading with the text that follows it
      paragraph(t, x, maxW, { size: s.size, align, after: s.size * 0.35 });
      for (const img of Array.from(el.querySelectorAll("img"))) await image(img, x, maxW);
      return;
    }
    if (tag === "UL" || tag === "OL") {
      let n = Number(el.getAttribute("start") ?? 1);
      for (const li of Array.from(el.children)) {
        if (li.tagName !== "LI") continue;
        const t: Token[] = [];
        li.childNodes.forEach((c) => tokens(c, style, t));
        while (t[0]?.space) t.shift();
        paragraph(t, x + 18, maxW - 18, { size: style.size, after: 3, marker: tag === "OL" ? `${n}.` : ctx.depth % 2 ? "–" : "•", bar: ctx.quote });
        n++;
        for (const child of Array.from(li.children)) {
          if (child.tagName === "UL" || child.tagName === "OL" || child.tagName === "TABLE") await block(child, x + 18, maxW - 18, style, { ...ctx, depth: ctx.depth + 1 });
          else if (child.tagName === "IMG") await image(child as HTMLImageElement, x + 18, maxW - 18);
        }
      }
      y -= 5;
      return;
    }
    if (tag === "PRE") {
      const t: Token[] = [];
      tokens(el, { ...style, size: 9, color: [0.2, 0.22, 0.3] }, t, true);
      paragraph(t, x + 8, maxW - 16, { size: 9, after: 9, keepSpaces: true });
      return;
    }
    if (tag === "BLOCKQUOTE") {
      for (const c of Array.from(el.childNodes)) await block(c, x + 16, maxW - 16, { ...style, color: [0.28, 0.3, 0.36] }, { ...ctx, quote: true });
      return;
    }
    const hasBlocks = Array.from(el.children).some((c) => BLOCKISH.test(c.tagName));
    if (hasBlocks) {
      for (const c of Array.from(el.childNodes)) await block(c, x, maxW, style, ctx);
      return;
    }
    const t: Token[] = [];
    tokens(el, style, t);
    if (t.some((k) => !k.space && !k.br)) paragraph(t, x, maxW, { size: style.size, align, after: 7, bar: ctx.quote });
    else if (tag === "P") y -= style.size * 0.9; // intentional blank line
  }

  const root: Style = { size: 11, bold: false, italic: false, underline: false, strike: false, color: INK };
  for (const c of Array.from(body.childNodes)) await block(c, M, W - M * 2, root, { depth: 0 });
  const bytes = await doc.save();
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
