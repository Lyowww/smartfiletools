/**
 * Parse human page selections like "1-3, 5, 8-" into zero-based page indices.
 * Pages are 1-based in user input. "8-" means page 8 to the end, "-3" means 1 to 3.
 */
export type RangeParseResult = { ok: true; pages: number[] } | { ok: false; message: string };

export function parsePageRanges(input: string, pageCount: number, opts: { allowDuplicates?: boolean } = {}): RangeParseResult {
  const text = input.trim();
  if (!text) return { ok: false, message: "Enter at least one page or range." };
  if (pageCount < 1) return { ok: false, message: "The document has no pages." };

  const pages: number[] = [];
  for (const rawPart of text.split(",")) {
    const part = rawPart.trim();
    if (!part) continue;
    const m = /^(\d*)\s*-\s*(\d*)$/.exec(part);
    let start: number;
    let end: number;
    if (m) {
      start = m[1] ? Number(m[1]) : 1;
      end = m[2] ? Number(m[2]) : pageCount;
      if (!m[1] && !m[2]) return { ok: false, message: `"${part}" is not a valid range.` };
    } else if (/^\d+$/.test(part)) {
      start = end = Number(part);
    } else {
      return { ok: false, message: `"${part}" is not a page number or range.` };
    }
    if (start < 1 || end < 1 || start > pageCount || end > pageCount) {
      return { ok: false, message: `"${part}" is outside 1–${pageCount}.` };
    }
    const step = start <= end ? 1 : -1;
    for (let p = start; step > 0 ? p <= end : p >= end; p += step) pages.push(p - 1);
  }
  if (pages.length === 0) return { ok: false, message: "Enter at least one page or range." };
  return { ok: true, pages: opts.allowDuplicates ? pages : [...new Set(pages)] };
}

/** Split a document into chunks of `size` pages: [[0,1],[2,3],...]. */
export function chunkPages(pageCount: number, size: number): number[][] {
  const n = Math.max(1, Math.floor(size));
  const out: number[][] = [];
  for (let i = 0; i < pageCount; i += n) {
    out.push(Array.from({ length: Math.min(n, pageCount - i) }, (_, k) => i + k));
  }
  return out;
}
