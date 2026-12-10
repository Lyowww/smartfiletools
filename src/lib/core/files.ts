/**
 * File validation and naming helpers. Framework-free; safe for browser and server.
 */

export type FileKind = "pdf" | "image" | "text" | "csv" | "docx" | "xlsx" | "pptx" | "rtf" | "subs" | "unknown";

export interface FileTypeSpec {
  kind: FileKind;
  extensions: readonly string[];
  mimeTypes: readonly string[];
}

export const FILE_TYPES: Record<Exclude<FileKind, "unknown">, FileTypeSpec> = {
  pdf: { kind: "pdf", extensions: ["pdf"], mimeTypes: ["application/pdf"] },
  image: {
    kind: "image",
    extensions: ["jpg", "jpeg", "png", "webp", "gif", "bmp", "avif"],
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/gif", "image/bmp", "image/avif"],
  },
  text: {
    kind: "text",
    extensions: ["txt", "md", "markdown", "json", "html", "htm", "svg"],
    mimeTypes: ["text/plain", "text/markdown", "application/json", "text/html", "image/svg+xml"],
  },
  csv: { kind: "csv", extensions: ["csv", "tsv"], mimeTypes: ["text/csv", "text/tab-separated-values", "application/vnd.ms-excel"] },
  subs: { kind: "subs", extensions: ["srt", "vtt"], mimeTypes: ["application/x-subrip", "text/vtt"] },
  rtf: { kind: "rtf", extensions: ["rtf"], mimeTypes: ["application/rtf", "text/rtf"] },
  docx: {
    kind: "docx",
    extensions: ["docx"],
    mimeTypes: ["application/vnd.openxmlformats-officedocument.wordprocessingml.document"],
  },
  xlsx: {
    kind: "xlsx",
    extensions: ["xlsx"],
    mimeTypes: ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  },
  pptx: {
    kind: "pptx",
    extensions: ["pptx"],
    mimeTypes: ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
  },
};

export function extensionOf(name: string): string {
  const base = name.split(/[\\/]/).pop() ?? "";
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
}

export function kindFromName(name: string): FileKind {
  const ext = extensionOf(name);
  for (const spec of Object.values(FILE_TYPES)) {
    if (spec.extensions.includes(ext)) return spec.kind;
  }
  return "unknown";
}

/** Detect a file kind from its first bytes. Returns "unknown" when no signature matches. */
export function sniffKind(bytes: Uint8Array): FileKind {
  const b = bytes;
  const starts = (...sig: number[]) => sig.every((v, i) => b[i] === v);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return "pdf"; // %PDF-
  if (starts(0xff, 0xd8, 0xff)) return "image"; // JPEG
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "image"; // PNG
  if (starts(0x52, 0x49, 0x46, 0x46) && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) {
    return "image"; // RIFF....WEBP
  }
  if (starts(0x47, 0x49, 0x46, 0x38)) return "image"; // GIF8
  if (starts(0x42, 0x4d)) return "image"; // BM (bitmap)
  if (b[4] === 0x66 && b[5] === 0x74 && b[6] === 0x79 && b[7] === 0x70 && b[8] === 0x61 && b[9] === 0x76 && b[10] === 0x69) return "image"; // ftypavi(f|s)
  if (starts(0x7b, 0x5c, 0x72, 0x74, 0x66)) return "rtf"; // {\rtf
  if (starts(0x50, 0x4b, 0x03, 0x04)) return "docx"; // ZIP container (docx/xlsx/pptx) – refined by extension
  return "unknown";
}

export interface ValidationOptions {
  accept: readonly FileKind[];
  maxBytes: number;
}

export type ValidationResult =
  | { ok: true; kind: FileKind }
  | { ok: false; code: "too_large" | "unsupported_type" | "content_mismatch" | "empty"; message: string };

const ZIP_KINDS: readonly FileKind[] = ["docx", "xlsx", "pptx"];
const TEXTUAL_KINDS: readonly FileKind[] = ["text", "csv", "subs"];

/**
 * Validate by extension, size and (when bytes are given) magic bytes.
 * Text-like formats have no signature, so they are checked for binary NUL bytes instead.
 */
export function validateFile(
  file: { name: string; size: number },
  opts: ValidationOptions,
  head?: Uint8Array,
): ValidationResult {
  if (file.size === 0) return { ok: false, code: "empty", message: "This file is empty." };
  if (file.size > opts.maxBytes) {
    return {
      ok: false,
      code: "too_large",
      message: `File is ${formatBytes(file.size)}; the limit on your plan is ${formatBytes(opts.maxBytes)}.`,
    };
  }
  const kind = kindFromName(file.name);
  if (kind === "unknown" || !opts.accept.includes(kind)) {
    return { ok: false, code: "unsupported_type", message: "This file type isn't supported by this tool." };
  }
  if (head && head.length > 0) {
    if (TEXTUAL_KINDS.includes(kind)) {
      if (head.includes(0)) {
        return { ok: false, code: "content_mismatch", message: "The file doesn't look like plain text." };
      }
    } else {
      const sniffed = sniffKind(head);
      const matches = ZIP_KINDS.includes(kind) ? sniffed === "docx" : sniffed === kind;
      if (!matches) {
        return { ok: false, code: "content_mismatch", message: "The file content doesn't match its extension." };
      }
    }
  }
  return { ok: true, kind };
}

/** Produce a filesystem- and header-safe file name. Never returns an empty string or a path. */
export function safeFileName(input: string, fallback = "file"): string {
  const base = (input.split(/[\\/]/).pop() ?? "").normalize("NFC");
  const cleaned = base
    .replace(/[\u0000-\u001f\u007f]/g, "")
    .replace(/[<>:"|?*#%&{}$!'`@=+]/g, "")
    .replace(/\s+/g, " ")
    .replace(/^\.+/, "")
    .trim();
  const limited = cleaned.length > 120 ? cleaned.slice(0, 120).trim() : cleaned;
  return limited.length > 0 ? limited : fallback;
}

/** Replace (or add) an extension. */
export function withExtension(name: string, ext: string): string {
  const safe = safeFileName(name);
  const dot = safe.lastIndexOf(".");
  const stem = dot > 0 ? safe.slice(0, dot) : safe;
  return `${stem}.${ext.replace(/^\./, "")}`;
}

/** Make repeated names distinct: "a.pdf", "a (2).pdf", "a (3).pdf". */
export function uniqueNames<T extends { name: string }>(items: T[]): T[] {
  const used = new Set<string>();
  return items.map((item) => {
    const dot = item.name.lastIndexOf(".");
    const stem = dot > 0 ? item.name.slice(0, dot) : item.name;
    const ext = dot > 0 ? item.name.slice(dot) : "";
    let name = item.name;
    for (let n = 2; used.has(name); n++) name = `${stem} (${n})${ext}`;
    used.add(name);
    return name === item.name ? item : { ...item, name };
  });
}

/** The EXIF orientation of a JPEG (1 = stored upright, which is also the answer when there is none). */
export function jpegOrientation(b: Uint8Array): number {
  if (b[0] !== 0xff || b[1] !== 0xd8) return 1;
  const v = new DataView(b.buffer, b.byteOffset, b.byteLength);
  let at = 2;
  while (at + 4 <= b.length && b[at] === 0xff) {
    const marker = b[at + 1]!;
    if (marker === 0xda) break; // picture data starts
    const length = v.getUint16(at + 2);
    // APP1 holding "Exif\0\0", then a TIFF header.
    if (marker === 0xe1 && at + 18 <= b.length && v.getUint32(at + 4) === 0x45786966) {
      const tiff = at + 10;
      const little = v.getUint16(tiff) === 0x4949;
      const dir = tiff + v.getUint32(tiff + 4, little);
      if (dir + 2 > b.length) break;
      const count = v.getUint16(dir, little);
      for (let i = 0; i < count; i++) {
        const entry = dir + 2 + i * 12;
        if (entry + 12 > b.length) break;
        if (v.getUint16(entry, little) === 0x0112) return v.getUint16(entry + 8, little) || 1;
      }
      break;
    }
    at += 2 + length;
  }
  return 1;
}

export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "-";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes / 1024;
  let i = 0;
  while (value >= 1024 && i < units.length - 1) {
    value /= 1024;
    i++;
  }
  return `${value >= 10 ? value.toFixed(0) : value.toFixed(1)} ${units[i]}`;
}

export const MB = 1024 * 1024;
