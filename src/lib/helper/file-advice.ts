/**
 * What Fily offers for a file someone gives it: the real type (from the bytes, not the name), whether the
 * workspace can open it, which tools take it, and which formats it can become. Framework-free.
 */
import { availableTargets, formatFromName, type Format } from "@/lib/convert/registry";
import { extOf, type Detection } from "@/lib/workspace/registry";

export type FileNote = "legacy" | "unsupported" | "archive";

export interface FileAdvice {
  /** The real extension, which may differ from the one in the name. */
  ext: string;
  label: string;
  /** The name said one thing and the content another. */
  mismatch: boolean;
  /** "edit" opens an editor, "view" opens a preview, null cannot be opened in the workspace. */
  open: "edit" | "view" | null;
  /** Ids from the helper catalog. */
  tools: string[];
  /** Formats the converter can turn it into, best first. */
  converts: Format[];
  note?: FileNote;
}

const RASTER = ["png", "jpg", "jpeg", "webp", "gif", "bmp", "avif"];
const TEXT_LIKE = ["txt", "md", "json", "html", "htm"];
const TABLES = ["csv", "tsv", "xlsx"];

/** Tools in the order people most often want them. Each is a page whose drop zone takes the file. */
export function toolsFor(ext: string): string[] {
  if (ext === "pdf") return ["compress", "merge", "split", "extract", "rotate", "pdf-to-text", "ocr", "translate", "summarize"];
  if (RASTER.includes(ext)) return ["ocr", "images-to-pdf"];
  if (TEXT_LIKE.includes(ext)) return ["translate", "summarize"];
  if (ext === "docx" || ext === "pptx" || TABLES.includes(ext) || ext === "srt" || ext === "vtt") return ["translate"];
  return [];
}

const TARGET_ORDER: Format[] = ["pdf", "docx", "xlsx", "jpg", "png", "txt", "pptx", "html", "md", "csv", "webp"];

export function convertsFor(ext: string): Format[] {
  const from = formatFromName(`x.${ext}`);
  if (!from) return [];
  const targets = availableTargets(from);
  return [...TARGET_ORDER.filter((t) => targets.includes(t)), ...targets.filter((t) => !TARGET_ORDER.includes(t))].slice(0, 6);
}

export function adviseFile(d: Detection, claimedName: string): FileAdvice {
  const { ext, capability: c } = d;
  const open = c.support === "unsupported" ? null : c.editor === "viewer" ? "view" : "edit";
  let note: FileNote | undefined;
  if (d.sniffed === "ole" || ["doc", "xls", "ppt"].includes(extOf(claimedName))) note = "legacy";
  else if (ext === "zip") note = "archive";
  else if (open === null) note = "unsupported";
  return {
    ext,
    label: c.label,
    mismatch: d.mismatch,
    open,
    tools: toolsFor(ext),
    converts: convertsFor(ext),
    note,
  };
}

/** The name the file should carry so every tool recognises it, when the content disagrees with the extension. */
export function correctedName(name: string, d: Detection): string {
  if (!d.mismatch || d.ext === "bin" || d.ext === extOf(name)) return name;
  return `${name.replace(/\.[^.]*$/, "")}.${d.ext}`;
}
