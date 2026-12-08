/**
 * The free models the site uses, best first. Measured in December 2026 on document edits, spreadsheet
 * operations and Armenian translation. Everything here ends in ":free", so it never costs money.
 * Models in OPENROUTER_MODELS are added after these, as extra fallbacks, if they are free too.
 */
const ULTRA = "nvidia/nemotron-3-ultra-550b-a55b:free"; // passed every test, ~3 s
const SUPER = "nvidia/nemotron-3.5-super-vl:free"; // nearly as good, faster
const GEMMA_31 = "google/gemma-4-31b-it:free"; // strong with many languages, often busy
const GEMMA_26 = "google/gemma-4-26b-a4b-it:free";
const LIGHTNING = "nvidia/nemotron-3.5-lightning:free"; // weak; only so something answers when the rest are down

export const DEFAULT_MODELS = [ULTRA, SUPER, GEMMA_31, GEMMA_26, LIGHTNING];
export const DEFAULT_TRANSLATE_MODELS = [ULTRA, GEMMA_31, SUPER];

export function freeChain(preferred: readonly string[], extra: readonly string[]): string[] {
  return [...new Set([...preferred, ...extra.filter((m) => m.endsWith(":free"))])];
}
