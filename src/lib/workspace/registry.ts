/**
 * Capability registry + content-based file detection for the workspace.
 * A format is only marked "full"/"partial" when the matching editor really can save a valid edited file.
 * Framework-free: safe for the browser and for tests.
 */
export type EditorId =
  "text" | "code" | "grid" | "slides" | "rich" | "doc" | "site" | "image" | "pdf" | "viewer";
export type Support = "full" | "partial" | "preview" | "unsupported";

export interface Capability {
  ext: string;
  label: string;
  editor: EditorId;
  support: Support;
  /** Extensions this file can be exported/converted to from the workspace. */
  exports: string[];
  /** Honest limitation shown to the user. */
  note?: string;
}

const cap = (
  ext: string,
  label: string,
  editor: EditorId,
  support: Support,
  exports: string[] = [],
  note?: string,
): Capability => ({ ext, label, editor, support, exports, note });

const CODE_LANGS: [string, string][] = [
  ["jsonc", "JSON with comments"],
  ["css", "CSS"],
  ["scss", "SCSS"],
  ["js", "JavaScript"],
  ["mjs", "JavaScript module"],
  ["jsx", "JSX"],
  ["ts", "TypeScript"],
  ["tsx", "TSX"],
  ["py", "Python"],
  ["sql", "SQL"],
  ["php", "PHP"],
  ["java", "Java"],
  ["c", "C"],
  ["h", "C header"],
  ["cpp", "C++"],
  ["cs", "C#"],
  ["go", "Go"],
  ["rs", "Rust"],
  ["sh", "Shell script"],
  ["bash", "Shell script"],
  ["env", "Environment file"],
  ["ini", "INI"],
  ["toml", "TOML"],
  ["rb", "Ruby"],
  ["kt", "Kotlin"],
  ["swift", "Swift"],
  ["dart", "Dart"],
  ["conf", "Config file"],
  ["cfg", "Config file"],
];

const TEXTY: [string, string][] = [
  ["txt", "Plain text"],
  ["md", "Markdown"],
  ["json", "JSON"],
  ["xml", "XML"],
  ["srt", "SubRip subtitles"],
  ["vtt", "WebVTT subtitles"],
  ["yaml", "YAML"],
  ["yml", "YAML"],
  ["log", "Log file"],
  ["rtf", "Rich Text"],
];

export const CAPABILITIES: Record<string, Capability> = Object.fromEntries(
  [
    ...TEXTY.map(([e, l]) =>
      cap(
        e,
        l,
        e === "rtf" ? "text" : "code",
        "full",
        e === "rtf" ? ["txt"] : [],
        e === "rtf"
          ? "Edited as plain text; RTF styling is not preserved."
          : e === "json"
            ? "Validated before saving; tree view and formatting available."
            : undefined,
      ),
    ),
    ...CODE_LANGS.map(([e, l]) =>
      cap(
        e,
        l,
        "code",
        "full",
        [],
        "Source editing with syntax highlighting. Code is never executed.",
      ),
    ),
    cap(
      "html",
      "Web page",
      "site",
      "full",
      ["txt", "md"],
      "Visual website builder: templates, components, layers, live styling, custom CSS/JS and HTML/CSS/JS export. Scripts are kept in the file but never run inside the editor.",
    ),
    cap(
      "htm",
      "Web page",
      "site",
      "full",
      ["txt", "md"],
      "Visual website builder: templates, components, layers, live styling, custom CSS/JS and HTML/CSS/JS export. Scripts are kept in the file but never run inside the editor.",
    ),
    cap(
      "docx",
      "Word document",
      "doc",
      "full",
      ["html", "txt", "md"],
      "Word-style editor: fonts, sizes, colours, lists, tables, images, links, find & replace, page setup, header/footer and page numbers. Headers/footers, comments, tracked changes and complex page layout in the original file are not carried over.",
    ),
    cap("csv", "CSV table", "grid", "full", ["tsv", "xlsx"]),
    cap("tsv", "TSV table", "grid", "full", ["csv", "xlsx"]),
    cap(
      "xlsx",
      "Excel workbook",
      "grid",
      "partial",
      ["csv", "tsv"],
      "Real spreadsheet engine: formulas, multiple sheets, formatting, merged cells, freeze panes, filter, sort, find & replace. Charts, images, conditional formatting, data validation and comments are not saved yet.",
    ),
    cap(
      "pptx",
      "PowerPoint presentation",
      "slides",
      "partial",
      [],
      "Slide editor: text boxes, shapes, pictures, tables, layouts, themes, backgrounds, speaker notes and present mode. Animations, transitions, charts, SmartArt and per-word formatting inside one text box are not carried over.",
    ),
    cap(
      "pdf",
      "PDF",
      "pdf",
      "partial",
      [],
      "Adds text, cover boxes and highlights, rotates, deletes and reorders pages. It cannot edit the PDF's existing text.",
    ),
    ...["png", "jpg", "jpeg", "webp"].map((e) =>
      cap(e, e.toUpperCase(), "image", "full", ["png", "jpg", "webp"]),
    ),
    ...["gif", "bmp", "avif", "svg"].map((e) =>
      cap(
        e,
        e.toUpperCase(),
        "image",
        "partial",
        ["png"],
        "Edited as a flat image and saved as PNG (animation and vector data are lost).",
      ),
    ),
    ...["mp3", "wav", "ogg", "m4a", "mp4", "webm", "mov"].map((e) =>
      cap(e, e.toUpperCase(), "viewer", "preview", [], "Playback only."),
    ),
    cap(
      "zip",
      "ZIP archive",
      "viewer",
      "preview",
      [],
      "Safe listing only; extraction is not available yet.",
    ),
  ].map((c) => [c.ext, c]),
);

export const NEW_FILE_TYPES = [
  "txt",
  "md",
  "json",
  "csv",
  "html",
  "docx",
  "xlsx",
  "pptx",
] as const;

export const extOf = (name: string) =>
  name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
export const capabilityFor = (ext: string): Capability =>
  CAPABILITIES[ext] ??
  cap(
    ext,
    ext ? ext.toUpperCase() : "File",
    "viewer",
    "unsupported",
    [],
    "No editor or preview is available for this format.",
  );

export type Sniffed =
  | "pdf"
  | "png"
  | "jpg"
  | "gif"
  | "webp"
  | "bmp"
  | "zip"
  | "ole"
  | "text"
  | "binary";

const startsWith = (b: Uint8Array, sig: number[], at = 0) =>
  sig.every((v, i) => b[at + i] === v);

/** Identify content from magic bytes (first ~4 KB). */
export function sniff(head: Uint8Array): Sniffed {
  if (startsWith(head, [0x25, 0x50, 0x44, 0x46])) return "pdf";
  if (startsWith(head, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (startsWith(head, [0xff, 0xd8, 0xff])) return "jpg";
  if (startsWith(head, [0x47, 0x49, 0x46, 0x38])) return "gif";
  if (
    startsWith(head, [0x52, 0x49, 0x46, 0x46]) &&
    startsWith(head, [0x57, 0x45, 0x42, 0x50], 8)
  )
    return "webp";
  if (startsWith(head, [0x42, 0x4d])) return "bmp";
  if (
    startsWith(head, [0x50, 0x4b, 0x03, 0x04]) ||
    startsWith(head, [0x50, 0x4b, 0x05, 0x06])
  )
    return "zip";
  if (startsWith(head, [0xd0, 0xcf, 0x11, 0xe0])) return "ole";
  const n = Math.min(head.length, 4096);
  for (let i = 0; i < n; i++) if (head[i] === 0) return "binary";
  try {
    new TextDecoder("utf-8", { fatal: true }).decode(head.slice(0, n));
    return "text";
  } catch {
    // A truncated multi-byte sequence at the cut is fine; anything else is binary.
    return n < head.length ? "text" : "binary";
  }
}

export interface Detection {
  /** Extension to treat the file as (content wins over the filename when they disagree). */
  ext: string;
  sniffed: Sniffed;
  /** The filename's extension doesn't match the content. */
  mismatch: boolean;
  capability: Capability;
}

const SNIFF_EXT: Partial<Record<Sniffed, string[]>> = {
  pdf: ["pdf"],
  png: ["png"],
  jpg: ["jpg", "jpeg"],
  gif: ["gif"],
  webp: ["webp"],
  bmp: ["bmp"],
};
const OOXML = ["docx", "xlsx", "pptx"];

/** Decide the real type of an uploaded file. `zipEntries` (optional) lets us tell DOCX/XLSX/PPTX from a plain ZIP. */
export function detect(
  name: string,
  head: Uint8Array,
  zipEntries?: string[],
): Detection {
  const claimed = extOf(name);
  const sniffed = sniff(head);
  let ext = claimed;
  let mismatch = false;

  if (sniffed === "zip") {
    const kind = zipEntries?.some((e) => e.startsWith("word/"))
      ? "docx"
      : zipEntries?.some((e) => e.startsWith("xl/"))
        ? "xlsx"
        : zipEntries?.some((e) => e.startsWith("ppt/"))
          ? "pptx"
          : "zip";
    ext = kind;
    mismatch = claimed !== kind;
  } else if (SNIFF_EXT[sniffed]) {
    const ok = SNIFF_EXT[sniffed]!;
    if (!ok.includes(claimed)) {
      ext = ok[0]!;
      mismatch = true;
    }
  } else if (sniffed === "text") {
    if (
      !CAPABILITIES[claimed] ||
      [
        "pdf",
        "png",
        "jpg",
        "jpeg",
        "gif",
        "webp",
        "bmp",
        "zip",
        "docx",
        "xlsx",
        "pptx",
        "mp3",
        "wav",
        "mp4",
      ].includes(claimed)
    ) {
      ext = "txt";
      mismatch = claimed !== "txt";
    }
  } else if (sniffed === "binary" || sniffed === "ole") {
    // Binary content: never open it in a text-based editor, whatever the name says.
    if (
      capabilityFor(claimed).editor === "text" ||
      capabilityFor(claimed).editor === "code" ||
      capabilityFor(claimed).editor === "rich" ||
      capabilityFor(claimed).editor === "doc" ||
      capabilityFor(claimed).editor === "site" ||
      capabilityFor(claimed).editor === "grid"
    ) {
      ext = "bin";
      mismatch = true;
    } else if (OOXML.includes(claimed) && sniffed === "ole") {
      ext = "bin";
      mismatch = true;
    }
  }
  return { ext, sniffed, mismatch, capability: capabilityFor(ext) };
}

export const safeName = (name: string) =>
  name
    .replace(/[\\/:*?"<>|\u0000-\u001f]+/g, "_")
    .replace(/^\.+/, "")
    .slice(0, 120) || "file";
