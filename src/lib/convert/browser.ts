/**
 * Browser conversion runner. Every source is decoded into one of four hubs, then emitted in the target format:
 *   doc    sanitised HTML   (docx, md, html, txt, rtf, pptx text)
 *   table  string[][]       (csv, tsv, json, xlsx)
 *   image  raster/SVG blob  (jpg, png, webp, gif, bmp, avif, svg)
 *   pdf    raw bytes
 * Supported pairs are listed in registry.ts.
 */
import { getPageCount, imagesToPdf, mergePdfs, type PageSize } from "../pdf/operations";
import { jpegOrientation, withExtension } from "../core/files";
import { findConversion, FORMAT_INFO, type Format } from "./registry";
import { csvToJson, parseCsv, rtfToText } from "./text-formats";

export interface ConvertedFile {
  name: string;
  blob: Blob;
}

type Progress = (done: number, total: number) => void;

const MIME: Record<Format, string> = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  txt: "text/plain;charset=utf-8",
  rtf: "application/rtf",
  md: "text/markdown;charset=utf-8",
  html: "text/html;charset=utf-8",
  csv: "text/csv;charset=utf-8",
  tsv: "text/tab-separated-values;charset=utf-8",
  json: "application/json",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  bmp: "image/bmp",
  avif: "image/avif",
  svg: "image/svg+xml",
};

type RasterTarget = "jpg" | "png" | "webp" | "bmp";

/* ── Images ────────────────────────────────────────────────────────── */

interface Decoded {
  source: CanvasImageSource;
  width: number;
  height: number;
  close: () => void;
}

async function decodeImage(file: Blob, isSvg: boolean): Promise<Decoded> {
  if (isSvg) {
    const url = URL.createObjectURL(new Blob([file], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error("This SVG couldn't be rendered."));
        img.src = url;
      });
      return { source: img, width: img.naturalWidth || 1024, height: img.naturalHeight || 1024, close: () => URL.revokeObjectURL(url) };
    } catch (e) {
      URL.revokeObjectURL(url);
      throw e;
    }
  }
  try {
    const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
    return { source: bmp, width: bmp.width, height: bmp.height, close: () => bmp.close() };
  } catch {
    throw new Error("This image couldn't be decoded by your browser.");
  }
}

function encodeBmp(canvas: HTMLCanvasElement): Blob {
  const { width, height } = canvas;
  const data = canvas.getContext("2d")!.getImageData(0, 0, width, height).data;
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const out = new Uint8Array(54 + rowSize * height);
  const v = new DataView(out.buffer);
  out[0] = 0x42;
  out[1] = 0x4d;
  v.setUint32(2, out.length, true);
  v.setUint32(10, 54, true);
  v.setUint32(14, 40, true);
  v.setInt32(18, width, true);
  v.setInt32(22, height, true);
  v.setUint16(26, 1, true);
  v.setUint16(28, 24, true);
  v.setUint32(34, rowSize * height, true);
  v.setUint32(38, 2835, true);
  v.setUint32(42, 2835, true);
  for (let y = 0; y < height; y++) {
    const row = 54 + (height - 1 - y) * rowSize;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      out[row + x * 3] = data[i + 2]!;
      out[row + x * 3 + 1] = data[i + 1]!;
      out[row + x * 3 + 2] = data[i]!;
    }
  }
  return new Blob([out], { type: MIME.bmp });
}

export async function canvasTo(canvas: HTMLCanvasElement, to: RasterTarget, quality = 0.9): Promise<Blob> {
  if (to === "bmp") return encodeBmp(canvas);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, MIME[to], quality));
  if (!blob || blob.type !== MIME[to]) throw new Error(`Your browser can't encode ${to.toUpperCase()} images.`);
  return blob;
}

function flatCanvas(w: number, h: number, opaque: boolean): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  if (opaque) {
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#ffffff"; // formats without alpha
    ctx.fillRect(0, 0, w, h);
  }
  return canvas;
}

export async function convertImage(file: Blob, to: RasterTarget, quality = 0.9, isSvg = false): Promise<Blob> {
  const img = await decodeImage(file, isSvg);
  try {
    const canvas = flatCanvas(img.width, img.height, to === "jpg" || to === "bmp");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available in this browser.");
    ctx.drawImage(img.source, 0, 0, img.width, img.height);
    return await canvasTo(canvas, to, quality);
  } finally {
    img.close();
  }
}

/** Prepare any supported image for pdf-lib (JPEG/PNG only), the right way up. */
export async function toEmbeddableImage(file: File): Promise<{ bytes: Uint8Array; type: "jpg" | "png" }> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Decided by content: a ".jpg" is sometimes really a PNG.
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
  if (isPng) return { bytes, type: "png" };
  if (isJpg && jpegOrientation(bytes) === 1) return { bytes, type: "jpg" };
  // pdf-lib ignores the "this photo is rotated" tag that phones write, so redraw those upright.
  const type = isJpg ? "jpg" : "png";
  const out = await convertImage(file, type, 0.92, file.type === "image/svg+xml" || /\.svg$/i.test(file.name));
  return { bytes: new Uint8Array(await out.arrayBuffer()), type };
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error("Could not read the image."));
    r.readAsDataURL(blob);
  });

async function canvasPagesToPdf(canvases: HTMLCanvasElement[]): Promise<Blob> {
  const images = [];
  for (const c of canvases) images.push({ bytes: new Uint8Array(await (await canvasTo(c, "jpg", 0.9)).arrayBuffer()), type: "jpg" as const });
  const bytes = await imagesToPdf(images, { pageSize: "fit", margin: 0 });
  return new Blob([bytes as BlobPart], { type: MIME.pdf });
}

/* ── PPTX writing ──────────────────────────────────────────────────── */

export async function pptxFromSlides(slides: { title?: string; lines?: string[]; image?: string; ratio?: number }[]): Promise<Blob> {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE"; // 13.33 x 7.5 in
  pptx.author = "SmartFileTools";
  for (const s of slides) {
    const slide = pptx.addSlide();
    if (s.image) {
      const maxW = 13.33;
      const maxH = 7.5;
      const ratio = s.ratio ?? 1;
      let w = maxH * ratio;
      let h = maxH;
      if (w > maxW) {
        w = maxW;
        h = maxW / ratio;
      }
      slide.addImage({ data: s.image, x: (maxW - w) / 2, y: (maxH - h) / 2, w, h });
      continue;
    }
    if (s.title) slide.addText(s.title, { x: 0.6, y: 0.4, w: 12.1, h: 1, fontSize: 32, bold: true, color: "1a1c2c", fit: "shrink" });
    if (s.lines?.length) {
      slide.addText(
        s.lines.map((t) => ({ text: t, options: { bullet: true, breakLine: true } })),
        { x: 0.7, y: s.title ? 1.5 : 0.6, w: 11.9, h: s.title ? 5.5 : 6.4, fontSize: 20, color: "333344", valign: "top", fit: "shrink" },
      );
    }
  }
  return (await pptx.write({ outputType: "blob" })) as Blob;
}

/** Chunk plain lines into slides of at most `per` bullets. */
function linesToSlides(title: string | undefined, lines: string[], per = 9) {
  const out: { title?: string; lines: string[] }[] = [];
  for (let i = 0; i < lines.length || i === 0; i += per) out.push({ title: i === 0 ? title : title ? `${title} (cont.)` : undefined, lines: lines.slice(i, i + per) });
  return out;
}

/* ── Hubs ──────────────────────────────────────────────────────────── */

type Hub =
  | { hub: "doc"; html: string; title: string; deck?: import("../workspace/deck").Deck }
  | { hub: "table"; rows: string[][]; asJsonText?: string; sheets?: import("./sheets-read").SheetRows[] }
  | { hub: "image"; file: File; svg: boolean }
  | { hub: "pdf"; bytes: Uint8Array };

function jsonToRows(text: string): string[][] | null {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("This file isn't valid JSON.");
  }
  if (!Array.isArray(data) || data.length === 0) return null;
  const cell = (v: unknown) => (v === null || v === undefined ? "" : typeof v === "object" ? JSON.stringify(v) : String(v));
  if (data.every((r) => Array.isArray(r))) return (data as unknown[][]).map((r) => r.map(cell));
  if (data.every((r) => typeof r === "object" && r !== null && !Array.isArray(r))) {
    const keys = [...new Set((data as Record<string, unknown>[]).flatMap((r) => Object.keys(r)))];
    return [keys, ...(data as Record<string, unknown>[]).map((r) => keys.map((k) => cell(r[k])))];
  }
  return null;
}

async function load(file: File, from: Format): Promise<Hub> {
  const { sanitizeHtml, sanitizeRichHtml, textToHtml } = await import("./html-tools");
  const title = file.name.replace(/\.[^.]+$/, "");
  switch (from) {
    case "docx": {
      const { docxToHtml } = await import("./docx-read");
      return { hub: "doc", html: await sanitizeRichHtml((await docxToHtml(await file.arrayBuffer())).html), title };
    }
    case "md": {
      const { markdownToHtml } = await import("./html-tools");
      return { hub: "doc", html: await markdownToHtml(await file.text()), title };
    }
    case "html":
      return { hub: "doc", html: await sanitizeRichHtml(await file.text()), title };
    case "txt":
      return { hub: "doc", html: textToHtml(await file.text()), title };
    case "rtf":
      return { hub: "doc", html: textToHtml(rtfToText(await file.text())), title };
    case "pptx": {
      const { pptxToDeck } = await import("../workspace/deck");
      const { deckToHtml } = await import("../workspace/deck-render");
      const deck = await pptxToDeck(await file.arrayBuffer());
      return { hub: "doc", html: await sanitizeHtml(deckToHtml(deck)), title, deck };
    }
    case "csv":
    case "tsv":
      return { hub: "table", rows: parseCsv(await file.text(), from === "tsv" ? "\t" : undefined) };
    case "json": {
      const text = await file.text();
      const rows = jsonToRows(text);
      if (rows) return { hub: "table", rows };
      let pretty = text;
      try {
        pretty = JSON.stringify(JSON.parse(text), null, 2);
      } catch {
        /* handled by jsonToRows */
      }
      return { hub: "table", rows: [], asJsonText: pretty };
    }
    case "xlsx": {
      const { readWorkbook } = await import("./sheets-read");
      const sheets = await readWorkbook(await file.arrayBuffer());
      const used = sheets.filter((sh) => sh.rows.length);
      return { hub: "table", rows: (used[0] ?? sheets[0]!).rows, sheets: used };
    }
    case "pdf":
      return { hub: "pdf", bytes: new Uint8Array(await file.arrayBuffer()) };
    default:
      return { hub: "image", file, svg: from === "svg" };
  }
}

async function pdfTextLines(bytes: Uint8Array): Promise<string[][]> {
  const { extractPdfText } = await import("../pdf/render");
  const { pages, likelyScanned } = await extractPdfText(bytes);
  if (likelyScanned) throw new Error("This PDF has no selectable text (it looks scanned). Use Image to Text OCR instead.");
  return pages.map((p) => p.split("\n"));
}

/**
 * Join several files into one PDF, in the order given. Pictures get a page each; other files are
 * converted first and PDFs are added as they are. Files that can't be read are listed in `failed`.
 */
export async function combineToPdf(
  items: { file: File; from: Format }[],
  opts: { pageSize?: PageSize; onProgress?: (done: number, name: string) => void } = {},
): Promise<{ file: ConvertedFile; failed: string[] }> {
  const parts: Uint8Array[] = [];
  const failed: string[] = [];
  const isImage = (f: Format) => FORMAT_INFO[f].group === "image";
  for (const [i, { file, from }] of items.entries()) {
    opts.onProgress?.(i, file.name);
    try {
      if (isImage(from)) parts.push(await imagesToPdf([await toEmbeddableImage(file)], { pageSize: opts.pageSize }));
      else if (from === "pdf") {
        const bytes = new Uint8Array(await file.arrayBuffer());
        await getPageCount(bytes); // rejects broken and password-protected files
        parts.push(bytes);
      } else {
        const [out] = await convertFile(file, from, "pdf");
        parts.push(new Uint8Array(await out!.blob.arrayBuffer()));
      }
    } catch {
      failed.push(file.name);
    }
  }
  if (parts.length === 0) throw new Error("Something went wrong.");
  const bytes = parts.length === 1 ? parts[0]! : await mergePdfs(parts);
  const name = items.every((x) => isImage(x.from)) ? "images.pdf" : "combined.pdf";
  return { file: { name, blob: new Blob([bytes as BlobPart], { type: MIME.pdf }) }, failed };
}

export async function convertFile(file: File, from: Format, to: Format, onProgress?: Progress): Promise<ConvertedFile[]> {
  const conv = findConversion(from, to);
  if (!conv || conv.status !== "available") throw new Error(`Converting ${from.toUpperCase()} to ${to.toUpperCase()} isn't available.`);
  const stem = file.name.replace(/\.[^.]+$/, "");
  const one = (ext: Format, blob: Blob | string): ConvertedFile[] => [
    { name: withExtension(`${stem}.x`, ext), blob: typeof blob === "string" ? new Blob([blob], { type: MIME[ext] }) : blob },
  ];
  const H = await import("./html-tools");
  const src = await load(file, from);

  /* image → … */
  if (src.hub === "image") {
    if (to === "jpg" || to === "png" || to === "webp" || to === "bmp") return one(to, await convertImage(file, to, 0.9, src.svg));
    if (to === "pdf") {
      const bytes = await imagesToPdf([await toEmbeddableImage(file)]);
      return one("pdf", new Blob([bytes as BlobPart], { type: MIME.pdf }));
    }
    const png = await convertImage(file, "png", 0.9, src.svg);
    const dataUrl = await toDataUrl(png);
    const bmp = await createImageBitmap(png);
    const { width, height } = bmp;
    bmp.close();
    if (to === "svg") return one("svg", `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><image width="${width}" height="${height}" xlink:href="${dataUrl}" href="${dataUrl}"/></svg>\n`);
    if (to === "html") return one("html", H.htmlPage(`<p><img src="${dataUrl}" alt="${stem.replace(/"/g, "")}" width="${width}"></p>`, stem));
    if (to === "docx") return one("docx", await H.htmlToDocx(`<p><img src="${dataUrl}"></p>`));
    if (to === "pptx") return one("pptx", await pptxFromSlides([{ image: dataUrl, ratio: width / height }]));
  }

  /* pdf → … */
  if (src.hub === "pdf") {
    if (to === "png" || to === "jpg" || to === "webp" || to === "bmp") {
      const { renderPdfPages } = await import("../pdf/render");
      const fmt = to === "jpg" ? "image/jpeg" : "image/png";
      const pages = await renderPdfPages(src.bytes, { format: fmt, onProgress });
      const out: ConvertedFile[] = [];
      for (const p of pages) {
        // webp/bmp are re-encoded from the rendered page.
        const blob = to === "png" || to === "jpg" ? p.blob : await convertImage(p.blob, to);
        out.push({ name: withExtension(`${stem}-page-${p.index + 1}.x`, to), blob });
      }
      return out;
    }
    if (to === "pptx") {
      const { renderPdfPages } = await import("../pdf/render");
      const pages = await renderPdfPages(src.bytes, { format: "image/jpeg", scale: 1.6, onProgress });
      const slides = [];
      for (const p of pages) slides.push({ image: await toDataUrl(p.blob), ratio: p.width / p.height });
      return one("pptx", await pptxFromSlides(slides));
    }
    if (to === "html") {
      const { extractPdfSemanticHtml } = await import("../pdf/render");
      const body = await extractPdfSemanticHtml(src.bytes, onProgress);
      return one("html", H.htmlPage(body, stem));
    }
    const pages = await pdfTextLines(src.bytes);
    const semantic = to === "md" || to === "docx" ? (await import("../pdf/render")).extractPdfSemanticHtml(src.bytes) : null;
    const html = semantic ? await semantic : pages.map((lines) => H.linesToHtml(lines)).join('\n<hr data-page-break="1">\n');
    if (to === "txt") return one("txt", pages.map((p) => p.join("\n")).join("\n\n"));
    if (to === "md") return one("md", await H.htmlToMarkdown(html));
    if (to === "rtf") return one("rtf", H.textToRtf(pages.map((p) => p.join("\n")).join("\n\n")));
    if (to === "docx") return one("docx", await H.htmlToDocx(html));
  }

  /* table → … */
  if (src.hub === "table") {
    const { rows } = src;
    const needRows = () => {
      if (rows.length === 0) throw new Error(`This JSON isn't a table (an array of objects), so it can't become ${to.toUpperCase()}.`);
    };
    const many = (src.sheets?.length ?? 0) > 1 ? src.sheets! : null;
    const asCsv = (data: string[][], sep: string) => {
      const q = (v: string) => (new RegExp(`["\\r\\n${sep}]`).test(v) ? `"${v.replace(/"/g, '""')}"` : v);
      return data.map((r) => r.map(q).join(sep)).join("\r\n");
    };
    const asJson = (data: string[][]) => csvToJson(data.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(",")).join("\n"));
    if (to === "csv" || to === "tsv" || to === "json") {
      needRows();
      const emit = (data: string[][]) => (to === "json" ? asJson(data) : "\ufeff" + asCsv(data, to === "csv" ? "," : "\t"));
      // A workbook with several sheets becomes one file per sheet.
      if (many) return many.flatMap((sh) => one(to, emit(sh.rows)).map((f) => ({ ...f, name: withExtension(`${stem}-${sh.name.replace(/[\\/:*?"<>|]/g, "_")}.x`, to) })));
      return one(to, emit(rows));
    }
    if (to === "xlsx") {
      needRows();
      return one("xlsx", await (await import("./office-lite")).writeXlsx(rows));
    }
    if (rows.length === 0 && src.asJsonText) {
      const pre = `<pre>${src.asJsonText.replace(/&/g, "&amp;").replace(/</g, "&lt;")}</pre>`;
      if (to === "txt") return one("txt", src.asJsonText);
      if (to === "html") return one("html", H.htmlPage(pre, stem));
      if (to === "md") return one("md", "```json\n" + src.asJsonText + "\n```\n");
      return emitDoc({ hub: "doc", html: pre, title: stem }, to);
    }
    const parts = many ?? [{ name: "", rows }];
    const head = (n: string) => n.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    const tables = parts.map((sh) => (sh.name ? `<h2>${head(sh.name)}</h2>\n` : "") + H.tableToHtml(sh.rows)).join("\n");
    if (to === "md") return one("md", parts.map((sh) => (sh.name ? `## ${sh.name}\n\n` : "") + H.tableToMarkdown(sh.rows)).join("\n\n"));
    if (to === "txt") return one("txt", parts.map((sh) => (sh.name ? `${sh.name}\n` : "") + sh.rows.map((r) => r.join("\t")).join("\n") + "\n").join("\n"));
    if (to === "html") return one("html", H.htmlPage(tables, stem));
    const wide = parts.some((sh) => (sh.rows[0]?.length ?? 0) > 6);
    return emitDoc({ hub: "doc", html: tables, title: stem }, to, wide);
  }

  /* doc → … */
  if (src.hub === "doc") return emitDoc(src, to);
  throw new Error("Conversion not implemented.");

  async function emitDoc(doc: Extract<Hub, { hub: "doc" }>, target: Format, landscape = false): Promise<ConvertedFile[]> {
    if (target === "html") return one("html", H.htmlPage(doc.html, doc.title));
    if (target === "txt") return one("txt", H.htmlToText(doc.html));
    if (target === "md") return one("md", await H.htmlToMarkdown(doc.html));
    if (target === "rtf") return one("rtf", H.textToRtf(H.htmlToText(doc.html)));
    if (target === "docx") return one("docx", await H.htmlToDocx(doc.html));
    if (target === "pptx") {
      const text = H.htmlToText(doc.html).split("\n").filter((l) => l.trim());
      const slides = linesToSlides(doc.title, text.map((l) => l.trim()));
      return one("pptx", await pptxFromSlides(slides));
    }
    if (target === "pdf" || target === "png" || target === "jpg") {
      if (target === "pdf" && !doc.deck) {
        const { htmlToTextPdf } = await import("./html-pdf");
        const pdf = await htmlToTextPdf(doc.html, { landscape });
        if (pdf) return one("pdf", pdf);
      }
      // Slides are drawn as they look; other documents fall back to picture pages for scripts the PDF fonts lack.
      const canvases = doc.deck
        ? await (await import("../workspace/deck-render")).renderDeck(doc.deck, onProgress)
        : await H.htmlToPageCanvases(doc.html, (p) => onProgress?.(p, 1));
      if (target === "pdf") return one("pdf", await canvasPagesToPdf(canvases));
      const out: ConvertedFile[] = [];
      for (const [i, c] of canvases.entries()) out.push({ name: withExtension(`${stem}${canvases.length > 1 ? `-page-${i + 1}` : ""}.x`, target), blob: await canvasTo(c, target) });
      return out;
    }
    throw new Error("Conversion not implemented.");
  }
}
