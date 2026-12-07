/**
 * Document "hub" helpers: everything text-like is normalised to sanitised HTML, then emitted as
 * HTML / Markdown / TXT / RTF / DOCX / page images. Browser only (DOMParser, canvas).
 */

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Sanitiser that keeps inline `style` (fonts, colours, alignment) for the document editor. Scripts/forms/iframes are still removed. */
export async function sanitizeRichHtml(html: string): Promise<string> {
  const { default: DOMPurify } = await import("dompurify");
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ["style", "form", "input", "button", "iframe", "object", "embed"], FORBID_ATTR: ["srcset"] });
}

export async function sanitizeHtml(html: string): Promise<string> {
  const { default: DOMPurify } = await import("dompurify");
  return DOMPurify.sanitize(html, { USE_PROFILES: { html: true }, FORBID_TAGS: ["style", "form", "input", "button", "iframe", "object", "embed"], FORBID_ATTR: ["style", "srcset"] });
}

export function textToHtml(text: string): string {
  return text
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((block) => `<p>${esc(block).replace(/\n/g, "<br>")}</p>`)
    .join("\n");
}

export function linesToHtml(lines: string[]): string {
  return lines.map((l) => (l.trim() ? `<p>${esc(l)}</p>` : "")).join("\n");
}

export function tableToHtml(rows: string[][]): string {
  if (rows.length === 0) return "<p></p>";
  const [head, ...body] = rows;
  const cell = (tag: string, v: string) => `<${tag}>${esc(v)}</${tag}>`;
  return `<table><thead><tr>${head!.map((v) => cell("th", v)).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((v) => cell("td", v)).join("")}</tr>`).join("")}</tbody></table>`;
}

export function tableToMarkdown(rows: string[][]): string {
  if (rows.length === 0) return "";
  const width = Math.max(...rows.map((r) => r.length));
  const line = (r: string[]) => `| ${Array.from({ length: width }, (_, i) => (r[i] ?? "").replace(/\|/g, "\\|").replace(/\r?\n/g, " ")).join(" | ")} |`;
  return [line(rows[0]!), `| ${Array.from({ length: width }, () => "---").join(" | ")} |`, ...rows.slice(1).map(line)].join("\n") + "\n";
}

export function htmlPage(body: string, title = "Document"): string {
  return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title><style>body{font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;max-width:48rem;margin:2rem auto;padding:0 1rem;line-height:1.6;color:#1a1c2c}table{border-collapse:collapse}td,th{border:1px solid #cfd3e3;padding:.35rem .6rem}img{max-width:100%}pre{white-space:pre-wrap}</style></head><body>\n${body}\n</body></html>\n`;
}

function parseBody(html: string): HTMLElement {
  return new DOMParser().parseFromString(`<body>${html}</body>`, "text/html").body;
}

const BLOCK = new Set(["P", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "UL", "OL", "LI", "TABLE", "TR", "PRE", "BLOCKQUOTE", "SECTION", "ARTICLE", "HR", "BR"]);

export function htmlToText(html: string): string {
  const out: string[] = [];
  const walk = (node: Node, listIndex?: { n: number; ordered: boolean }) => {
    if (node.nodeType === Node.TEXT_NODE) {
      out.push((node.textContent ?? "").replace(/\s+/g, " "));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (tag === "BR") return void out.push("\n");
    if (tag === "HR") return void out.push("\n");
    if (tag === "PRE") {
      out.push("\n" + (el.textContent ?? "") + "\n");
      return;
    }
    let idx = listIndex;
    if (tag === "UL" || tag === "OL") idx = { n: 0, ordered: tag === "OL" };
    if (tag === "LI" && idx) out.push(idx.ordered ? `\n${++idx.n}. ` : "\n• ");
    else if (BLOCK.has(tag)) out.push("\n");
    el.childNodes.forEach((c) => walk(c, idx));
    if (tag === "TD" || tag === "TH") out.push("\t");
    if (BLOCK.has(tag) && tag !== "LI") out.push("\n");
  };
  walk(parseBody(html));
  return out
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/\t\n/g, "\n")
    .trim() + "\n";
}

export async function htmlToMarkdown(html: string): Promise<string> {
  const { default: Turndown } = await import("turndown");
  const td = new Turndown({ headingStyle: "atx", bulletListMarker: "-", codeBlockStyle: "fenced" });
  // Tables: render as GFM tables.
  td.addRule("table", {
    filter: "table",
    replacement: (_c, node) => {
      const rows = Array.from((node as HTMLTableElement).rows).map((r) => Array.from(r.cells).map((c) => (c.textContent ?? "").trim()));
      return "\n\n" + tableToMarkdown(rows) + "\n";
    },
  });
  return td.turndown(html).trim() + "\n";
}

export async function markdownToHtml(md: string): Promise<string> {
  const { marked } = await import("marked");
  return sanitizeHtml(await marked.parse(md, { gfm: true, breaks: false }));
}

export function textToRtf(text: string): string {
  let out = "";
  for (const ch of text.replace(/\r\n?/g, "\n")) {
    const code = ch.codePointAt(0)!;
    if (ch === "\\" || ch === "{" || ch === "}") out += "\\" + ch;
    else if (ch === "\n") out += "\\par\n";
    else if (ch === "\t") out += "\\tab ";
    else if (code < 128) out += ch;
    else if (code > 0xffff) {
      const c = code - 0x10000;
      out += `\\u${((c >> 10) + 0xd800) - 65536}?\\u${((c & 0x3ff) + 0xdc00) - 65536}?`;
    } else out += `\\u${code > 32767 ? code - 65536 : code}?`;
  }
  return `{\\rtf1\\ansi\\ansicpg1252\\deff0{\\fonttbl{\\f0 Arial;}}\\f0\\fs24 ${out}}`;
}

/* ── DOCX ──────────────────────────────────────────────────────────── */

async function rasterToPng(src: string): Promise<{ bytes: Uint8Array; width: number; height: number } | null> {
  try {
    const img = new Image();
    img.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error("img"));
      img.src = src;
    });
    const w = img.naturalWidth || 400;
    const h = img.naturalHeight || 300;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/png"));
    if (!blob) return null;
    return { bytes: new Uint8Array(await blob.arrayBuffer()), width: w, height: h };
  } catch {
    return null;
  }
}

export interface DocxPageOpts {
  size?: "A4" | "Letter";
  landscape?: boolean;
  /** Page margin in inches. */
  marginIn?: number;
  header?: string;
  footer?: string;
  pageNumbers?: boolean;
}

export async function htmlToDocx(html: string, page: DocxPageOpts = {}): Promise<Blob> {
  const d = await import("docx");
  const root = parseBody(html);
  type Child = InstanceType<typeof d.Paragraph> | InstanceType<typeof d.Table>;
  type Run = InstanceType<typeof d.TextRun> | InstanceType<typeof d.ImageRun> | InstanceType<typeof d.PageBreak>;
  const HEADINGS: Record<string, (typeof d.HeadingLevel)[keyof typeof d.HeadingLevel]> = {
    H1: d.HeadingLevel.HEADING_1, H2: d.HeadingLevel.HEADING_2, H3: d.HeadingLevel.HEADING_3,
    H4: d.HeadingLevel.HEADING_4, H5: d.HeadingLevel.HEADING_5, H6: d.HeadingLevel.HEADING_6,
  };
  type Style = { bold?: boolean; italics?: boolean; underline?: boolean; mono?: boolean; strike?: boolean; color?: string; size?: number; font?: string; highlight?: string; sup?: boolean; sub?: boolean };
  const hex = (v: string): string | undefined => {
    const m = v.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
    if (m) { const h = m[1] ?? ""; return (h.length === 3 ? h.replace(/./g, "$&$&") : h).toUpperCase(); }
    const r = v.match(/^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/i);
    return r ? [r[1], r[2], r[3]].map((n) => Math.min(255, Number(n)).toString(16).padStart(2, "0")).join("").toUpperCase() : undefined;
  };
  const ALIGN: Record<string, (typeof d.AlignmentType)[keyof typeof d.AlignmentType]> = { left: d.AlignmentType.LEFT, center: d.AlignmentType.CENTER, right: d.AlignmentType.RIGHT, justify: d.AlignmentType.JUSTIFIED };
  const alignOf = (el: HTMLElement) => ALIGN[el.style.textAlign] ?? undefined;
  const spacingOf = (el: HTMLElement) => {
    const lh = parseFloat(el.style.lineHeight);
    return lh > 0 && lh < 6 ? { line: Math.round(lh * 240) } : undefined;
  };
  const styleOf = (el: HTMLElement, base: Style): Style => {
    const st = el.style;
    const out = { ...base };
    if (st.color) out.color = hex(st.color) ?? out.color;
    if (st.backgroundColor) out.highlight = hex(st.backgroundColor) ?? out.highlight;
    if (st.fontFamily) out.font = (st.fontFamily.split(",")[0] ?? "").replace(/["']/g, "").trim() || out.font;
    if (st.fontSize) {
      const px = st.fontSize.endsWith("pt") ? parseFloat(st.fontSize) * (4 / 3) : parseFloat(st.fontSize);
      if (px > 0) out.size = Math.round(px * 1.5); // px → half-points
    }
    if (st.fontWeight === "bold" || +st.fontWeight >= 600) out.bold = true;
    if (st.fontStyle === "italic") out.italics = true;
    if (/underline/.test(st.textDecoration || st.textDecorationLine)) out.underline = true;
    if (/line-through/.test(st.textDecoration || st.textDecorationLine)) out.strike = true;
    return out;
  };

  async function runs(node: Node, style: Style = {}): Promise<Run[]> {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = (node.textContent ?? "").replace(/\s+/g, " ");
      return t ? [new d.TextRun({ text: t, bold: style.bold, italics: style.italics, underline: style.underline ? {} : undefined, strike: style.strike, color: style.color, size: style.size, font: style.mono ? "Courier New" : style.font, shading: style.highlight ? { type: d.ShadingType.CLEAR, fill: style.highlight, color: "auto" } : undefined, superScript: style.sup, subScript: style.sub })] : [];
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return [];
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (tag === "BR") return [new d.TextRun({ break: 1 })];
    if (tag === "IMG") {
      const png = await rasterToPng((el as HTMLImageElement).src || el.getAttribute("src") || "");
      if (!png) return [];
      const scale = Math.min(1, 560 / png.width);
      return [new d.ImageRun({ type: "png", data: png.bytes, transformation: { width: Math.max(1, Math.round(png.width * scale)), height: Math.max(1, Math.round(png.height * scale)) } })];
    }
    const next: Style = styleOf(el, {
      ...style,
      bold: style.bold || tag === "B" || tag === "STRONG" || /^H[1-6]$/.test(tag) || tag === "TH",
      italics: style.italics || tag === "I" || tag === "EM",
      underline: style.underline || tag === "U" || tag === "A",
      strike: style.strike || tag === "S" || tag === "DEL" || tag === "STRIKE",
      sup: style.sup || tag === "SUP",
      sub: style.sub || tag === "SUB",
      highlight: tag === "MARK" ? (style.highlight ?? "FFFF00") : style.highlight,
      color: tag === "A" ? (style.color ?? "0563C1") : style.color,
      mono: style.mono || tag === "CODE" || tag === "PRE" || tag === "KBD",
    });
    const out: Run[] = [];
    for (const c of Array.from(el.childNodes)) out.push(...(await runs(c, next)));
    return out;
  }

  const children: Child[] = [];

  async function para(el: HTMLElement, opts: Partial<ConstructorParameters<typeof d.Paragraph>[0] & object> = {}) {
    const r = await runs(el);
    if (r.length === 0) return;
    children.push(new d.Paragraph({ children: r, alignment: alignOf(el), spacing: spacingOf(el), ...(opts as object) }));
  }

  async function block(node: Node, depth = 0): Promise<void> {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = (node.textContent ?? "").trim();
      if (t) children.push(new d.Paragraph({ children: [new d.TextRun(t)] }));
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    const tag = el.tagName;
    if (HEADINGS[tag]) return para(el, { heading: HEADINGS[tag] });
    if (tag === "HR") {
      if (el.hasAttribute("data-page-break")) children.push(new d.Paragraph({ children: [new d.PageBreak()] }));
      else children.push(new d.Paragraph({ border: { bottom: { style: d.BorderStyle.SINGLE, size: 6, color: "999999", space: 1 } } }));
      return;
    }
    if (tag === "UL" || tag === "OL") {
      let n = 0;
      for (const li of Array.from(el.children)) {
        if (li.tagName !== "LI") continue;
        n++;
        const inline = document.createElement("div");
        li.childNodes.forEach((c) => {
          if (!(c.nodeType === Node.ELEMENT_NODE && /^(UL|OL)$/.test((c as HTMLElement).tagName))) inline.appendChild(c.cloneNode(true));
        });
        const r = await runs(inline);
        children.push(
          new d.Paragraph(tag === "UL" ? { children: r, bullet: { level: Math.min(depth, 8) } } : { children: [new d.TextRun(`${n}. `), ...r], indent: { left: 360 + depth * 360 } }),
        );
        for (const nested of Array.from(li.children)) if (/^(UL|OL)$/.test(nested.tagName)) await block(nested, depth + 1);
      }
      return;
    }
    if (tag === "TABLE") {
      const trs = Array.from((el as HTMLTableElement).rows);
      if (trs.length === 0) return;
      const rows = [];
      for (const tr of trs) {
        const cells = [];
        for (const td of Array.from(tr.cells)) {
          const r = await runs(td);
          const span = Math.max(1, (td as HTMLTableCellElement).colSpan || 1);
          const bg = hex(td.style.backgroundColor || "") ?? (td.tagName === "TH" ? "F0F0F4" : undefined);
          cells.push(new d.TableCell({ columnSpan: span > 1 ? span : undefined, shading: bg ? { type: d.ShadingType.CLEAR, fill: bg, color: "auto" } : undefined, children: [new d.Paragraph({ children: r, alignment: alignOf(td) })] }));
        }
        if (cells.length) rows.push(new d.TableRow({ children: cells }));
      }
      if (rows.length) children.push(new d.Table({ rows, width: { size: 100, type: d.WidthType.PERCENTAGE } }), new d.Paragraph({}));
      return;
    }
    if (tag === "PRE") {
      for (const line of (el.textContent ?? "").split("\n")) children.push(new d.Paragraph({ children: [new d.TextRun({ text: line, font: "Courier New" })] }));
      return;
    }
    if (tag === "BLOCKQUOTE") return para(el, { indent: { left: 720 } });
    if (tag === "P" || tag === "FIGCAPTION" || tag === "SUMMARY" || tag === "DT" || tag === "DD") return para(el);
    // Containers (div, section, body…) — recurse when they hold blocks, otherwise treat as a paragraph.
    const hasBlocks = Array.from(el.children).some((c) => BLOCK.has(c.tagName) || /^(TABLE|FIGURE|DL)$/.test(c.tagName));
    if (hasBlocks || el.tagName === "BODY") {
      for (const c of Array.from(el.childNodes)) await block(c, depth);
    } else await para(el);
  }

  for (const c of Array.from(root.childNodes)) await block(c);
  if (children.length === 0) children.push(new d.Paragraph({}));
  const m = Math.round((page.marginIn ?? 1) * 1440);
  const sz = page.size === "Letter" ? { width: 12240, height: 15840 } : { width: 11906, height: 16838 };
  const hdr = page.header?.trim();
  const ftr = page.footer?.trim();
  const footerKids: InstanceType<typeof d.Paragraph>[] = [];
  if (ftr) footerKids.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [new d.TextRun({ text: ftr, size: 18, color: "666666" })] }));
  if (page.pageNumbers) footerKids.push(new d.Paragraph({ alignment: d.AlignmentType.CENTER, children: [new d.TextRun({ children: [d.PageNumber.CURRENT], size: 18, color: "666666" })] }));
  const doc = new d.Document({
    creator: "SmartFileTools",
    sections: [
      {
        properties: { page: { size: { ...sz, orientation: page.landscape ? d.PageOrientation.LANDSCAPE : d.PageOrientation.PORTRAIT }, margin: { top: m, bottom: m, left: m, right: m } } },
        headers: hdr ? { default: new d.Header({ children: [new d.Paragraph({ children: [new d.TextRun({ text: hdr, size: 18, color: "666666" })] })] }) } : undefined,
        footers: footerKids.length ? { default: new d.Footer({ children: footerKids }) } : undefined,
        children,
      },
    ],
  });
  return d.Packer.toBlob(doc);
}

/* ── Page images (HTML → PNG/JPG/PDF) ──────────────────────────────── */

const PAGE_W = 794; // A4 @ 96dpi
const PAGE_H = 1123;

/** Rasterise sanitised HTML into A4-proportioned canvases. */
export async function htmlToPageCanvases(html: string, onProgress?: (p: number) => void): Promise<HTMLCanvasElement[]> {
  const { default: html2canvas } = await import("html2canvas-pro");
  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = `position:fixed;left:-10000px;top:0;width:${PAGE_W}px;padding:56px;box-sizing:border-box;background:#fff;color:#111;font:15px/1.6 system-ui,-apple-system,'Segoe UI',Roboto,Arial,sans-serif;`;
  host.innerHTML = `<style>
    .st h1{font-size:2em;margin:.6em 0 .4em}.st h2{font-size:1.5em;margin:.6em 0 .4em}.st h3{font-size:1.2em;margin:.6em 0 .3em}
    .st p{margin:0 0 .7em}.st table{border-collapse:collapse;margin:.5em 0}.st td,.st th{border:1px solid #bbb;padding:4px 8px;font-size:13px}
    .st th{background:#f0f0f4}.st img{max-width:100%;height:auto}.st pre{white-space:pre-wrap;background:#f5f5f8;padding:8px}.st ul,.st ol{margin:0 0 .7em 1.4em}
    .st ul{list-style:disc}.st ol{list-style:decimal}.st blockquote{border-left:3px solid #ccc;margin:0 0 .7em;padding-left:12px;color:#444}
  </style><div class="st">${html}</div>`;
  document.body.appendChild(host);
  try {
    // Make sure inline images are ready before drawing.
    await Promise.all(Array.from(host.querySelectorAll("img")).map((im) => (im.complete ? Promise.resolve() : new Promise((r) => { im.onload = im.onerror = () => r(null); }))));
    const full = await html2canvas(host, { scale: 2, backgroundColor: "#ffffff", useCORS: true, logging: false });
    const pageH = PAGE_H * 2;
    const pages = Math.max(1, Math.ceil(full.height / pageH));
    const out: HTMLCanvasElement[] = [];
    for (let i = 0; i < pages; i++) {
      const c = document.createElement("canvas");
      c.width = full.width;
      c.height = pageH;
      const ctx = c.getContext("2d")!;
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(full, 0, i * pageH, full.width, Math.min(pageH, full.height - i * pageH), 0, 0, full.width, Math.min(pageH, full.height - i * pageH));
      out.push(c);
      onProgress?.((i + 1) / pages);
    }
    return out;
  } finally {
    host.remove();
  }
}
