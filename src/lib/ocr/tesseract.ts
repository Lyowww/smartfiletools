/**
 * Browser OCR adapter using Tesseract.js (runs in its own Web Worker).
 * Images never leave the device; only the language model files are downloaded.
 */
import { toTesseractLangString, type OcrLanguageCode } from "./languages";

export interface OcrResult {
  text: string;
  /** Mean confidence 0–100 reported by Tesseract. */
  confidence: number;
  /** Rotation applied by auto-orientation, in degrees (0 when none). */
  rotationDegrees: number;
}

export interface OcrEngine {
  recognize(image: Blob, langs: OcrLanguageCode[], onProgress?: (p: number) => void): Promise<OcrResult>;
  terminate(): Promise<void>;
}

const LANG_PATH = process.env.NEXT_PUBLIC_TESSDATA_URL || undefined; // undefined = Tesseract.js default CDN

export class TesseractOcrEngine implements OcrEngine {
  private worker: import("tesseract.js").Worker | null = null;
  private langs = "";
  private progress?: (p: number) => void;

  private async ensureWorker(langs: string) {
    if (this.worker && this.langs === langs) return this.worker;
    if (this.worker) await this.worker.terminate();
    const { createWorker } = await import("tesseract.js");
    this.worker = await createWorker(langs, 1, {
      ...(LANG_PATH ? { langPath: LANG_PATH } : {}),
      logger: (m: { status: string; progress: number }) => {
        if (m.status === "recognizing text") this.progress?.(m.progress);
      },
    });
    this.langs = langs;
    return this.worker;
  }

  async recognize(image: Blob, langs: OcrLanguageCode[], onProgress?: (p: number) => void): Promise<OcrResult> {
    const worker = await this.ensureWorker(toTesseractLangString(langs));
    this.progress = onProgress;
    try {
      const { data } = await worker.recognize(image, { rotateAuto: true });
      const rotation = typeof data.rotateRadians === "number" ? Math.round((data.rotateRadians * 180) / Math.PI) : 0;
      return { text: data.text.trim(), confidence: data.confidence, rotationDegrees: rotation };
    } finally {
      this.progress = undefined;
    }
  }

  async terminate() {
    await this.worker?.terminate();
    this.worker = null;
    this.langs = "";
  }
}

export function confidenceLabel(confidence: number): { level: "high" | "medium" | "low"; label: string; tone: "good" | "warn" | "bad" } {
  if (confidence >= 85) return { level: "high", label: "High confidence", tone: "good" };
  if (confidence >= 65) return { level: "medium", label: "Review recommended", tone: "warn" };
  return { level: "low", label: "Low confidence — check carefully", tone: "bad" };
}
