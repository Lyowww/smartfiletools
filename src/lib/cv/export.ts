/**
 * Real file downloads of a CV. PDF and pictures look exactly like the preview; the PDF also carries an
 * invisible text layer, so it can be searched, copied and read by applicant tracking systems.
 */
import { bulletLines, cvToPlainText, CV_LABELS, dateRange, filledSections, listItems, type CvData } from "./model";

export const CV_FORMATS = ["pdf", "docx", "png", "jpg", "txt"] as const;
export type CvFormat = (typeof CV_FORMATS)[number];

const PAGE_W = 794; // A4 at 96 dpi, the width the preview is drawn at
const PAGE_H = 1123;
const SCALE = 2;

interface Word {
  text: string;
  x: number;
  y: number;
  h: number;
  w: number;
}

function wordsOf(sheet: HTMLElement): Word[] {
  const origin = sheet.getBoundingClientRect();
  const walker = document.createTreeWalker(sheet, NodeFilter.SHOW_TEXT);
  const words: Word[] = [];
  const range = document.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    const upper = getComputedStyle(node.parentElement!).textTransform === "uppercase";
    for (const m of text.matchAll(/\S+/g)) {
      range.setStart(node, m.index);
      range.setEnd(node, m.index + m[0].length);
      const r = range.getClientRects()[0];
      if (r?.width) words.push({ text: upper ? m[0].toUpperCase() : m[0], x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });
    }
  }
  // List bullets are drawn by the browser, not written as text; add them so the PDF's text keeps its lists.
  for (const li of sheet.querySelectorAll("li")) {
    if (getComputedStyle(li).listStyleType !== "disc") continue;
    const r = li.getBoundingClientRect();
    const first = words.findIndex((w) => Math.abs(w.y - (r.top - origin.top)) < 6 && w.x >= r.left - origin.left - 1);
    if (first >= 0) words.splice(first, 0, { text: "•", x: r.left - origin.left - 11, y: words[first]!.y, w: 5, h: words[first]!.h });
  }
  return words;
}

/** Where each page starts and ends, never cutting through a line of text. */
export function pageCuts(lines: { y: number; h: number }[], height: number, pageHeight = PAGE_H, margin = 52): number[] {
  const cuts = [0];
  while (cuts[cuts.length - 1]! < height - 1) {
    const start = cuts[cuts.length - 1]!;
    const room = pageHeight - (start === 0 ? 0 : margin);
    let cut = start + room;
    if (cut >= height - 1) cut = height;
    else {
      cut -= margin; // leave a bottom margin
      for (let moved = true; moved; ) {
        moved = false;
        for (const l of lines)
          if (l.y < cut && l.y + l.h > cut && l.y > start + room * 0.4) {
            cut = l.y;
            moved = true;
          }
      }
    }
    cuts.push(cut);
  }
  return cuts;
}

/** How a full-size sheet splits into A4 pages; the preview and the download both use this. */
export function layoutSheet(sheet: HTMLElement) {
  const words = wordsOf(sheet);
  const bottom = Math.max(0, ...words.map((w) => w.y + w.h));
  // Pages end with the last text: the padding or coloured column below it must not add a blank page.
  const height = bottom <= PAGE_H - 8 ? PAGE_H : Math.min(sheet.scrollHeight, bottom + 24);
  return { words, cuts: pageCuts(words, height) };
}

export const PAGE_MARGIN = 52;

async function pagesOf(sheet: HTMLElement) {
  const { default: html2canvas } = await import("html2canvas-pro");
  await document.fonts.ready;
  const { words, cuts } = layoutSheet(sheet);
  const full = await html2canvas(sheet, { scale: SCALE, backgroundColor: "#ffffff", logging: false });
  const margin = PAGE_MARGIN;
  return cuts.slice(0, -1).map((start, i) => {
    const end = cuts[i + 1]!;
    const top = i === 0 ? 0 : margin;
    const canvas = document.createElement("canvas");
    canvas.width = PAGE_W * SCALE;
    canvas.height = PAGE_H * SCALE;
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false; // a stretched single row must not fade
    const sw = full.width;
    const slice = (end - start) * SCALE;
    ctx.drawImage(full, 0, start * SCALE, sw, slice, 0, top * SCALE, canvas.width, slice);
    // Margins repeat the edge row so a coloured sidebar runs the full height of the page.
    if (top) ctx.drawImage(full, 0, start * SCALE, sw, 1, 0, 0, canvas.width, top * SCALE);
    const used = top * SCALE + slice;
    if (used < canvas.height) ctx.drawImage(full, 0, Math.max(0, end * SCALE - 2), sw, 1, 0, used, canvas.width, canvas.height - used);
    return { canvas, words: words.filter((w) => w.y >= start && w.y < end).map((w) => ({ ...w, y: w.y - start + top })) };
  });
}

const toBlob = (canvas: HTMLCanvasElement, type: string, quality?: number) =>
  new Promise<Blob>((ok, fail) => canvas.toBlob((b) => (b ? ok(b) : fail(new Error("Couldn't create the picture."))), type, quality));

async function pdfOf(pages: Awaited<ReturnType<typeof pagesOf>>, title: string): Promise<Blob> {
  const { PDFDocument } = await import("pdf-lib");
  const fontkit = (await import("@pdf-lib/fontkit")).default;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(title);
  doc.setCreator("SmartFileTools");
  const load = async (file: string) => doc.embedFont(await (await fetch(`/fonts/${file}`)).arrayBuffer(), { subset: false });
  const all = pages.flatMap((p) => p.words.map((w) => w.text)).join(" ");
  const base = await load("NotoSansDoc.ttf");
  const armenian = /\p{Script=Armenian}/u.test(all) ? await load("NotoSansArmenian.ttf") : base;
  const k = 595.28 / PAGE_W;
  for (const { canvas, words } of pages) {
    const page = doc.addPage([595.28, 841.89]);
    const image = await doc.embedJpg(await (await toBlob(canvas, "image/jpeg", 0.92)).arrayBuffer());
    page.drawImage(image, { x: 0, y: 0, width: 595.28, height: 841.89 });
    for (const w of words) {
      const font = /\p{Script=Armenian}/u.test(w.text) ? armenian : base;
      try {
        const size = (w.w * k) / Math.max(0.01, font.widthOfTextAtSize(w.text, 1));
        page.drawText(w.text, { x: w.x * k, y: 841.89 - (w.y + w.h * 0.78) * k, size: Math.min(size, w.h * k), font, opacity: 0 });
      } catch {
        /* a character the font can't encode stays visible in the picture only */
      }
    }
  }
  return new Blob([(await doc.save()) as BlobPart], { type: "application/pdf" });
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

/** Plain structured HTML for the Word file: real headings and lists that are easy to keep editing. */
export function cvToHtml(cv: CvData): string {
  const L = CV_LABELS[cv.locale];
  const accent = /^#[0-9a-f]{6}$/i.test(cv.accent) ? cv.accent : "#4f46e5";
  const head = (t: string) => `<h2 style="color:${accent}">${esc(t)}</h2>`;
  const list = (items: string[]) => (items.length ? `<ul>${items.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : "");
  const out = [`<h1>${esc(cv.name)}</h1>`];
  if (cv.title) out.push(`<p><strong>${esc(cv.title)}</strong></p>`);
  const contact = [cv.email, cv.phone, cv.location, ...listItems(cv.links)].filter((x) => x.trim());
  if (contact.length) out.push(`<p>${esc(contact.join("  ·  "))}</p>`);
  if (cv.summary.trim()) out.push(head(L.summary), `<p>${esc(cv.summary.trim())}</p>`);
  const exp = cv.experience.filter((e) => e.role.trim() || e.company.trim());
  if (exp.length) out.push(head(L.experience));
  for (const e of exp) out.push(`<p><strong>${esc([e.role, e.company, e.location].filter(Boolean).join(" — "))}</strong><br><em>${esc(dateRange(e.start, e.end, cv.locale))}</em></p>`, list(bulletLines(e.bullets)));
  const edu = cv.education.filter((e) => e.degree.trim() || e.school.trim());
  if (edu.length) out.push(head(L.education));
  for (const e of edu) out.push(`<p><strong>${esc([e.degree, e.school].filter(Boolean).join(" — "))}</strong><br><em>${esc(dateRange(e.start, e.end, cv.locale))}</em></p>`, list(bulletLines(e.details)));
  if (listItems(cv.skills).length) out.push(head(L.skills), `<p>${esc(listItems(cv.skills).join(", "))}</p>`);
  if (listItems(cv.languages).length) out.push(head(L.languages), list(listItems(cv.languages)));
  for (const s of filledSections(cv)) out.push(head(s.title), list(bulletLines(s.items)));
  return out.join("");
}

/** `sheet` is a full-size (unscaled) copy of the preview. */
export async function exportCv(cv: CvData, format: CvFormat, sheet: HTMLElement): Promise<{ name: string; blob: Blob }[]> {
  const base = `${cv.name.replace(/[^\p{L}\p{N} _-]/gu, "").trim() || "My"} CV`;
  if (format === "txt") return [{ name: `${base}.txt`, blob: new Blob([cvToPlainText(cv)], { type: "text/plain;charset=utf-8" }) }];
  if (format === "docx") {
    const { htmlToDocx } = await import("@/lib/convert/html-tools");
    return [{ name: `${base}.docx`, blob: await htmlToDocx(cvToHtml(cv)) }];
  }
  const pages = await pagesOf(sheet);
  if (format === "pdf") return [{ name: `${base}.pdf`, blob: await pdfOf(pages, base) }];
  const type = format === "png" ? "image/png" : "image/jpeg";
  return Promise.all(pages.map(async (p, i) => ({ name: `${base}${pages.length > 1 ? ` ${i + 1}` : ""}.${format}`, blob: await toBlob(p.canvas, type, 0.92) })));
}
