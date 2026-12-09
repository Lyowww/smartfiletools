/**
 * Pure PDF operations on byte arrays using pdf-lib. No DOM access, so they run in the browser,
 * in a Web Worker, or in Node tests alike.
 */
import type { PDFDocument } from "pdf-lib";

/** pdf-lib is large, so it is fetched when an operation first runs, not when the page loads. */
const pdfLib = () => import("pdf-lib");

export class PdfError extends Error {
  constructor(
    public readonly code: "encrypted" | "invalid" | "unsupported_text" | "bad_input",
    message: string,
  ) {
    super(message);
    this.name = "PdfError";
  }
}

export async function loadPdf(bytes: Uint8Array | ArrayBuffer): Promise<PDFDocument> {
  const { PDFDocument } = await pdfLib();
  try {
    return await PDFDocument.load(bytes, { updateMetadata: false });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    if (/encrypt/i.test(msg)) {
      throw new PdfError("encrypted", "This PDF is password-protected. Remove the password first, then try again.");
    }
    throw new PdfError("invalid", "This file couldn't be read as a PDF. It may be damaged.");
  }
}

const SAVE_OPTS = { useObjectStreams: true } as const;

export async function getPageCount(bytes: Uint8Array): Promise<number> {
  return (await loadPdf(bytes)).getPageCount();
}

export async function mergePdfs(files: Uint8Array[]): Promise<Uint8Array> {
  const { PDFDocument } = await pdfLib();
  if (files.length < 2) throw new PdfError("bad_input", "Add at least two PDFs to merge.");
  const out = await PDFDocument.create();
  for (const bytes of files) {
    const src = await loadPdf(bytes);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return out.save(SAVE_OPTS);
}

/** Build a new PDF from the given zero-based page indices (order preserved, duplicates allowed). */
export async function selectPages(bytes: Uint8Array, indices: number[]): Promise<Uint8Array> {
  const { PDFDocument } = await pdfLib();
  const src = await loadPdf(bytes);
  const count = src.getPageCount();
  if (indices.length === 0) throw new PdfError("bad_input", "Select at least one page.");
  if (indices.some((i) => !Number.isInteger(i) || i < 0 || i >= count)) {
    throw new PdfError("bad_input", "Some selected pages don't exist in this document.");
  }
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, indices);
  pages.forEach((p) => out.addPage(p));
  return out.save(SAVE_OPTS);
}

/** Extract pages = select pages in ascending order. */
export const extractPages = (bytes: Uint8Array, indices: number[]) =>
  selectPages(bytes, [...new Set(indices)].sort((a, b) => a - b));

/** Reorder: `order` must be a permutation of all page indices. */
export async function reorderPages(bytes: Uint8Array, order: number[]): Promise<Uint8Array> {
  const count = await getPageCount(bytes);
  const sorted = [...order].sort((a, b) => a - b);
  if (sorted.length !== count || sorted.some((v, i) => v !== i)) {
    throw new PdfError("bad_input", "The new order must include every page exactly once.");
  }
  return selectPages(bytes, order);
}

export async function splitPdf(bytes: Uint8Array, groups: number[][]): Promise<Uint8Array[]> {
  if (groups.length === 0) throw new PdfError("bad_input", "Nothing to split.");
  const results: Uint8Array[] = [];
  for (const g of groups) results.push(await selectPages(bytes, g));
  return results;
}

/** Rotate pages by a multiple of 90°. `indices` omitted = all pages. Rotation is added to the existing one. */
export async function rotatePages(bytes: Uint8Array, angle: 90 | 180 | 270, indices?: number[]): Promise<Uint8Array> {
  const { degrees } = await pdfLib();
  const doc = await loadPdf(bytes);
  const targets = new Set(indices ?? doc.getPageIndices());
  doc.getPages().forEach((page, i) => {
    if (targets.has(i)) page.setRotation(degrees((page.getRotation().angle + angle) % 360));
  });
  return doc.save(SAVE_OPTS);
}

export interface WatermarkOptions {
  text: string;
  opacity?: number; // 0..1
  fontSize?: number;
  diagonal?: boolean;
  color?: { r: number; g: number; b: number }; // 0..1
}

export async function watermarkPdf(bytes: Uint8Array, opts: WatermarkOptions): Promise<Uint8Array> {
  const { degrees, rgb, StandardFonts } = await pdfLib();
  const text = opts.text.trim();
  if (!text) throw new PdfError("bad_input", "Enter watermark text.");
  if (text.length > 80) throw new PdfError("bad_input", "Keep the watermark under 80 characters.");
  const doc = await loadPdf(bytes);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  try {
    font.encodeText(text);
  } catch {
    throw new PdfError(
      "unsupported_text",
      "The built-in watermark font supports Latin characters only. Armenian/Cyrillic watermarks are not supported yet.",
    );
  }
  const size = opts.fontSize ?? 48;
  const opacity = Math.min(1, Math.max(0.05, opts.opacity ?? 0.2));
  const color = opts.color ?? { r: 0.4, g: 0.4, b: 0.45 };
  const diagonal = opts.diagonal ?? true;
  for (const page of doc.getPages()) {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(text, size);
    const angle = diagonal ? Math.atan2(height, width) : 0;
    const x = width / 2 - (Math.cos(angle) * textWidth) / 2 + (Math.sin(angle) * size) / 4;
    const y = height / 2 - (Math.sin(angle) * textWidth) / 2 - (Math.cos(angle) * size) / 4;
    page.drawText(text, {
      x,
      y,
      size,
      font,
      color: rgb(color.r, color.g, color.b),
      opacity,
      rotate: degrees((angle * 180) / Math.PI),
    });
  }
  return doc.save(SAVE_OPTS);
}

export interface CompressResult {
  bytes: Uint8Array;
  originalSize: number;
  newSize: number;
  /** false when re-saving did not make the file smaller; the original is returned in that case. */
  reduced: boolean;
}

/**
 * Lossless structural optimisation: re-serialise with object streams and optionally drop metadata.
 * It does NOT downsample images; the UI must describe it that way.
 */
export async function optimizePdf(bytes: Uint8Array, opts: { stripMetadata?: boolean } = {}): Promise<CompressResult> {
  const doc = await loadPdf(bytes);
  if (opts.stripMetadata) {
    doc.setTitle("");
    doc.setAuthor("");
    doc.setSubject("");
    doc.setKeywords([]);
    doc.setCreator("");
    doc.setProducer("");
  }
  const saved = await doc.save({ useObjectStreams: true, addDefaultPage: false });
  const reduced = saved.byteLength < bytes.byteLength;
  return { bytes: reduced ? saved : bytes, originalSize: bytes.byteLength, newSize: reduced ? saved.byteLength : bytes.byteLength, reduced };
}

export interface PdfMetadata {
  title: string;
  author: string;
  subject: string;
  keywords: string;
  creator: string;
  producer: string;
  pageCount: number;
  creationDate?: string;
  modificationDate?: string;
}

export async function readMetadata(bytes: Uint8Array): Promise<PdfMetadata> {
  const doc = await loadPdf(bytes);
  return {
    title: doc.getTitle() ?? "",
    author: doc.getAuthor() ?? "",
    subject: doc.getSubject() ?? "",
    keywords: doc.getKeywords() ?? "",
    creator: doc.getCreator() ?? "",
    producer: doc.getProducer() ?? "",
    pageCount: doc.getPageCount(),
    creationDate: doc.getCreationDate()?.toISOString(),
    modificationDate: doc.getModificationDate()?.toISOString(),
  };
}

export async function writeMetadata(
  bytes: Uint8Array,
  meta: Partial<Pick<PdfMetadata, "title" | "author" | "subject" | "keywords">>,
): Promise<Uint8Array> {
  const doc = await loadPdf(bytes);
  if (meta.title !== undefined) doc.setTitle(meta.title.slice(0, 500));
  if (meta.author !== undefined) doc.setAuthor(meta.author.slice(0, 200));
  if (meta.subject !== undefined) doc.setSubject(meta.subject.slice(0, 500));
  if (meta.keywords !== undefined) {
    doc.setKeywords(
      meta.keywords
        .split(/[,;]/)
        .map((k) => k.trim())
        .filter(Boolean)
        .slice(0, 50),
    );
  }
  doc.setModificationDate(new Date());
  return doc.save(SAVE_OPTS);
}

export type PageSize = "fit" | "a4" | "letter";
const PAGE_SIZES = { a4: [595.28, 841.89], letter: [612, 792] } as const;

export interface ImageInput {
  bytes: Uint8Array;
  /** Only JPEG and PNG can be embedded; convert WEBP to PNG in the browser first. */
  type: "jpg" | "png";
}

export async function imagesToPdf(images: ImageInput[], opts: { pageSize?: PageSize; margin?: number } = {}): Promise<Uint8Array> {
  const { PDFDocument } = await pdfLib();
  if (images.length === 0) throw new PdfError("bad_input", "Add at least one image.");
  const pageSize = opts.pageSize ?? "a4";
  const margin = Math.max(0, opts.margin ?? (pageSize === "fit" ? 0 : 24));
  const doc = await PDFDocument.create();
  for (const img of images) {
    let embedded;
    try {
      embedded = img.type === "jpg" ? await doc.embedJpg(img.bytes) : await doc.embedPng(img.bytes);
    } catch {
      throw new PdfError("invalid", "One of the images couldn't be read.");
    }
    const { width: iw, height: ih } = embedded;
    if (pageSize === "fit") {
      const page = doc.addPage([iw + margin * 2, ih + margin * 2]);
      page.drawImage(embedded, { x: margin, y: margin, width: iw, height: ih });
      continue;
    }
    let [pw, ph]: [number, number] = [...PAGE_SIZES[pageSize]];
    if (iw > ih) [pw, ph] = [ph, pw]; // landscape page for landscape images
    const scale = Math.min((pw - margin * 2) / iw, (ph - margin * 2) / ih, 1);
    const w = iw * scale;
    const h = ih * scale;
    const page = doc.addPage([pw, ph]);
    page.drawImage(embedded, { x: (pw - w) / 2, y: (ph - h) / 2, width: w, height: h });
  }
  doc.setCreator("SmartFileTools");
  return doc.save(SAVE_OPTS);
}
