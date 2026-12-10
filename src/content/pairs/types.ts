import type { FactId, FaqId } from "@/lib/convert/pair-facts";

/** The copy that makes one conversion page different from the next. Placeholders: {a} source, {b} target. */
export interface PairCopy {
  useTitle: string;
  keptTitle: string;
  lostTitle: string;
  facts: Record<FactId, string>;
  /** Answers may also use {mb} (size limit per file) and {n} (files per batch). */
  faq: Record<FaqId, { q: string; a: string }>;
  /** When someone needs this exact conversion, keyed by slug ("pdf-to-docx"). */
  use: Record<string, string>;
}
