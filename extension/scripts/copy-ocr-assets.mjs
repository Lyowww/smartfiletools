// Copies the OCR engine and language data from node_modules into public/ocr so they ship inside the
// extension. Chrome Web Store policy forbids remote code, so nothing is loaded from a CDN at run time.
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "public", "ocr");
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "lang"), { recursive: true });

const copy = (from, to) => {
  if (!existsSync(from)) throw new Error(`Missing ${from}. Run "npm install" in /extension first.`);
  cpSync(from, join(out, to));
};
copy(join(root, "node_modules/tesseract.js/dist/worker.min.js"), "worker.min.js");
// Only the LSTM cores are used (the engine is started with the LSTM-only mode).
copy(join(root, "node_modules/tesseract.js-core/tesseract-core-lstm.wasm.js"), "tesseract-core-lstm.wasm.js");
copy(join(root, "node_modules/tesseract.js-core/tesseract-core-simd-lstm.wasm.js"), "tesseract-core-simd-lstm.wasm.js");
for (const lang of ["eng", "rus", "hye"]) {
  const base = join(root, "node_modules/@tesseract.js-data", lang);
  const dir = existsSync(join(base, "4.0.0_best_int")) ? "4.0.0_best_int" : "4.0.0";
  copy(join(base, dir, `${lang}.traineddata.gz`), `lang/${lang}.traineddata.gz`);
}
console.info("OCR assets copied to public/ocr");
