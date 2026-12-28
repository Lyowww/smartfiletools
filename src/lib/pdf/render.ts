/**
 * Browser-only PDF.js adapter: render pages to images and extract the selectable text layer.
 * Loaded lazily so PDF.js never ships in the initial bundle or runs during SSR.
 */
type PdfJs = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfJs> | null = null;

async function getPdfJs(): Promise<PdfJs> {
  if (typeof window === "undefined")
    throw new Error("PDF rendering is only available in the browser.");
  pdfjsPromise ??= import("pdfjs-dist").then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL(
      // A file path, not a package name: pdfjs-dist is external on the server, and this is the browser worker.
      "../../../node_modules/pdfjs-dist/build/pdf.worker.min.mjs",
      import.meta.url,
    ).toString();
    return pdfjs;
  });
  return pdfjsPromise;
}

async function openDocument(bytes: Uint8Array) {
  const pdfjs = await getPdfJs();
  // PDF.js transfers the buffer to its worker; pass a copy so callers keep their bytes.
  const task = pdfjs.getDocument({ data: bytes.slice() });
  const doc = await task.promise;
  return { doc, close: () => task.destroy() };
}

export interface RenderedPage {
  index: number;
  blob: Blob;
  width: number;
  height: number;
}

export async function renderPdfPages(
  bytes: Uint8Array,
  opts: {
    scale?: number;
    format?: "image/png" | "image/jpeg";
    quality?: number;
    pages?: number[];
    onProgress?: (done: number, total: number) => void;
  } = {},
): Promise<RenderedPage[]> {
  const { doc, close } = await openDocument(bytes);
  const scale = opts.scale ?? 2;
  const indices =
    opts.pages ?? Array.from({ length: doc.numPages }, (_, i) => i);
  const out: RenderedPage[] = [];
  try {
    for (const [n, index] of indices.entries()) {
      const page = await doc.getPage(index + 1);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      if (opts.format === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const blob = await canvasToBlob(
        canvas,
        opts.format ?? "image/png",
        opts.quality ?? 0.92,
      );
      out.push({ index, blob, width: canvas.width, height: canvas.height });
      page.cleanup();
      opts.onProgress?.(n + 1, indices.length);
    }
  } finally {
    await close();
  }
  return out;
}

export interface PdfTextResult {
  pages: string[];
  /** True when (almost) no selectable text exists — the PDF is probably scanned and needs OCR. */
  likelyScanned: boolean;
}

export async function extractPdfText(
  bytes: Uint8Array,
): Promise<PdfTextResult> {
  const { doc, close } = await openDocument(bytes);
  const pages: string[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      let line = "";
      const lines: string[] = [];
      for (const item of content.items) {
        if (!("str" in item)) continue;
        line += item.str;
        if (item.hasEOL) {
          lines.push(line);
          line = "";
        }
      }
      if (line) lines.push(line);
      pages.push(lines.join("\n").trim());
      page.cleanup();
    }
  } finally {
    await close();
  }
  const chars = pages.reduce((n, p) => n + p.replace(/\s/g, "").length, 0);
  return { pages, likelyScanned: chars < 20 * Math.max(1, pages.length) };
}

export async function renderThumbnail(
  bytes: Uint8Array,
  pageIndex = 0,
  width = 240,
): Promise<string> {
  const { doc, close } = await openDocument(bytes);
  try {
    const page = await doc.getPage(pageIndex + 1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: width / base.width });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const ctx = canvas.getContext("2d");
    if (!ctx) return "";
    await page.render({ canvas, canvasContext: ctx, viewport }).promise;
    return canvas.toDataURL("image/png");
  } finally {
    await close();
  }
}

export function canvasToBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Could not encode image."))),
      type,
      quality,
    ),
  );
}

const escHtml = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/**
 * PDF → HTML that looks exactly like the PDF: every page is a picture of the page with the real text laid over it
 * (invisible but selectable, searchable and copyable), so nothing about the design is lost.
 */
export async function renderPdfAsHtmlPages(
  bytes: Uint8Array,
  onProgress?: (done: number, total: number) => void,
): Promise<string> {
  const { doc, close } = await openDocument(bytes);
  const out: string[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const viewport = page.getViewport({ scale: 1.8 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas is not available in this browser.");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvas, canvasContext: ctx, viewport }).promise;
      const img = canvas.toDataURL("image/jpeg", 0.86);

      const content = await page.getTextContent();
      const spans: string[] = [];
      for (const item of content.items) {
        if (!("str" in item) || !item.str.trim()) continue;
        const [a, b, c, d, e, f] = item.transform as number[];
        const [va, vb, vc, vd, ve, vf] = base.transform as number[];
        // Page space → viewport space (scale 1).
        const x = va! * e! + vc! * f! + ve!;
        const y = vb! * e! + vd! * f! + vf!;
        const size = Math.hypot(a!, b!) || Math.hypot(c!, d!) || 10;
        const left = (x / base.width) * 100;
        const top = ((y - size) / base.height) * 100;
        const fs = (size / base.width) * 100;
        const w = (item.width / base.width) * 100;
        spans.push(
          `<span style="left:${left.toFixed(3)}%;top:${top.toFixed(3)}%;font-size:${fs.toFixed(3)}cqw;width:${w.toFixed(3)}%">${escHtml(item.str)}</span>`,
        );
      }
      out.push(
        `<section class="page" style="aspect-ratio:${base.width.toFixed(1)}/${base.height.toFixed(1)}"><img src="${img}" alt="Page ${i}" loading="lazy">${spans.join("")}</section>`,
      );
      page.cleanup();
      onProgress?.(i, doc.numPages);
    }
  } finally {
    await close();
  }
  return out.join("\n");
}

export const PDF_HTML_STYLE =
  "body{margin:0;background:#e9eaf2;padding:24px 12px;font-family:system-ui,sans-serif}.page{position:relative;container-type:inline-size;max-width:900px;margin:0 auto 24px;background:#fff;box-shadow:0 6px 28px rgba(20,20,60,.18);overflow:hidden}.page img{position:absolute;inset:0;width:100%;height:100%;display:block}.page span{position:absolute;color:transparent;white-space:pre;line-height:1;cursor:text}.page span::selection{background:rgba(80,110,255,.35)}";

/* ── PDF → semantic HTML (headings, paragraphs, lists, tables) ───────── */

interface Cell {
  x: number;
  w: number;
  text: string;
}
interface Line {
  y: number;
  size: number;
  cells: Cell[];
}

const BULLET = /^\s*([•·▪◦●■\-–*]|\d{1,3}[.)])\s+/;

function groupLines(
  items: { str: string; x: number; y: number; size: number; w: number }[],
): Line[] {
  const sorted = [...items].sort((a, b) => b.y - a.y || a.x - b.x);
  const lines: Line[] = [];
  for (const it of sorted) {
    const last = lines[lines.length - 1];
    if (last && Math.abs(last.y - it.y) < Math.max(2, it.size * 0.45)) {
      last.size = Math.max(last.size, it.size);
      last.cells.push({ x: it.x, w: it.w, text: it.str });
    } else
      lines.push({
        y: it.y,
        size: it.size,
        cells: [{ x: it.x, w: it.w, text: it.str }],
      });
  }
  // Within a line: sort by x and merge neighbours separated by a normal space into one cell, wide gaps start a new cell.
  for (const l of lines) {
    l.cells.sort((a, b) => a.x - b.x);
    const merged: Cell[] = [];
    let prevEnd = -Infinity;
    for (const c of l.cells) {
      const gap = c.x - prevEnd;
      const last = merged[merged.length - 1];
      if (last && gap < l.size * 2.2)
        last.text +=
          (gap > l.size * 0.15 &&
          !last.text.endsWith(" ") &&
          !c.text.startsWith(" ")
            ? " "
            : "") + c.text;
      else merged.push({ x: c.x, w: c.w, text: c.text });
      prevEnd = c.x + c.w;
    }
    l.cells = merged
      .map((m) => ({
        x: m.x,
        w: m.w,
        text: m.text.replace(/\s+/g, " ").trim(),
      }))
      .filter((m) => m.text);
  }
  return lines.filter((l) => l.cells.length);
}

/**
 * Rebuilds real, editable HTML from a PDF's text layer: headings by font size, paragraphs by spacing,
 * bullet/numbered lists and tables from aligned columns. Pages without text become page pictures.
 */
export async function extractPdfSemanticHtml(
  bytes: Uint8Array,
  onProgress?: (done: number, total: number) => void,
): Promise<string> {
  const { doc, close } = await openDocument(bytes);
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const pagesLines: (Line[] | null)[] = [];
  const bodyVotes = new Map<number, number>();
  const images: (string | null)[] = [];
  try {
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const items: {
        str: string;
        x: number;
        y: number;
        size: number;
        w: number;
      }[] = [];
      for (const it of content.items) {
        if (!("str" in it) || !it.str.trim()) continue;
        const [a, b, , , e, f] = it.transform as number[];
        const size = Math.hypot(a!, b!) || 10;
        items.push({ str: it.str, x: e!, y: f!, size, w: it.width });
        const k = Math.round(size * 2) / 2;
        bodyVotes.set(k, (bodyVotes.get(k) ?? 0) + it.str.length);
      }
      if (items.reduce((n, x) => n + x.str.length, 0) < 25) {
        const vp = page.getViewport({ scale: 1.4 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.ceil(vp.width);
        canvas.height = Math.ceil(vp.height);
        const ctx = canvas.getContext("2d")!;
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvas, canvasContext: ctx, viewport: vp }).promise;
        pagesLines.push(null);
        images.push(canvas.toDataURL("image/jpeg", 0.85));
      } else {
        pagesLines.push(groupLines(items));
        images.push(null);
      }
      page.cleanup();
      onProgress?.(i, doc.numPages);
    }
  } finally {
    await close();
  }

  let body = 10;
  let best = -1;
  for (const [k, v] of bodyVotes) {
    if (v > best) {
      best = v;
      body = k;
    }
  }

  const out: string[] = [];
  pagesLines.forEach((lines, pi) => {
    if (pi > 0) out.push('<hr data-page-break="1">');
    if (!lines) {
      out.push(`<p><img src="${images[pi]}" alt="Page ${pi + 1}"></p>`);
      return;
    }
    let para: string[] = [];
    let list: { tag: "ul" | "ol"; items: string[] } | null = null;
    let table: string[][] = [];
    const flushPara = () => {
      if (para.length)
        out.push(
          `<p>${esc(para.join(" ").replace(/(\w)- (\w)/g, "$1$2"))}</p>`,
        );
      para = [];
    };
    const flushList = () => {
      if (list)
        out.push(
          `<${list.tag}>${list.items.map((x) => `<li>${esc(x)}</li>`).join("")}</${list.tag}>`,
        );
      list = null;
    };
    const flushTable = () => {
      if (table.length >= 2)
        out.push(
          `<table>${table.map((r, ri) => `<tr>${r.map((c) => `<${ri === 0 ? "th" : "td"}>${esc(c)}</${ri === 0 ? "th" : "td"}>`).join("")}</tr>`).join("")}</table>`,
        );
      else if (table.length === 1)
        out.push(`<p>${esc(table[0]!.join("  "))}</p>`);
      table = [];
    };
    const flushAll = () => {
      flushPara();
      flushList();
      flushTable();
    };
    let prev: Line | null = null;
    for (const l of lines) {
      const text = l.cells.map((c) => c.text).join(" ");
      const ratio = l.size / body;
      const gap = prev ? prev.y - l.y : 0;
      const cols = l.cells.length;
      if (
        cols >= 2 &&
        ratio < 1.12 &&
        (table.length === 0 || table[0]!.length === cols)
      ) {
        flushPara();
        flushList();
        table.push(l.cells.map((c) => c.text));
        prev = l;
        continue;
      }
      flushTable();
      if (ratio >= 1.12 && text.length < 160) {
        flushAll();
        const h = ratio >= 1.7 ? 1 : ratio >= 1.35 ? 2 : 3;
        out.push(`<h${h}>${esc(text)}</h${h}>`);
      } else if (BULLET.test(text)) {
        flushPara();
        const ordered = /^\s*\d/.test(text);
        const tag = ordered ? "ol" : "ul";
        if (list && list.tag !== tag) flushList();
        (list ??= { tag, items: [] }).items.push(text.replace(BULLET, ""));
      } else {
        if (list && gap < l.size * 1.9 && l.cells[0]!.x > 0)
          list.items[list.items.length - 1] += " " + text;
        else {
          flushList();
          if (para.length && gap > l.size * 1.7) flushPara();
          para.push(text);
        }
      }
      prev = l;
    }
    flushAll();
  });
  return out.join("\n");
}

/** A line of existing text, in fractions of the displayed page (top-left origin); size is in points. */
export interface TextLine {
  text: string;
  x: number;
  y: number;
  w: number;
  h: number;
  baseline: number;
  size: number;
}

export async function pdfTextLines(bytes: Uint8Array): Promise<TextLine[][]> {
  const { doc, close } = await openDocument(bytes);
  const pdfjs = await getPdfJs();
  const out: TextLine[][] = [];
  try {
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const view = page.getViewport({ scale: 1 });
      const runs: { text: string; x: number; y: number; w: number; size: number }[] = [];
      for (const item of (await page.getTextContent()).items) {
        if (!("str" in item) || !item.str) continue;
        const m = pdfjs.Util.transform(view.transform, item.transform);
        // Skip text that is not horizontal on screen.
        if (Math.abs(m[1]) > 0.01 || m[0] <= 0) continue;
        const run = { text: item.str, x: m[4], y: m[5], w: item.width, size: Math.hypot(m[2], m[3]) };
        const last = runs.at(-1);
        const gap = last ? run.x - (last.x + last.w) : 0;
        if (last && Math.abs(last.y - run.y) < run.size * 0.3 && gap > -run.size && gap < run.size * 1.5) {
          last.text += gap > run.size * 0.25 && !last.text.endsWith(" ") && !run.text.startsWith(" ") ? ` ${run.text}` : run.text;
          last.w = run.x + run.w - last.x;
        } else runs.push(run);
      }
      out.push(
        runs
          .filter((r) => r.text.trim() && r.w > 0)
          .map((r) => ({
            text: r.text,
            x: r.x / view.width,
            y: (r.y - r.size * 0.92) / view.height,
            w: r.w / view.width,
            h: (r.size * 1.2) / view.height,
            baseline: r.y / view.height,
            size: Math.round(r.size * 10) / 10,
          })),
      );
    }
  } finally {
    await close();
  }
  return out;
}
