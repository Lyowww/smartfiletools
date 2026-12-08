/** Browser only: the text of an uploaded CV (PDF, Word, text, or a photo/scan via OCR). The file stays on the device. */
import type { OcrLanguageCode } from "@/lib/ocr/languages";

export const CV_FILE_TYPES = ".pdf,.docx,.txt,.md,.rtf,.png,.jpg,.jpeg,.webp";
export const MAX_CV_BYTES = 15 * 1024 * 1024;
const OCR_PAGES = 4;

async function ocr(images: Blob[], locale: string, onProgress?: (p: number) => void): Promise<string> {
  const { TesseractOcrEngine } = await import("@/lib/ocr/tesseract");
  const engine = new TesseractOcrEngine();
  const langs = (locale === "hy" ? ["hye", "eng"] : locale === "ru" ? ["rus", "eng"] : ["eng", "rus"]) as OcrLanguageCode[];
  try {
    const out: string[] = [];
    for (const [i, image] of images.entries()) out.push((await engine.recognize(image, langs, (p) => onProgress?.((i + p) / images.length))).text);
    return out.join("\n");
  } finally {
    await engine.terminate();
  }
}

export async function readCvFile(file: File, locale: string, onProgress?: (p: number) => void): Promise<string> {
  const ext = file.name.toLowerCase().split(".").pop() ?? "";
  if (/^(png|jpe?g|webp)$/.test(ext)) return ocr([file], locale, onProgress);
  if (ext === "pdf") {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const { pdfTextLines, extractPdfText, renderPdfPages } = await import("@/lib/pdf/render");
    const plain = await extractPdfText(bytes);
    if (plain.likelyScanned) {
      const pages = Array.from({ length: Math.min(OCR_PAGES, plain.pages.length) }, (_, i) => i);
      return ocr((await renderPdfPages(bytes, { pages, scale: 2 })).map((p) => p.blob), locale, onProgress);
    }
    const { readingOrder } = await import("./reading-order");
    return readingOrder(await pdfTextLines(bytes));
  }
  if (ext === "docx") {
    const { docxToHtml } = await import("@/lib/convert/docx-read");
    const { htmlToText } = await import("@/lib/convert/html-tools");
    const { html } = await docxToHtml(await file.arrayBuffer());
    // Keep list items recognisable as bullet points.
    return htmlToText(html.replace(/<li\b[^>]*>/gi, "$&• "));
  }
  const text = await file.text();
  if (ext === "rtf") return (await import("@/lib/convert/text-formats")).rtfToText(text);
  if (ext === "txt" || ext === "md") return text;
  throw new Error("unsupported");
}
