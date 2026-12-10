/**
 * Conversion capability matrix. Everything listed here runs in the browser: sources are decoded into
 * one of four "hubs" (document HTML, table rows, raster image, PDF) and then emitted in the target format,
 * so any source in a hub can reach any target that hub supports.
 */
export type Format =
  | "pdf" | "docx" | "pptx" | "xlsx"
  | "txt" | "rtf" | "md" | "html"
  | "csv" | "tsv" | "json"
  | "jpg" | "png" | "webp" | "gif" | "bmp" | "avif" | "svg";

export type FormatGroup = "document" | "spreadsheet" | "presentation" | "web" | "data" | "image";

export type ConversionStatus = "available" | "requires_office_server" | "planned";

export interface Conversion {
  from: Format;
  to: Format;
  status: ConversionStatus;
  runtime: "browser" | "office_server";
  note?: NoteKey;
}

export const FORMAT_INFO: Record<Format, { label: string; group: FormatGroup; blurb: string }> = {
  pdf: { label: "PDF", group: "document", blurb: "Portable document" },
  docx: { label: "DOCX", group: "document", blurb: "Word document" },
  txt: { label: "TXT", group: "document", blurb: "Plain text" },
  rtf: { label: "RTF", group: "document", blurb: "Rich text" },
  md: { label: "MD", group: "document", blurb: "Markdown" },
  html: { label: "HTML", group: "web", blurb: "Web page" },
  pptx: { label: "PPTX", group: "presentation", blurb: "PowerPoint slides" },
  xlsx: { label: "XLSX", group: "spreadsheet", blurb: "Excel workbook" },
  csv: { label: "CSV", group: "spreadsheet", blurb: "Comma-separated table" },
  tsv: { label: "TSV", group: "spreadsheet", blurb: "Tab-separated table" },
  json: { label: "JSON", group: "data", blurb: "Structured data" },
  jpg: { label: "JPG", group: "image", blurb: "Photo" },
  png: { label: "PNG", group: "image", blurb: "Lossless image" },
  webp: { label: "WEBP", group: "image", blurb: "Modern web image" },
  gif: { label: "GIF", group: "image", blurb: "Animated image (first frame)" },
  bmp: { label: "BMP", group: "image", blurb: "Bitmap" },
  avif: { label: "AVIF", group: "image", blurb: "Next-gen image" },
  svg: { label: "SVG", group: "image", blurb: "Vector image" },
};

/** Most files the converter takes in one go. */
export const MAX_BATCH = 10;

export const ALL_FORMATS = Object.keys(FORMAT_INFO) as Format[];

export const GROUP_LABEL: Record<FormatGroup, string> = {
  document: "Documents",
  presentation: "Presentations",
  spreadsheet: "Spreadsheets",
  web: "Web",
  data: "Data",
  image: "Images",
};

const DOC_SRC: Format[] = ["docx", "md", "html", "txt", "rtf", "pptx"];
const DOC_OUT: Format[] = ["pdf", "docx", "txt", "md", "html", "rtf", "pptx", "png", "jpg"];
const TABLE_SRC: Format[] = ["csv", "tsv", "json", "xlsx"];
const TABLE_OUT: Format[] = ["csv", "tsv", "json", "xlsx", "html", "md", "txt", "docx", "pdf", "pptx", "rtf"];
const IMG_SRC: Format[] = ["jpg", "png", "webp", "gif", "bmp", "avif", "svg"];
const IMG_OUT: Format[] = ["jpg", "png", "webp", "bmp", "svg", "pdf", "docx", "pptx", "html"];
const PDF_OUT: Format[] = ["png", "jpg", "webp", "bmp", "txt", "md", "html", "docx", "rtf", "pptx"];

export type NoteKey = "pdfText" | "pdfHtml" | "pdfDocx" | "pdfPptx" | "rtfTxt" | "jsonTable" | "svgPng" | "gifFrame" | "embedSvg" | "pagesPicture";

const NOTES: Partial<Record<string, NoteKey>> = {
  "pdf>txt": "pdfText",
  "pdf>md": "pdfText",
  "pdf>html": "pdfHtml",
  "pdf>rtf": "pdfText",
  "pdf>docx": "pdfDocx",
  "pdf>pptx": "pdfPptx",
  "rtf>txt": "rtfTxt",
  "json>csv": "jsonTable",
  "json>xlsx": "jsonTable",
  "json>tsv": "jsonTable",
  "svg>png": "svgPng",
  "gif>png": "gifFrame",
  "png>svg": "embedSvg",
  "jpg>svg": "embedSvg",
};

const DOC_TO_PAGES_NOTE: NoteKey = "pagesPicture";

function build(from: Format[], to: Format[], extraNote?: (f: Format, t: Format) => NoteKey | undefined): Conversion[] {
  return from.flatMap((f) =>
    to
      .filter((t) => t !== f)
      .map((t): Conversion => ({ from: f, to: t, status: "available", runtime: "browser", note: NOTES[`${f}>${t}`] ?? extraNote?.(f, t) })),
  );
}

const seen = new Set<string>();
export const CONVERSIONS: readonly Conversion[] = [
  ...build(DOC_SRC, DOC_OUT, (_f, t) => (t === "pdf" ? DOC_TO_PAGES_NOTE : undefined)),
  ...build(TABLE_SRC, TABLE_OUT, (_f, t) => (t === "pdf" ? DOC_TO_PAGES_NOTE : undefined)),
  ...build(IMG_SRC, IMG_OUT),
  ...build(["pdf"], PDF_OUT),
].filter((c) => {
  const k = `${c.from}>${c.to}`;
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

export function findConversion(from: Format, to: Format): Conversion | undefined {
  return CONVERSIONS.find((c) => c.from === from && c.to === to);
}

export function availableTargets(from: Format, opts: { officeServer?: boolean } = {}): Format[] {
  return CONVERSIONS.filter(
    (c) => c.from === from && (c.status === "available" || (opts.officeServer && c.status === "requires_office_server")),
  ).map((c) => c.to);
}

export function formatFromName(name: string): Format | null {
  let ext = name.split(".").pop()?.toLowerCase();
  if (ext === "jpeg" || ext === "jpe") ext = "jpg";
  if (ext === "htm") ext = "html";
  if (ext === "markdown") ext = "md";
  return ALL_FORMATS.includes(ext as Format) ? (ext as Format) : null;
}
