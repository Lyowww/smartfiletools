/** Text layer of a PDF, on the server (pdf.js without a canvas or a separate worker). Scans have no text layer. */
import { API_LIMITS } from "./limits";
import { ApiError } from "./errors";

type PdfJs = typeof import("pdfjs-dist");
let loading: Promise<PdfJs> | null = null;

function pdfjs(): Promise<PdfJs> {
  loading ??= (async () => {
    // Importing the worker here keeps it in the deployed bundle and lets pdf.js run it in-process.
    // @ts-expect-error the worker build has no type declarations
    const worker = await import("pdfjs-dist/legacy/build/pdf.worker.mjs");
    (globalThis as { pdfjsWorker?: unknown }).pdfjsWorker = worker;
    return (await import("pdfjs-dist/legacy/build/pdf.mjs")) as unknown as PdfJs;
  })().catch((err) => {
    loading = null;
    throw err;
  });
  return loading;
}

export async function pdfText(bytes: Uint8Array): Promise<string[]> {
  const lib = await pdfjs();
  // pdf.js takes ownership of the buffer it is given.
  const task = lib.getDocument({ data: bytes.slice(), verbosity: 0, disableFontFace: true, useSystemFonts: false });
  try {
    let doc;
    try {
      doc = await task.promise;
    } catch (err) {
      if ((err as Error).name === "PasswordException") throw new ApiError("encrypted_pdf", "This PDF is password-protected. Remove the password first, then try again.");
      throw new ApiError("invalid_file", "This file couldn't be read as a PDF. It may be damaged.");
    }
    if (doc.numPages > API_LIMITS.maxTextPages) throw new ApiError("payload_too_large", `Text extraction handles up to ${API_LIMITS.maxTextPages} pages per request.`);
    const pages: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const content = await (await doc.getPage(n)).getTextContent();
      let text = "";
      for (const item of content.items) {
        if (!("str" in item)) continue;
        text += item.str + (item.hasEOL ? "\n" : "");
      }
      pages.push(text.trim());
    }
    return pages;
  } finally {
    await task.destroy();
  }
}
