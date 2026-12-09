/**
 * Passes one file from Fily to the page it opens, in memory only. Nothing is stored or uploaded, and the
 * hand-off is dropped if that page does not pick it up within two minutes.
 */
const TTL_MS = 2 * 60_000;

let pending: { file: File; path: string; at: number } | null = null;

/** `path` is the page's address without the language prefix, such as "/pdf/compress". */
export function setHandoff(file: File, path: string) {
  pending = { file, path, at: Date.now() };
}

export function takeHandoff(path: string): File | null {
  const p = pending;
  if (!p || p.path !== path) return null;
  pending = null;
  return Date.now() - p.at <= TTL_MS ? p.file : null;
}
