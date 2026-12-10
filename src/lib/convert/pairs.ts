import { ALL_FORMATS, CONVERSIONS, type Conversion, type Format } from "./registry";

/** "pdf-to-docx" ↔ { from: "pdf", to: "docx" }. These slugs are the URLs of the programmatic SEO pages. */
export const pairSlug = (from: Format, to: Format) => `${from}-to-${to}`;

export function parsePair(slug: string): Conversion | null {
  const m = /^([a-z0-9]+)-to-([a-z0-9]+)$/.exec(slug);
  if (!m) return null;
  return CONVERSIONS.find((c) => c.from === m[1] && c.to === m[2]) ?? null;
}

export const ALL_PAIRS: readonly Conversion[] = CONVERSIONS;

/** The conversions people search for most — used in the footer, home page and internal linking. */
export const POPULAR_PAIRS: [Format, Format][] = [
  ["pdf", "docx"], ["docx", "pdf"], ["jpg", "pdf"], ["pdf", "jpg"], ["png", "pdf"], ["pdf", "png"],
  ["xlsx", "pdf"], ["pptx", "pdf"], ["pdf", "txt"], ["webp", "png"], ["webp", "jpg"], ["png", "jpg"],
  ["html", "pdf"], ["md", "pdf"], ["csv", "xlsx"], ["xlsx", "csv"], ["json", "csv"], ["svg", "png"],
];

/**
 * Sibling conversions linked from a pair page. Each page links the ones that follow it in its group
 * (wrapping around), so every pair gets inbound links — not only the first few of each group.
 */
export function relatedPairs(from: Format, to: Format, limit = 6): { same: Conversion[]; target: Conversion[] } {
  const after = (group: Conversion[]) => {
    const i = group.findIndex((c) => c.from === from && c.to === to);
    return [...group.slice(i + 1), ...group.slice(0, Math.max(i, 0))].slice(0, limit);
  };
  return {
    same: after(CONVERSIONS.filter((c) => c.from === from)),
    target: after(CONVERSIONS.filter((c) => c.to === to)),
  };
}

export const formatList = ALL_FORMATS;
