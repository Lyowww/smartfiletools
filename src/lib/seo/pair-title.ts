import { fmt } from "@/i18n/dictionaries";
import type { Format } from "@/lib/convert/registry";
import { FORMAT_INFO } from "@/lib/convert/registry";

/** What people type into a search box: "PDF to Word", not "PDF to DOCX". Only used in the title. */
const SEARCH_NAME: Partial<Record<Format, string>> = { docx: "Word", xlsx: "Excel", pptx: "PowerPoint" };

/** Title for a conversion page, using the everyday name when it still fits in 60 characters. */
export function pairTitle(template: string, from: Format, to: Format): string {
  const plain = fmt(template, { a: FORMAT_INFO[from].label, b: FORMAT_INFO[to].label });
  const named = fmt(template, { a: SEARCH_NAME[from] ?? FORMAT_INFO[from].label, b: SEARCH_NAME[to] ?? FORMAT_INFO[to].label });
  return named.length <= 60 ? named : plain;
}
