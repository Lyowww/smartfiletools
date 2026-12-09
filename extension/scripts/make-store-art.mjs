// Draws the promo tiles for the Chrome Web Store listing (opaque PNG, no alpha channel).
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const icon = readFileSync(join(root, "public/icon/128.png")).toString("base64");
const art = (w, h, big, small) => {
  const x = w * 0.07 + h * 0.34 + w * 0.04;
  const bigSize = Math.min(h * 0.15, ((w - x - w * 0.04) / big.length) / 0.62);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#8b6cff"/><stop offset=".6" stop-color="#4f7cff"/><stop offset="1" stop-color="#2aa9f2"/></linearGradient></defs>
<rect width="${w}" height="${h}" fill="url(#g)"/>
<image href="data:image/png;base64,${icon}" x="${w * 0.07}" y="${h * 0.5 - h * 0.17}" width="${h * 0.34}" height="${h * 0.34}"/>
<text x="${x}" y="${h * 0.5 - h * 0.02}" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${bigSize}" fill="#fff">${big}</text>
<text x="${x}" y="${h * 0.5 + h * 0.13}" font-family="Helvetica, Arial, sans-serif" font-size="${h * 0.075}" fill="#fff" fill-opacity=".9">${small}</text></svg>`;
};
const out = join(root, "store-listing/assets");
for (const [name, w, h] of [["small-promo-440x280.png", 440, 280], ["marquee-1400x560.png", 1400, 560]]) {
  await sharp(Buffer.from(art(w, h, "SmartFileTools", "OCR · PDF · AI"))).flatten({ background: "#4f7cff" }).removeAlpha().png().toFile(join(out, name));
}
console.info("Promo art written to store-listing/assets");
