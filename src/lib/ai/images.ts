/** Browser only: turns a photo or a PDF page into a picture small enough to send to the AI. */
import { MAX_AI_IMAGE_CHARS } from "./image-limits";

/** Longest side in pixels. Enough to keep small indices and punctuation readable. */
const SIZES = [2200, 1800, 1500, 1200, 900];

export async function toAiImage(blob: Blob): Promise<string> {
  const bitmap = await createImageBitmap(blob);
  try {
    for (const size of SIZES) {
      const scale = Math.min(1, size / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const ctx = canvas.getContext("2d");
      if (!ctx) break;
      // Transparent pictures would turn black as JPEG.
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      const url = canvas.toDataURL("image/jpeg", 0.9);
      if (url.length <= MAX_AI_IMAGE_CHARS) return url;
    }
    throw new Error("That picture is too large.");
  } finally {
    bitmap.close();
  }
}

export const isPdf = (file: File) => file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

/** The pictures to send for one file: a photo as it is, a PDF page by page, at most `limit` of them. */
export async function fileToAiImages(file: File, limit: number): Promise<{ images: string[]; total: number }> {
  if (!isPdf(file)) return { images: [await toAiImage(file)], total: 1 };
  const { extractPdfText, renderPdfPages } = await import("@/lib/pdf/render");
  const bytes = new Uint8Array(await file.arrayBuffer());
  // Reading the text layer is only used here to count the pages; a copy, because the reader takes the buffer.
  const total = (await extractPdfText(bytes.slice())).pages.length;
  const pages = Array.from({ length: Math.min(total, limit) }, (_, i) => i);
  const rendered = await renderPdfPages(bytes, { scale: 2.2, format: "image/jpeg", quality: 0.92, pages });
  const images: string[] = [];
  for (const page of rendered) images.push(await toAiImage(page.blob));
  return { images, total };
}
