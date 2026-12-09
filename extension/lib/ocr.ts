import { browser } from "wxt/browser";
import { createWorker, OEM } from "tesseract.js";
import { FriendlyError } from "./errors";

export type OcrLang = "auto" | "hye" | "eng" | "rus";
const CODES: Record<OcrLang, string> = { auto: "hye+eng+rus", hye: "hye", eng: "eng", rus: "rus" };

export interface OcrOutput {
  text: string;
  confidence: number;
}

/** Runs Tesseract on the device. The worker, the engine and the language data are all inside the extension. */
export async function recognize(blob: Blob, lang: OcrLang, onStatus: (s: "loading" | "reading", p: number) => void): Promise<OcrOutput> {
  try {
    await createImageBitmap(blob).then((b) => b.close());
  } catch {
    throw new FriendlyError("errUnsupported");
  }
  const base = browser.runtime.getURL("/ocr/worker.min.js").replace(/\/worker\.min\.js$/, "");
  const worker = await createWorker(CODES[lang], OEM.LSTM_ONLY, {
    workerPath: `${base}/worker.min.js`,
    corePath: base,
    langPath: `${base}/lang`,
    workerBlobURL: false,
    cacheMethod: "none",
    logger: (m: { status: string; progress: number }) => onStatus(m.status === "recognizing text" ? "reading" : "loading", m.progress),
  });
  try {
    const { data } = await worker.recognize(blob, { rotateAuto: true });
    return { text: data.text.trim(), confidence: data.confidence };
  } finally {
    await worker.terminate();
  }
}

export async function dataUrlToBlob(url: string): Promise<Blob> {
  return (await fetch(url)).blob();
}
