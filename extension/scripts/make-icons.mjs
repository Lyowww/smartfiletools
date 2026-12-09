// Renders the site logo (src/app/icon.svg) to the PNG sizes Chrome needs.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const svg = readFileSync(join(root, "..", "src/app/icon.svg"));
for (const size of [16, 32, 48, 128]) {
  await sharp(svg, { density: 1200 }).resize(size, size).png().toFile(join(root, "public/icon", `${size}.png`));
}
console.info("Icons written to public/icon");
