// Draws the promo tiles for the Chrome Web Store listing (opaque PNG, no alpha channel).
import { copyFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const icon = (await sharp(readFileSync(join(root, "..", "src/app/icon.svg")), { density: 2400 }).resize(512, 512).png().toBuffer()).toString("base64");
const art = (w, h, big, small) => {
  const x = w * 0.07 + h * 0.34 + w * 0.04;
  const bigSize = Math.min(h * 0.15, ((w - x - w * 0.04) / big.length) / 0.62);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
<rect width="${w}" height="${h}" fill="#0b0b0e"/>
<path d="M${-w * 0.1} ${h * 0.5}C${w * 0.2} ${-h * 0.15} ${w * 0.7} ${-h * 0.1} ${w * 1.1} ${h * 0.32}M${w * 0.15} ${h * 1.1}C${w * 0.35} ${h * 0.65} ${w * 0.75} ${h * 0.68} ${w * 1.1} ${h * 0.75}" fill="none" stroke="#fff" stroke-opacity=".16" stroke-width="${h * 0.004}"/>
<image href="data:image/png;base64,${icon}" x="${w * 0.07}" y="${h * 0.5 - h * 0.17}" width="${h * 0.34}" height="${h * 0.34}"/>
<text x="${x}" y="${h * 0.5 - h * 0.02}" font-family="Helvetica, Arial, sans-serif" font-weight="700" font-size="${bigSize}" fill="#f4f4f6">${big}</text>
<text x="${x}" y="${h * 0.5 + h * 0.13}" font-family="Helvetica, Arial, sans-serif" font-size="${h * 0.075}" fill="#fff" fill-opacity=".9">${small}</text></svg>`;
};
const out = join(root, "store-listing/assets");
copyFileSync(join(root, "public/icon/128.png"), join(out, "icon-128.png"));
for (const [name, w, h] of [["small-promo-440x280.png", 440, 280], ["marquee-1400x560.png", 1400, 560]]) {
  await sharp(Buffer.from(art(w, h, "SmartFileTools", "OCR · PDF · AI"))).flatten({ background: "#0b0b0e" }).removeAlpha().png().toFile(join(out, name));
}
console.info("Promo art written to store-listing/assets");
