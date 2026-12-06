/** Client-side translation driver: splits a file's segments into batches, calls /api/translate, rebuilds the file. */
import { extensionOf as extensionOfName, safeFileName } from "@/lib/core/files";
import { extractFile, hasLetters } from "./formats";
import { languageSuffix } from "./languages";

export const MAX_BATCH_CHARS = 1800;
export const MAX_BATCH_ITEMS = 30;
const MAX_PIECE = 3500;

export interface TranslateResult {
  name: string;
  blob: Blob;
  segments: number;
  flagged: number;
  untranslated: number;
  convertedTo?: string;
  extra?: { name: string; blob: Blob };
}

export interface TranslateOptions {
  signal?: AbortSignal;
  onProgress?: (done: number, total: number) => void;
  onRemaining?: (chars: number) => void;
  endpoint?: string;
  /** Short language code used in the output file name (defaults to a slug of the language name). */
  suffix?: string;
  /** Test seam. */
  fetchImpl?: typeof fetch;
}

export class TranslateError extends Error {
  constructor(message: string, readonly retryable = false) {
    super(message);
  }
}

/** Split text longer than `max` at sentence/line boundaries. */
export function splitLong(text: string, max = MAX_PIECE): string[] {
  if (text.length <= max) return [text];
  const parts = text.match(/[^.!?։。\n]+[.!?։。\n]*\s*/gu) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (let p of parts) {
    while (p.length > max) {
      if (cur) {
        out.push(cur);
        cur = "";
      }
      out.push(p.slice(0, max));
      p = p.slice(max);
    }
    if ((cur + p).length > max) {
      out.push(cur);
      cur = p;
    } else cur += p;
  }
  if (cur) out.push(cur);
  return out;
}

/** Group units into batches that respect the per-request limits. */
export function makeBatches(units: string[]): number[][] {
  const batches: number[][] = [];
  let cur: number[] = [];
  let size = 0;
  units.forEach((u, i) => {
    if (cur.length && (size + u.length > MAX_BATCH_CHARS || cur.length >= MAX_BATCH_ITEMS)) {
      batches.push(cur);
      cur = [];
      size = 0;
    }
    cur.push(i);
    size += u.length;
  });
  if (cur.length) batches.push(cur);
  return batches;
}

/** Keep the original leading/trailing whitespace around a translated, trimmed segment. */
export function withOriginalSpacing(original: string, translated: string): string {
  const lead = original.match(/^\s*/)![0];
  const trail = original.match(/\s*$/)![0];
  return lead + translated.trim() + trail;
}

async function callApi(items: string[], target: string, context: string[], hint: string, o: TranslateOptions) {
  const f = o.fetchImpl ?? fetch;
  let lastErr: unknown;
  for (let attempt = 0; attempt < 3; attempt++) {
    if (o.signal?.aborted) throw new DOMException("Aborted", "AbortError");
    try {
      const res = await f(o.endpoint ?? "/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items, target, context, hint }),
        signal: o.signal,
      });
      const body = (await res.json().catch(() => ({}))) as { items?: (string | null)[]; flagged?: number; remainingChars?: number; message?: string };
      if (res.ok && Array.isArray(body.items)) {
        if (typeof body.remainingChars === "number") o.onRemaining?.(body.remainingChars);
        return { items: body.items, flagged: body.flagged ?? 0 };
      }
      const msg = body.message ?? "Something went wrong.";
      // Daily limits / bad requests are final; temporary upstream trouble is retried.
      if (res.status === 502 || res.status === 504 || res.status === 500) throw new TranslateError(msg, true);
      throw new TranslateError(msg, false);
    } catch (err) {
      if ((err as Error).name === "AbortError") throw err;
      lastErr = err;
      const retryable = err instanceof TranslateError ? err.retryable : true;
      if (!retryable || attempt === 2) break;
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("Something went wrong.");
}

export function outputName(original: string, target: string, ext: string): string {
  const safe = safeFileName(original);
  const dot = safe.lastIndexOf(".");
  const stem = dot > 0 ? safe.slice(0, dot) : safe;
  return `${stem}.${languageSuffix(target)}.${ext}`;
}

export async function estimateChars(file: File): Promise<number> {
  const { segments } = await extractFile(file);
  return [...new Set(segments.map((x) => x.trim()))].reduce((n, x) => n + x.length, 0);
}

export async function translateFile(file: File, target: string, o: TranslateOptions = {}): Promise<TranslateResult> {
  const extracted = await extractFile(file);
  const { segments } = extracted;
  if (segments.length === 0) throw new TranslateError("No translatable text found.");

  // Identical segments are translated once.
  const uniq: string[] = [];
  const seen = new Map<string, number>();
  const ref: number[] = segments.map((s) => {
    const key = s.trim();
    let i = seen.get(key);
    if (i === undefined) {
      i = uniq.length;
      seen.set(key, i);
      uniq.push(key);
    }
    return i;
  });

  // Units = pieces sent to the API (long segments are split).
  const units: string[] = [];
  const pieceOf: number[][] = uniq.map((u) => {
    const ids: number[] = [];
    for (const p of splitLong(u)) {
      ids.push(units.length);
      units.push(p);
    }
    return ids;
  });

  const batches = makeBatches(units);
  const out: (string | null)[] = new Array(units.length).fill(null);
  let flagged = 0;
  o.onProgress?.(0, batches.length);
  for (let b = 0; b < batches.length; b++) {
    const ids = batches[b]!;
    const first = ids[0]!;
    const context = units.slice(Math.max(0, first - 3), first).map((c) => c.slice(-380));
    const res = await callApi(ids.map((i) => units[i]!), target, context, file.name.slice(0, 100), o);
    ids.forEach((id, k) => (out[id] = res.items[k] ?? null));
    flagged += res.flagged;
    o.onProgress?.(b + 1, batches.length);
  }

  let untranslated = 0;
  const uniqOut = uniq.map((src, i) => {
    const pieces = pieceOf[i]!.map((id) => out[id]);
    if (pieces.some((p) => p === null)) {
      untranslated++;
      return src;
    }
    return pieces.join(pieceOf[i]!.length > 1 ? " " : "");
  });
  const translated = segments.map((s, i) => {
    const t = uniqOut[ref[i]!]!;
    return hasLetters(t) || !hasLetters(s) ? withOriginalSpacing(s, t) : s;
  });

  const { blob, ext, extra } = await extracted.rebuild(translated);
  return { name: outputName(file.name, o.suffix ?? target, ext), blob, segments: segments.length, flagged, untranslated, convertedTo: ext === "docx" && extensionOfName(file.name) === "pdf" ? "docx" : undefined, extra: extra ? { name: outputName(file.name, o.suffix ?? target, extra.ext), blob: extra.blob } : undefined };
}
