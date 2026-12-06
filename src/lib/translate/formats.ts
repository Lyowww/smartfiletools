/**
 * Per-format text extraction and rebuilding for the file translator. Everything runs in the browser:
 * `extractFile` pulls translatable segments out of a file and returns a `rebuild` function that writes the
 * translations back into the SAME structure (so layout, styles, images, sheets and slides are preserved).
 */
import { extensionOf } from "@/lib/core/files";
import { detectDelimiter, parseCsv } from "@/lib/convert/text-formats";

export interface Extracted {
  /** Source segments, in document order. */
  segments: string[];
  /** Build the translated file. `translated[i]` corresponds to `segments[i]`. */
  rebuild: (translated: string[]) => Promise<{ blob: Blob; ext: string; extra?: ExtraOutput }>;
  /** Shown to the user when the output format differs from the input. */
  convertedTo?: string;
}

/** An extra deliverable next to the main output (e.g. the editable Word version of a PDF). */
export interface ExtraOutput {
  blob: Blob;
  ext: string;
}

export const TRANSLATABLE_EXTENSIONS = ["docx", "pptx", "xlsx", "pdf", "txt", "md", "markdown", "html", "htm", "srt", "vtt", "csv", "tsv", "json"];

export const hasLetters = (s: string) => /\p{L}/u.test(s);

const MIME: Record<string, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  html: "text/html;charset=utf-8",
  json: "application/json;charset=utf-8",
  csv: "text/csv;charset=utf-8",
  tsv: "text/tab-separated-values;charset=utf-8",
};
const textBlob = (s: string, ext: string) => new Blob([s], { type: MIME[ext] ?? "text/plain;charset=utf-8" });

export async function extractFile(file: File): Promise<Extracted> {
  const ext = extensionOf(file.name);
  switch (ext) {
    case "txt":
    case "md":
    case "markdown":
      return extractLines(await file.text(), ext, ext !== "txt");
    case "srt":
    case "vtt":
      return extractSubtitles(await file.text(), ext);
    case "html":
    case "htm":
      return extractHtml(await file.text(), ext);
    case "csv":
    case "tsv":
      return extractCsv(await file.text(), ext);
    case "json":
      return extractJson(await file.text());
    case "docx":
      return extractOoxml(file, ext, ["word/document.xml", /^word\/(header|footer)\d*\.xml$/, "word/footnotes.xml", "word/endnotes.xml"], "w:p", "w:t");
    case "pptx":
      return extractOoxml(file, ext, [/^ppt\/slides\/slide\d+\.xml$/, /^ppt\/notesSlides\/notesSlide\d+\.xml$/], "a:p", "a:t", true);
    case "xlsx":
      return extractXlsx(file);
    case "pdf":
      return extractPdf(file);
    default:
      throw new Error("This file type isn't supported by this tool.");
  }
}

// ───────────────────────── plain text, markdown ─────────────────────────

function extractLines(text: string, ext: string, markdown: boolean): Extracted {
  const bom = text.startsWith("﻿") ? "﻿" : "";
  const lines = text.replace(/^﻿/, "").split(/\r?\n/);
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const idx: number[] = [];
  let fence = false;
  lines.forEach((l, i) => {
    if (markdown && /^\s*(```|~~~)/.test(l)) {
      fence = !fence;
      return;
    }
    if (fence || !hasLetters(l)) return;
    if (markdown && /^\s*(\||[-*_]{3,}\s*$|\[[^\]]+\]:\s*\S+\s*$)/.test(l) && !/\|.*\p{L}/u.test(l)) return;
    idx.push(i);
  });
  return {
    segments: idx.map((i) => lines[i]!),
    rebuild: async (tr) => {
      const out = [...lines];
      idx.forEach((i, k) => (out[i] = tr[k]!.replace(/\r?\n/g, " ")));
      return { blob: textBlob(bom + out.join(eol), ext), ext };
    },
  };
}

// ───────────────────────── subtitles ─────────────────────────

function extractSubtitles(text: string, ext: string): Extracted {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const blocks = text.replace(/^﻿/, "").split(/\r?\n\r?\n/);
  const refs: { block: number; start: number }[] = [];
  const segments: string[] = [];
  const split = blocks.map((b) => b.split(/\r?\n/));
  split.forEach((lines, bi) => {
    const t = lines.findIndex((l) => l.includes("-->"));
    if (t < 0) return;
    const body = lines.slice(t + 1);
    const cue = body.join("\n");
    if (!hasLetters(cue)) return;
    refs.push({ block: bi, start: t + 1 });
    segments.push(cue);
  });
  return {
    segments,
    rebuild: async (tr) => {
      refs.forEach((r, k) => {
        split[r.block] = [...split[r.block]!.slice(0, r.start), ...tr[k]!.split(/\r?\n/)];
      });
      return { blob: textBlob(split.map((l) => l.join(eol)).join(eol + eol), ext), ext };
    },
  };
}

// ───────────────────────── html ─────────────────────────

const HTML_SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "KBD", "SAMP", "TEXTAREA", "SVG"]);
const HTML_ATTRS = ["alt", "title", "placeholder", "aria-label"];

function extractHtml(html: string, ext: string): Extracted {
  const doc = new DOMParser().parseFromString(html, "text/html");
  const setters: ((v: string) => void)[] = [];
  const segments: string[] = [];
  const add = (text: string, set: (v: string) => void) => {
    segments.push(text);
    setters.push(set);
  };
  const walk = (node: Node) => {
    if (node.nodeType === 3) {
      const v = node.nodeValue ?? "";
      if (hasLetters(v)) add(v, (t) => (node.nodeValue = t));
      return;
    }
    if (node.nodeType !== 1) return;
    const el = node as Element;
    if (HTML_SKIP.has(el.tagName.toUpperCase())) return;
    for (const a of HTML_ATTRS) {
      const v = el.getAttribute(a);
      if (v && hasLetters(v)) add(v, (t) => el.setAttribute(a, t));
    }
    el.childNodes.forEach(walk);
  };
  if (doc.title && hasLetters(doc.title)) add(doc.title, (t) => (doc.title = t));
  walk(doc.body);
  return {
    segments,
    rebuild: async (tr) => {
      setters.forEach((set, i) => set(tr[i]!));
      return { blob: textBlob("<!DOCTYPE html>\n" + doc.documentElement.outerHTML, ext), ext };
    },
  };
}

// ───────────────────────── csv / tsv ─────────────────────────

function csvEscape(v: string, d: string) {
  return /["\r\n]/.test(v) || v.includes(d) ? `"${v.replace(/"/g, '""')}"` : v;
}

function extractCsv(text: string, ext: string): Extracted {
  const clean = text.replace(/^\uFEFF/, "");
  const d = ext === "tsv" ? "\t" : detectDelimiter(clean);
  const rows = parseCsv(clean, d);
  const refs: [number, number][] = [];
  const segments: string[] = [];
  rows.forEach((r, ri) =>
    r.forEach((c, ci) => {
      if (hasLetters(c) && !/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(c) && !/^https?:\/\//i.test(c)) {
        refs.push([ri, ci]);
        segments.push(c);
      }
    }),
  );
  return {
    segments,
    rebuild: async (tr) => {
      const out = rows.map((r) => [...r]);
      refs.forEach(([ri, ci], k) => (out[ri]![ci] = tr[k]!));
      return { blob: textBlob("﻿" + out.map((r) => r.map((c) => csvEscape(c, d)).join(d)).join("\r\n"), ext), ext };
    },
  };
}

// ───────────────────────── json ─────────────────────────

const looksTechnical = (s: string) => /^[\w.\-/:#@]+$/.test(s) && /[_./:#@\d]/.test(s);

function extractJson(text: string): Extracted {
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("This file isn't valid JSON.");
  }
  const segments: string[] = [];
  const setters: ((v: string) => void)[] = [];
  const walk = (node: unknown, set?: (v: string) => void) => {
    if (typeof node === "string") {
      if (set && hasLetters(node) && !looksTechnical(node) && !/^https?:\/\//i.test(node) && !/^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(node)) {
        segments.push(node);
        setters.push(set);
      }
    } else if (Array.isArray(node)) {
      node.forEach((v, i) => walk(v, (t) => (node[i] = t)));
    } else if (node && typeof node === "object") {
      const o = node as Record<string, unknown>;
      for (const k of Object.keys(o)) walk(o[k], (t) => (o[k] = t));
    }
  };
  walk(data);
  return {
    segments,
    rebuild: async (tr) => {
      setters.forEach((s, i) => s(tr[i]!));
      return { blob: textBlob(JSON.stringify(data, null, 2), "json"), ext: "json" };
    },
  };
}

// ───────────────────────── docx / pptx (OOXML) ─────────────────────────

const XML_DECL = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

function nearestAncestor(el: Element, name: string): Element | null {
  for (let p = el.parentNode; p; p = p.parentNode) if ((p as Element).nodeName === name) return p as Element;
  return null;
}

function setText(t: Element, text: string) {
  t.textContent = text;
  t.setAttribute("xml:space", "preserve");
}

async function extractOoxml(file: File, ext: string, parts: (string | RegExp)[], pName: string, tName: string, sortNumeric = false): Promise<Extracted> {
  const { default: JSZip } = await import("jszip");
  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error("This file couldn't be read. It may be damaged.");
  }
  let names = Object.keys(zip.files).filter((n) => parts.some((p) => (typeof p === "string" ? p === n : p.test(n))));
  if (sortNumeric) names = names.sort((a, b) => (Number(a.match(/(\d+)\.xml$/)?.[1]) || 0) - (Number(b.match(/(\d+)\.xml$/)?.[1]) || 0));
  const docs: { name: string; doc: Document }[] = [];
  const segments: string[] = [];
  const refs: { first: Element; rest: Element[] }[] = [];
  for (const name of names) {
    const xml = await zip.file(name)!.async("string");
    const doc = new DOMParser().parseFromString(xml, "application/xml");
    if (doc.getElementsByTagName("parsererror").length) continue;
    docs.push({ name, doc });
    for (const p of Array.from(doc.getElementsByTagName(pName))) {
      const ts = Array.from(p.getElementsByTagName(tName)).filter((t) => nearestAncestor(t, pName) === p);
      if (!ts.length) continue;
      const text = ts.map((t) => t.textContent ?? "").join("");
      if (!hasLetters(text)) continue;
      segments.push(text);
      refs.push({ first: ts[0]!, rest: ts.slice(1) });
    }
  }
  return {
    segments,
    rebuild: async (tr) => {
      refs.forEach((r, i) => {
        setText(r.first, tr[i]!);
        r.rest.forEach((t) => (t.textContent = ""));
      });
      const ser = new XMLSerializer();
      for (const { name, doc } of docs) {
        const s = ser.serializeToString(doc).replace(/^<\?xml[^>]*\?>\s*/, "");
        zip.file(name, XML_DECL + s);
      }
      return { blob: await zip.generateAsync({ type: "blob", mimeType: MIME[ext], compression: "DEFLATE" }), ext };
    },
  };
}

// ───────────────────────── xlsx ─────────────────────────

async function extractXlsx(file: File): Promise<Extracted> {
  const { default: JSZip } = await import("jszip");
  let zip;
  try {
    zip = await JSZip.loadAsync(await file.arrayBuffer());
  } catch {
    throw new Error("This file couldn't be read. It may be damaged.");
  }
  const entry = zip.file("xl/sharedStrings.xml");
  if (!entry) return { segments: [], rebuild: async () => ({ blob: file, ext: "xlsx" }) };
  const doc = new DOMParser().parseFromString(await entry.async("string"), "application/xml");
  const segments: string[] = [];
  const refs: { first: Element; rest: Element[] }[] = [];
  for (const si of Array.from(doc.getElementsByTagName("si"))) {
    const ts = Array.from(si.getElementsByTagName("t")).filter((t) => !nearestAncestor(t, "rPh"));
    if (!ts.length) continue;
    const text = ts.map((t) => t.textContent ?? "").join("");
    if (!hasLetters(text) || /^https?:\/\//i.test(text) || /^[\w.+-]+@[\w-]+\.[\w.-]+$/.test(text)) continue;
    segments.push(text);
    refs.push({ first: ts[0]!, rest: ts.slice(1) });
  }
  return {
    segments,
    rebuild: async (tr) => {
      refs.forEach((r, i) => {
        setText(r.first, tr[i]!);
        r.rest.forEach((t) => (t.textContent = ""));
      });
      zip.file("xl/sharedStrings.xml", XML_DECL + new XMLSerializer().serializeToString(doc).replace(/^<\?xml[^>]*\?>\s*/, ""));
      return { blob: await zip.generateAsync({ type: "blob", mimeType: MIME.xlsx, compression: "DEFLATE" }), ext: "xlsx" };
    },
  };
}

// ───────────────────────── pdf → docx ─────────────────────────

/** Join PDF visual lines back into paragraphs. */
export function linesToParagraphs(text: string): string[] {
  const lines = text.split(/\n/).map((l) => l.trim());
  const max = Math.max(1, ...lines.map((l) => l.length));
  const out: string[] = [];
  let cur = "";
  const flush = () => {
    if (cur.trim()) out.push(cur.trim());
    cur = "";
  };
  for (const l of lines) {
    if (!l) {
      flush();
      continue;
    }
    cur = cur ? (cur.endsWith("-") && /\p{L}$/u.test(cur.slice(0, -1)) ? cur.slice(0, -1) + l : `${cur} ${l}`) : l;
    if (/[.!?։:;]$/.test(l) && l.length < max * 0.85) flush();
    else if (l.length < max * 0.45) flush();
  }
  flush();
  return out;
}

async function extractPdf(file: File): Promise<Extracted> {
  const { extractPdfText } = await import("@/lib/pdf/render");
  const { pages, likelyScanned } = await extractPdfText(new Uint8Array(await file.arrayBuffer()));
  if (likelyScanned) throw new Error("This PDF has no selectable text (it looks scanned). Use the Image to Text tool first.");
  const perPage = pages.map(linesToParagraphs);
  const segments = perPage.flat();
  return {
    segments,
    rebuild: async (tr) => {
      const d = await import("docx");
      let k = 0;
      const children: InstanceType<typeof d.Paragraph>[] = [];
      const pageTexts: string[][] = perPage.map(() => []);
      perPage.forEach((paras, pi) => {
        paras.forEach((_, i) => {
          const text = tr[k++]!;
          pageTexts[pi]!.push(text);
          children.push(new d.Paragraph({ children: [new d.TextRun({ text, size: 22 })], spacing: { after: 140 }, ...(i === 0 && pi > 0 ? { pageBreakBefore: true } : {}) }));
        });
      });
      if (!children.length) children.push(new d.Paragraph({}));
      const docx = await d.Packer.toBlob(new d.Document({ sections: [{ children }] }));
      // Same type back: a PDF. The editable Word version rides along as an extra.
      const { buildPdf, canDrawInPdf } = await import("./pdf-out");
      if (canDrawInPdf(pageTexts.flat())) {
        return { blob: await buildPdf(pageTexts), ext: "pdf", extra: { blob: docx, ext: "docx" } };
      }
      return { blob: docx, ext: "docx" };
    },
  };
}
