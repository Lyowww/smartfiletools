// WXT writes dist/smartfiletools-extension-<version>-chrome.zip. Copy it to the name the README promises.
import { copyFileSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
// Chosen by the current version: dist can still hold zips of earlier releases.
const { name, version } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
copyFileSync(join(root, "dist", `${name}-${version}-chrome.zip`), join(root, "smartfiletools-extension.zip"));
console.info(`Wrote extension/smartfiletools-extension.zip (version ${version})`);
