// WXT writes dist/smartfiletools-extension-<version>-chrome.zip. Copy it to the name the README promises.
import { copyFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist");
const zip = readdirSync(out).find((f) => f.endsWith("-chrome.zip"));
if (!zip) throw new Error("No chrome zip found in .output");
copyFileSync(join(out, zip), join(root, "smartfiletools-extension.zip"));
console.info("Wrote extension/smartfiletools-extension.zip");
