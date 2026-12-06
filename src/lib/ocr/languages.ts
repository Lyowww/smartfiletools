export type OcrLanguageCode = "eng" | "rus" | "hye";

export interface OcrLanguage {
  code: OcrLanguageCode;
  label: string;
  nativeLabel: string;
  /** Honest quality label shown in the UI. */
  quality: "good" | "beta";
  note?: string;
}

export const OCR_LANGUAGES: readonly OcrLanguage[] = [
  { code: "eng", label: "English", nativeLabel: "English", quality: "good" },
  { code: "rus", label: "Russian", nativeLabel: "Русский", quality: "good" },
  {
    code: "hye",
    label: "Armenian",
    nativeLabel: "Հայերեն",
    quality: "beta",
    note: "Armenian recognition uses the open Tesseract model. It works best on clear printed text; the ligature «և» is often misread — please review the result.",
  },
];

export function isOcrLanguage(code: string): code is OcrLanguageCode {
  return OCR_LANGUAGES.some((l) => l.code === code);
}

/** Tesseract accepts "eng+rus"; keep a stable order and drop unknown codes. */
export function toTesseractLangString(codes: readonly string[]): string {
  const valid = OCR_LANGUAGES.map((l) => l.code).filter((c) => codes.includes(c));
  return (valid.length ? valid : ["eng"]).join("+");
}

/** Guess the dominant script of recognised text (for UI hints). */
export function dominantScript(text: string): "armenian" | "cyrillic" | "latin" | "unknown" {
  const counts = { armenian: 0, cyrillic: 0, latin: 0 };
  for (const ch of text) {
    const c = ch.codePointAt(0) ?? 0;
    if ((c >= 0x0530 && c <= 0x058f) || (c >= 0xfb13 && c <= 0xfb17)) counts.armenian++;
    else if (c >= 0x0400 && c <= 0x04ff) counts.cyrillic++;
    else if ((c >= 0x41 && c <= 0x5a) || (c >= 0x61 && c <= 0x7a)) counts.latin++;
  }
  const best = (Object.entries(counts) as [keyof typeof counts, number][]).sort((a, b) => b[1] - a[1])[0];
  return best && best[1] > 0 ? best[0] : "unknown";
}
