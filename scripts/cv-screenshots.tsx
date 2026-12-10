/**
 * Draws the template and example screenshots used by the CV pages, with the same component CV Studio uses.
 * Needs Google Chrome. Run after changing a template or an example:  npx tsx scripts/cv-screenshots.tsx
 * (set CHROME to the browser's path if it isn't in the usual macOS place).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import sharp from "sharp";
import { exampleShot, GALLERY, SHOT, templateShot } from "../src/components/cv/gallery-items";
import { CvPreview } from "../src/components/tools/cv/cv-preview";
import { CV_EXAMPLES, exampleCvData } from "../src/content/cv/examples";
import { LOCALES } from "../src/i18n/config";
import type { CvData } from "../src/lib/cv/model";

(globalThis as { React?: typeof React }).React = React;

const CHROME = process.env.CHROME ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const font = (file: string) => pathToFileURL(resolve("public/fonts", file)).href;
const CSS = `
@font-face { font-family: Doc; src: url(${font("NotoSansDoc.ttf")}); font-weight: 400; }
@font-face { font-family: Doc; src: url(${font("NotoSansDoc-Bold.ttf")}); font-weight: 600 900; }
@font-face { font-family: Arm; src: url(${font("NotoSansArmenian.ttf")}); font-weight: 400; }
@font-face { font-family: Arm; src: url(${font("NotoSansArmenian-Bold.ttf")}); font-weight: 600 900; }
:root { --font-inter: Doc; --font-armenian: Arm; }
* { margin: 0; padding: 0; box-sizing: border-box; }
ul { list-style: none; }
body { width: 794px; height: 1123px; overflow: hidden; background: #fff; }
`;

const work = mkdtempSync(join(tmpdir(), "cv-shots-"));

async function shoot(cv: CvData, out: string) {
  const html = join(work, "cv.html");
  const png = join(work, "cv.png");
  writeFileSync(html, `<!doctype html><meta charset="utf-8"><style>${CSS}</style>${renderToStaticMarkup(<CvPreview cv={cv} />)}`);
  execFileSync(CHROME, ["--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files", "--window-size=794,1123", "--virtual-time-budget=3000", `--screenshot=${png}`, pathToFileURL(html).href], { stdio: "ignore" });
  await sharp(png).resize(SHOT.width, SHOT.height, { fit: "cover", position: "top" }).webp({ quality: 80 }).toFile(join("public", out));
  console.info(out);
}

async function main() {
  mkdirSync("public/cv/templates", { recursive: true });
  mkdirSync("public/cv/examples", { recursive: true });
  for (const locale of LOCALES) {
    for (const { template, example, accent } of GALLERY) await shoot({ ...exampleCvData(locale, example), template, accent }, templateShot(locale, template));
    for (const { slug } of CV_EXAMPLES) await shoot(exampleCvData(locale, slug), exampleShot(locale, slug));
  }
  rmSync(work, { recursive: true, force: true });
}

void main();
