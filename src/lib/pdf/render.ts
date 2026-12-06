/**
 * Browser-only PDF.js adapter: render pages to images and extract the selectable text layer.
 * Loaded lazily so PDF.js never ships in the initial bundle or runs during SSR.
 */
type PdfJs = typeof import("pdfjs-dist");

let pdfjsPromise: Promise<PdfJs> | null = null;

async function getPdfJs(): Promise<PdfJs> {
  if (typeof window === "undefined") throw new Error("PDF rendering is only available in the browser.");
  pdfjsPromise ??= import("pdfjs-dist").then((pdfjs) => {
    pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/build/pdf.worker.min.mjs", import.meta.url).toString();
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
  opts: { scale?: number; format?: "image/png" | "image/jpeg"; quality?: number; pages?: number[]; onProgress?: (done: number, total: number) => void } = {},
): Promise<RenderedPage[]> {
  const { doc, close } = await openDocument(bytes);
  const scale = opts.scale ?? 2;
  const indices = opts.pages ?? Array.from({ length: doc.numPages }, (_, i) => i);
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
      const blob = await canvasToBlob(canvas, opts.format ?? "image/png", opts.quality ?? 0.92);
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

export async function extractPdfText(bytes: Uint8Array): Promise<PdfTextResult> {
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

export async function renderThumbnail(bytes: Uint8Array, pageIndex = 0, width = 240): Promise<string> {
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

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode image."))), type, quality),
  );
}

const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * PDF → HTML that looks exactly like the PDF: every page is a picture of the page with the real text laid over it
 * (invisible but selectable, searchable and copyable), so nothing about the design is lost.
 */
export async function renderPdfAsHtmlPages(bytes: Uint8Array, onProgress?: (done: number, total: number) => void): Promise<string> {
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
        spans.push(`<span style="left:${left.toFixed(3)}%;top:${top.toFixed(3)}%;font-size:${fs.toFixed(3)}cqw;width:${w.toFixed(3)}%">${escHtml(item.str)}</span>`);
      }
      out.push(`<section class="page" style="aspect-ratio:${base.width.toFixed(1)}/${base.height.toFixed(1)}"><img src="${img}" alt="Page ${i}" loading="lazy">${spans.join("")}</section>`);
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
