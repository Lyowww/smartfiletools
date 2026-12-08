/**
 * Every capability of the public API. The REST routes, the MCP server, the OpenAPI file and the docs pages
 * are all built from this list, so what is documented is what runs.
 */
import { z } from "zod";
import { csvToJson, jsonToCsv, parseCsv, rtfToText } from "@/lib/convert/text-formats";
import { htmlToMarkdown } from "@/lib/convert/html-tools";
import { readWorkbook } from "@/lib/convert/sheets-read";
import { safeFileName } from "@/lib/core/files";
import { applyCvChanges } from "@/lib/cv/ai-changes";
import { checkAts, jobVerdict, matchJob } from "@/lib/cv/ats";
import { emptyCv, type CvData } from "@/lib/cv/model";
import { parseCvText } from "@/lib/cv/parse-text";
import * as pdf from "@/lib/pdf/operations";
import { chunkPages, parsePageRanges } from "@/lib/pdf/page-ranges";
import { ApiError } from "./errors";
import { API_LIMITS } from "./limits";
import { safeMarkdownToHtml } from "./markdown";
import { pdfText } from "./pdf-text";

export const API_CATEGORIES = ["pdf", "data", "cv"] as const;
export type ApiCategory = (typeof API_CATEGORIES)[number];

export interface InputFile {
  name: string;
  bytes: Uint8Array;
}

export type OperationResult =
  | { type: "json"; data: Record<string, unknown> }
  | { type: "file"; name: string; mime: string; bytes: Uint8Array; meta?: Record<string, string | number> };

export interface Operation {
  /** Path below /api/v1/. */
  id: `${ApiCategory}/${string}`;
  /** MCP tool name. */
  tool: string;
  category: ApiCategory;
  /** English description, used by MCP clients and the OpenAPI file. */
  summary: string;
  files: { min: number; max: number; accept: "pdf" | "image" | "xlsx" | "text" } | null;
  params: z.ZodObject;
  returns: "json" | "file";
  /** A request that works, shown in the docs and run by the tests. */
  example: { files?: string[]; params?: Record<string, unknown> };
  run(input: { files: InputFile[]; params: unknown }): Promise<OperationResult>;
}

type Def<S extends z.ZodObject> = Omit<Operation, "params" | "run" | "category"> & { params: S; run(files: InputFile[], params: z.infer<S>): Promise<OperationResult> };

function op<S extends z.ZodObject>({ run, ...def }: Def<S>): Operation {
  return { ...def, category: def.id.split("/")[0] as ApiCategory, run: ({ files, params }) => run(files, params as z.infer<S>) };
}

const bad = (message: string) => new ApiError("bad_request", message);
const json = (data: Record<string, unknown>): OperationResult => ({ type: "json", data });

const stem = (name: string) => safeFileName(name, "document").replace(/\.[^.]*$/, "") || "document";
const pdfFile = (source: string, suffix: string, bytes: Uint8Array, meta?: Record<string, string | number>): OperationResult => ({
  type: "file",
  name: `${stem(source)}${suffix}.pdf`,
  mime: "application/pdf",
  bytes,
  meta,
});

const PDF_IN = { min: 1, max: 1, accept: "pdf" } as const;
const TEXT_IN = { min: 0, max: 1, accept: "text" } as const;

async function pagesOf(bytes: Uint8Array, input: string | undefined, opts: { allowDuplicates?: boolean } = {}) {
  const count = await pdf.getPageCount(bytes);
  if (input === undefined) return undefined;
  const parsed = parsePageRanges(input, count, opts);
  if (!parsed.ok) throw bad(parsed.message);
  return parsed.pages;
}

const pageSelection = z.string().min(1).max(500).describe('Pages, counted from 1, such as "1-3,5,8-"');

function textInput(files: InputFile[], text: string | undefined): string {
  const value = text ?? (files[0] ? new TextDecoder().decode(files[0].bytes) : "");
  if (!value.trim()) throw bad('Send the content as "text" or as a file.');
  if (value.length > API_LIMITS.maxTextChars) throw new ApiError("payload_too_large", `Text is limited to ${API_LIMITS.maxTextChars.toLocaleString("en-US")} characters per request.`);
  return value;
}

/** A table far wider than any real one would take minutes to convert. */
function checkTable(rows: number, columns: number) {
  if (columns > 1000 || rows * columns > 2_000_000) throw new ApiError("payload_too_large", "The table is too large: at most 1,000 columns and 2,000,000 cells.");
}

const textParam = z.string().max(API_LIMITS.maxTextChars).optional().describe("The content as text. Leave out if you send a file.");

/** An .xlsx is a zip: refuse one that would unpack to far more than it weighs. */
async function checkZipSize(bytes: Uint8Array) {
  const { default: JSZip } = await import("jszip");
  let total = 0;
  try {
    const zip = await JSZip.loadAsync(bytes);
    for (const f of Object.values(zip.files)) total += (f as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
  } catch {
    throw new ApiError("invalid_file", "This file is damaged or isn't a valid XLSX workbook.");
  }
  if (total > 60 * 1024 * 1024) throw new ApiError("payload_too_large", "The workbook is too large once unpacked.");
}

const cvParams = {
  cv: z
    .record(z.string(), z.unknown())
    .optional()
    .describe("A structured CV, in the shape cv/parse returns. Send this or text."),
  text: z.string().max(API_LIMITS.maxCvChars).optional().describe("The CV as plain text. Send this or cv."),
};

function toCv(cv: Record<string, unknown> | undefined, text: string | undefined): CvData {
  if (!cv && !text?.trim()) throw bad('Send the CV as "cv" (structured) or "text".');
  if (cv && JSON.stringify(cv).length > API_LIMITS.maxCvChars) throw new ApiError("payload_too_large", `A CV is limited to ${API_LIMITS.maxCvChars.toLocaleString("en-US")} characters.`);
  return applyCvChanges(emptyCv(), cv ?? parseCvText(text!)).cv;
}

/** The website also checks the chosen design and photo; the API receives neither, so those two are left out. */
function readability(data: CvData) {
  const checks = checkAts(data, { atsTemplate: true }).checks.filter((c) => c.id !== "layout" && c.id !== "photo");
  const total = checks.reduce((n, c) => n + c.weight, 0);
  const score = Math.round((checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0) / total) * 100);
  return { score, checks: checks.map((c) => ({ id: c.id, ok: c.ok, message: c.message.replace(/\{(\w+)\}/g, (m, k: string) => String(c.vars?.[k] ?? m)) })) };
}

const SAMPLE_CV = `Anna Petrosyan
Frontend Developer
anna@example.com | +374 91 000000 | Yerevan, Armenia

Skills
React, TypeScript, CSS, Git, Testing

Experience
Frontend Developer | Example LLC
Mar 2022 - Present
- Built a design system used by 4 teams
- Reduced page load time by 40%`;

export const OPERATIONS: readonly Operation[] = [
  op({
    id: "pdf/merge",
    tool: "pdf_merge",
    summary: "Combine 2 to 20 PDF files into one, in the order sent.",
    files: { min: 2, max: 20, accept: "pdf" },
    params: z.object({}),
    returns: "file",
    example: { files: ["first.pdf", "second.pdf"] },
    run: async (files) => pdfFile("merged", "", await pdf.mergePdfs(files.map((f) => f.bytes))),
  }),
  op({
    id: "pdf/split",
    tool: "pdf_split",
    summary: "Split a PDF by page ranges or every N pages. Returns a ZIP of PDFs.",
    files: PDF_IN,
    params: z.object({
      ranges: z.string().min(1).max(500).optional().describe('One part per comma-separated range, such as "1-3,4-"'),
      every: z.number().int().min(1).max(10_000).optional().describe("Pages per part. Used when ranges is left out."),
    }),
    returns: "file",
    example: { files: ["report.pdf"], params: { every: 1 } },
    run: async ([file], { ranges, every }) => {
      const count = await pdf.getPageCount(file!.bytes);
      let groups: number[][];
      if (ranges) {
        groups = [];
        for (const part of ranges.split(",").filter((p) => p.trim())) {
          const parsed = parsePageRanges(part, count);
          if (!parsed.ok) throw bad(parsed.message);
          groups.push(parsed.pages);
        }
      } else if (every) groups = chunkPages(count, every);
      else throw bad('Send "ranges" or "every".');
      if (groups.length > API_LIMITS.maxSplitParts) throw bad(`A split may produce at most ${API_LIMITS.maxSplitParts} parts.`);
      const { default: JSZip } = await import("jszip");
      const zip = new JSZip();
      let total = 0;
      for (const [i, bytes] of (await pdf.splitPdf(file!.bytes, groups)).entries()) {
        total += bytes.byteLength;
        // Each part repeats shared fonts and images, so stop before the memory runs out.
        if (total > 40 * 1024 * 1024) throw new ApiError("result_too_large", "The parts are too large together. Split into fewer parts.");
        zip.file(`${stem(file!.name)}-${i + 1}.pdf`, bytes);
      }
      return { type: "file", name: `${stem(file!.name)}-split.zip`, mime: "application/zip", bytes: await zip.generateAsync({ type: "uint8array", compression: "DEFLATE" }), meta: { parts: groups.length } };
    },
  }),
  op({
    id: "pdf/extract",
    tool: "pdf_extract_pages",
    summary: "Make a new PDF from chosen pages, kept in their original order.",
    files: PDF_IN,
    params: z.object({ pages: pageSelection }),
    returns: "file",
    example: { files: ["report.pdf"], params: { pages: "1-2" } },
    run: async ([file], { pages }) => pdfFile(file!.name, "-pages", await pdf.extractPages(file!.bytes, (await pagesOf(file!.bytes, pages))!)),
  }),
  op({
    id: "pdf/reorder",
    tool: "pdf_reorder",
    summary: "Change the page order. Every page must appear exactly once.",
    files: PDF_IN,
    params: z.object({ order: z.string().min(1).max(5_000).describe('The new order, such as "3,1,2" or "3-1"') }),
    returns: "file",
    example: { files: ["report.pdf"], params: { order: "2,1" } },
    run: async ([file], { order }) => pdfFile(file!.name, "-reordered", await pdf.reorderPages(file!.bytes, (await pagesOf(file!.bytes, order, { allowDuplicates: true }))!)),
  }),
  op({
    id: "pdf/rotate",
    tool: "pdf_rotate",
    summary: "Turn all or some pages clockwise by 90, 180 or 270 degrees.",
    files: PDF_IN,
    params: z.object({ angle: z.literal([90, 180, 270]), pages: pageSelection.optional() }),
    returns: "file",
    example: { files: ["report.pdf"], params: { angle: 90 } },
    run: async ([file], { angle, pages }) => pdfFile(file!.name, "-rotated", await pdf.rotatePages(file!.bytes, angle, await pagesOf(file!.bytes, pages))),
  }),
  op({
    id: "pdf/watermark",
    tool: "pdf_watermark",
    summary: "Write a text watermark across every page. Latin characters only.",
    files: PDF_IN,
    params: z.object({
      text: z.string().min(1).max(80),
      opacity: z.number().min(0.05).max(1).optional().describe("Default 0.2"),
      fontSize: z.number().min(6).max(400).optional().describe("Default 48"),
      diagonal: z.boolean().optional().describe("Default true"),
    }),
    returns: "file",
    example: { files: ["report.pdf"], params: { text: "CONFIDENTIAL", opacity: 0.15 } },
    run: async ([file], opts) => pdfFile(file!.name, "-watermarked", await pdf.watermarkPdf(file!.bytes, opts)),
  }),
  op({
    id: "pdf/optimize",
    tool: "pdf_optimize",
    summary: "Rewrite a PDF's structure without losing quality. Images are not recompressed; if nothing is gained the original comes back.",
    files: PDF_IN,
    params: z.object({ stripMetadata: z.boolean().optional().describe("Also remove title, author and other details") }),
    returns: "file",
    example: { files: ["report.pdf"] },
    run: async ([file], opts) => {
      const out = await pdf.optimizePdf(file!.bytes, opts);
      return pdfFile(file!.name, "-optimized", out.bytes, { "original-size": out.originalSize, "new-size": out.newSize });
    },
  }),
  op({
    id: "pdf/info",
    tool: "pdf_info",
    summary: "Page count and document details (title, author, dates) of a PDF.",
    files: PDF_IN,
    params: z.object({}),
    returns: "json",
    example: { files: ["report.pdf"] },
    run: async ([file]) => json({ ...(await pdf.readMetadata(file!.bytes)) }),
  }),
  op({
    id: "pdf/metadata",
    tool: "pdf_set_metadata",
    summary: "Set a PDF's title, author, subject or keywords.",
    files: PDF_IN,
    params: z.object({
      title: z.string().max(500).optional(),
      author: z.string().max(200).optional(),
      subject: z.string().max(500).optional(),
      keywords: z.string().max(2_000).optional().describe("Separated by commas"),
    }),
    returns: "file",
    example: { files: ["report.pdf"], params: { title: "Annual report", author: "Example LLC" } },
    run: async ([file], meta) => {
      if (Object.values(meta).every((v) => v === undefined)) throw bad("Send at least one of title, author, subject or keywords.");
      return pdfFile(file!.name, "-edited", await pdf.writeMetadata(file!.bytes, meta));
    },
  }),
  op({
    id: "pdf/from-images",
    tool: "images_to_pdf",
    summary: "Make a PDF from 1 to 40 JPG or PNG images, one per page.",
    files: { min: 1, max: 40, accept: "image" },
    params: z.object({ pageSize: z.enum(["fit", "a4", "letter"]).optional().describe("Default a4"), margin: z.number().min(0).max(200).optional().describe("In points") }),
    returns: "file",
    example: { files: ["scan-1.jpg", "scan-2.png"], params: { pageSize: "a4" } },
    run: async (files, opts) => {
      const images = files.map((f) => {
        const b = f.bytes;
        if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { bytes: b, type: "jpg" as const };
        if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return { bytes: b, type: "png" as const };
        throw new ApiError("invalid_file", `"${f.name}" is not a JPG or PNG image.`);
      });
      return pdfFile("images", "", await pdf.imagesToPdf(images, opts));
    },
  }),
  op({
    id: "pdf/text",
    tool: "pdf_to_text",
    summary: `The text of each page, for PDFs that contain real text (up to ${API_LIMITS.maxTextPages} pages). Scanned pages come back empty: there is no OCR.`,
    files: PDF_IN,
    params: z.object({}),
    returns: "json",
    example: { files: ["report.pdf"] },
    run: async ([file]) => {
      const pages = await pdfText(file!.bytes);
      return json({ pageCount: pages.length, pages, hasText: pages.some(Boolean) });
    },
  }),
  op({
    id: "data/csv-to-json",
    tool: "csv_to_json",
    summary: "CSV or TSV to an array of objects, using the first row as keys. The separator is detected.",
    files: TEXT_IN,
    params: z.object({ text: textParam }),
    returns: "json",
    example: { params: { text: "name,city\nAnna,Yerevan\nBen,Gyumri" } },
    run: async (files, { text }) => {
      const input = textInput(files, text);
      const table = parseCsv(input);
      checkTable(table.length, table[0]?.length ?? 0);
      return json({ rows: JSON.parse(csvToJson(input)) });
    },
  }),
  op({
    id: "data/json-to-csv",
    tool: "json_to_csv",
    summary: "An array of objects to CSV.",
    files: TEXT_IN,
    params: z.object({ rows: z.array(z.record(z.string(), z.unknown())).max(100_000).optional().describe("The objects. Leave out if you send a .json file.") }),
    returns: "json",
    example: { params: { rows: [{ name: "Anna", city: "Yerevan" }, { name: "Ben", city: "Gyumri" }] } },
    run: async (files, { rows }) => {
      const input = rows ? JSON.stringify(rows) : textInput(files, undefined);
      let data: unknown;
      try {
        data = JSON.parse(input);
      } catch {
        throw new ApiError("invalid_file", "This file isn't valid JSON.");
      }
      if (!Array.isArray(data) || data.some((r) => typeof r !== "object" || r === null || Array.isArray(r))) throw bad("JSON to CSV needs an array of objects.");
      const keys = new Set<string>();
      for (const row of data as object[]) for (const k of Object.keys(row)) if (keys.add(k).size > 1000) checkTable(data.length, keys.size);
      checkTable(data.length, keys.size);
      return json({ csv: jsonToCsv(input) });
    },
  }),
  op({
    id: "data/xlsx-to-json",
    tool: "xlsx_to_json",
    summary: "Every sheet of an .xlsx file as rows of displayed values (formula results, not formulas).",
    files: { min: 1, max: 1, accept: "xlsx" },
    params: z.object({}),
    returns: "json",
    example: { files: ["sales.xlsx"] },
    run: async ([file]) => {
      await checkZipSize(file!.bytes);
      try {
        return json({ sheets: await readWorkbook(new Uint8Array(file!.bytes).buffer) });
      } catch (err) {
        throw new ApiError("invalid_file", (err as Error).message);
      }
    },
  }),
  op({
    id: "data/rtf-to-text",
    tool: "rtf_to_text",
    summary: "Plain text of an RTF document.",
    files: TEXT_IN,
    params: z.object({ text: textParam }),
    returns: "json",
    example: { params: { text: "{\\rtf1\\ansi Hello \\b world\\b0 .}" } },
    run: async (files, { text }) => {
      const input = textInput(files, text);
      if (!input.trimStart().startsWith("{\\rtf")) throw new ApiError("invalid_file", "This isn't an RTF document.");
      return json({ text: rtfToText(input) });
    },
  }),
  op({
    id: "data/html-to-markdown",
    tool: "html_to_markdown",
    summary: "HTML to Markdown, with tables.",
    files: TEXT_IN,
    params: z.object({ text: textParam }),
    returns: "json",
    example: { params: { text: "<h1>Title</h1><p>Some <strong>bold</strong> text.</p>" } },
    run: async (files, { text }) => json({ markdown: await htmlToMarkdown(textInput(files, text)) }),
  }),
  op({
    id: "data/markdown-to-html",
    tool: "markdown_to_html",
    summary: "Markdown to an HTML fragment. Raw HTML inside the Markdown is escaped, and only web, mail and relative links are kept.",
    files: TEXT_IN,
    params: z.object({ text: textParam }),
    returns: "json",
    example: { params: { text: "# Title\n\nSome **bold** text." } },
    run: async (files, { text }) => json({ html: safeMarkdownToHtml(textInput(files, text)) }),
  }),
  op({
    id: "cv/parse",
    tool: "cv_parse",
    summary: "Turn the plain text of a CV (English, Armenian or Russian headings) into structured fields. Rule-based, not AI: check the result.",
    files: null,
    params: z.object({ text: z.string().min(1).max(API_LIMITS.maxCvChars) }),
    returns: "json",
    example: { params: { text: SAMPLE_CV } },
    run: async (_files, { text }) => json({ cv: parseCvText(text) }),
  }),
  op({
    id: "cv/ats-check",
    tool: "cv_ats_check",
    summary: "Score from 0 to 100 for how well screening programs can read a CV, with each check. An estimate: employers' filters differ.",
    files: null,
    params: z.object(cvParams),
    returns: "json",
    example: { params: { text: SAMPLE_CV } },
    run: async (_files, { cv, text }) => json({ ...readability(toCv(cv, text)) }),
  }),
  op({
    id: "cv/job-match",
    tool: "cv_job_match",
    summary: "Compare a CV with a job advert: which of the advert's keywords the CV has or lacks, and a pass / maybe / fail estimate.",
    files: null,
    params: z.object({ ...cvParams, jobDescription: z.string().min(20).max(20_000) }),
    returns: "json",
    example: { params: { text: SAMPLE_CV, jobDescription: "We need a React developer who writes TypeScript, tests the code and knows CSS and Docker." } },
    run: async (_files, { cv, text, jobDescription }) => {
      const data = toCv(cv, text);
      const match = matchJob(data, jobDescription);
      const read = readability(data).score;
      return json({ keywordScore: match.score, found: match.found, missing: match.missing, readabilityScore: read, verdict: jobVerdict(read, match.score) });
    },
  }),
];

export const findOperation = (id: string) => OPERATIONS.find((o) => o.id === id);
export const findTool = (name: string) => OPERATIONS.find((o) => o.tool === name);
