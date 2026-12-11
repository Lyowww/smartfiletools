/** File actions of the Convert tab. Everything runs on the device, with the same PDF code as the website. */
import { jpegOrientation, sniffKind, uniqueNames, withExtension } from "@site/core/files";
import { imagesToPdf, mergePdfs, optimizePdf, getPageCount, PdfError, rotatePages, selectPages, splitPdf, type PageSize } from "@site/pdf/operations";
import { parsePageRanges } from "@site/pdf/page-ranges";
import { FriendlyError } from "./errors";

export const MAX_TOTAL_BYTES = 100 * 1024 * 1024;

export type Kind = "pdf" | "image";
export interface Input {
  file: File;
  kind: Kind;
}
export interface Output {
  name: string;
  blob: Blob;
}
export type Action = "imagesPdf" | "imageFormat" | "merge" | "split" | "extract" | "rotate" | "compress" | "word" | "text" | "pdfJpg" | "pdfPng";
export interface Options {
  format: "jpg" | "png" | "webp";
  pageSize: PageSize;
  angle: 90 | 180 | 270;
  pages: string;
}

/** Decided by the file's first bytes, not its name. */
export async function inspect(file: File): Promise<Input | null> {
  const kind = sniffKind(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
  return kind === "pdf" || kind === "image" ? { file, kind } : null;
}

/** Only the actions that make sense for the chosen files. */
export function actionsFor(inputs: Input[]): Action[] {
  const pdfs = inputs.filter((i) => i.kind === "pdf").length;
  if (!inputs.length) return [];
  if (pdfs === 0) return ["imagesPdf", "imageFormat"];
  if (pdfs < inputs.length || pdfs > 1) return ["merge"];
  return ["compress", "word", "text", "split", "extract", "rotate", "pdfJpg", "pdfPng"];
}

const bytesOf = async (file: Blob) => new Uint8Array(await file.arrayBuffer());
const pdfBlob = (bytes: Uint8Array) => new Blob([bytes as BlobPart], { type: "application/pdf" });
const stem = (name: string) => name.replace(/\.[^.]+$/, "");

async function convertImage(file: Blob, to: Options["format"]): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new FriendlyError("errBadFile");
  }
  const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
  const ctx = canvas.getContext("2d")!;
  if (to === "jpg") {
    ctx.fillStyle = "#fff"; // JPG has no transparency
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(bitmap, 0, 0);
  bitmap.close();
  return canvas.convertToBlob({ type: to === "jpg" ? "image/jpeg" : `image/${to}`, quality: 0.92 });
}

/** pdf-lib embeds only JPG and PNG, and ignores the "rotated" tag that phone photos carry. */
async function embeddable(file: File): Promise<{ bytes: Uint8Array; type: "jpg" | "png" }> {
  const bytes = await bytesOf(file);
  const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
  if (bytes[0] === 0x89 && bytes[1] === 0x50) return { bytes, type: "png" };
  if (isJpg && jpegOrientation(bytes) === 1) return { bytes, type: "jpg" };
  const type = isJpg ? "jpg" : "png";
  return { bytes: await bytesOf(await convertImage(file, type)), type };
}

async function pagesOf(bytes: Uint8Array, input: string): Promise<{ indices: number[]; count: number }> {
  const count = await getPageCount(bytes);
  const parsed = parsePageRanges(input, count);
  if (!parsed.ok) throw new FriendlyError("errPages", { n: count });
  return { indices: parsed.pages, count };
}

/** Password errors keep their own message; anything else means the file couldn't be read. */
function rethrowUnreadable(err: unknown): never {
  if (err instanceof PdfError) throw err;
  throw new FriendlyError("errBadFile");
}

async function execute(action: Action, inputs: Input[], opts: Options): Promise<{ files: Output[]; note?: string }> {
  const first = inputs[0]!.file;
  const name = stem(first.name);
  const one = (ext: string, blob: Blob, suffix = "") => ({ files: [{ name: withExtension(`${name}${suffix}.x`, ext), blob }] });

  if (action === "imagesPdf") {
    const images = [];
    for (const i of inputs) images.push(await embeddable(i.file));
    return one("pdf", pdfBlob(await imagesToPdf(images, { pageSize: opts.pageSize })));
  }
  if (action === "imageFormat") {
    const files = [];
    for (const i of inputs) files.push({ name: withExtension(i.file.name, opts.format), blob: await convertImage(i.file, opts.format) });
    return { files: uniqueNames(files) };
  }
  if (action === "merge") {
    const parts = [];
    for (const i of inputs) {
      parts.push(i.kind === "pdf" ? await bytesOf(i.file) : await imagesToPdf([await embeddable(i.file)], { pageSize: "a4" }));
    }
    return one("pdf", pdfBlob(await mergePdfs(parts)), "-merged");
  }

  const bytes = await bytesOf(first);
  // The PDF library opens some badly damaged files as empty documents instead of failing.
  if (!(await getPageCount(bytes).catch(rethrowUnreadable))) throw new FriendlyError("errBadFile");
  if (action === "extract" && !opts.pages.trim()) throw new FriendlyError("errNoPages");
  if (action === "compress") {
    const r = await optimizePdf(bytes);
    return { ...one("pdf", pdfBlob(r.bytes), "-compressed"), note: r.reduced ? undefined : "alreadySmall" };
  }
  if (action === "rotate") return one("pdf", pdfBlob(await rotatePages(bytes, opts.angle)), "-rotated");
  if (action === "extract") return one("pdf", pdfBlob(await selectPages(bytes, (await pagesOf(bytes, opts.pages)).indices)), "-pages");
  if (action === "split") {
    const count = await getPageCount(bytes);
    const groups = opts.pages.trim()
      ? await Promise.all(opts.pages.split(",").filter((p) => p.trim()).map(async (p) => (await pagesOf(bytes, p)).indices))
      : Array.from({ length: count }, (_, i) => [i]);
    const parts = await splitPdf(bytes, groups);
    return { files: parts.map((part, i) => ({ name: withExtension(`${name}-part-${i + 1}.x`, "pdf"), blob: pdfBlob(part) })) };
  }

  // The rest reads the page contents, which needs PDF.js (loaded only now).
  const render = await import("@site/pdf/render");
  if (action === "pdfJpg" || action === "pdfPng") {
    const ext = action === "pdfJpg" ? "jpg" : "png";
    const pages = await render.renderPdfPages(bytes, { format: ext === "jpg" ? "image/jpeg" : "image/png" });
    return { files: pages.map((p) => ({ name: withExtension(`${name}-page-${p.index + 1}.x`, ext), blob: p.blob })) };
  }
  const { pages, likelyScanned } = await render.extractPdfText(bytes);
  if (likelyScanned) throw new FriendlyError("errScanned");
  if (action === "text") return one("txt", new Blob([pages.join("\n\n")], { type: "text/plain;charset=utf-8" }));
  const { htmlToDocx } = await import("@site/convert/html-tools");
  return one("docx", await htmlToDocx(await render.extractPdfSemanticHtml(bytes)));
}

export async function runAction(action: Action, inputs: Input[], opts: Options) {
  try {
    return await execute(action, inputs, opts);
  } catch (err) {
    if (err instanceof FriendlyError) throw err;
    if (err instanceof PdfError) throw new FriendlyError(err.code === "encrypted" ? "errEncrypted" : "errBadFile");
    console.error(err);
    throw new FriendlyError("errGeneric");
  }
}
