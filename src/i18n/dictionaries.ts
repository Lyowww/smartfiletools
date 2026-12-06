import type { Locale } from "./config";
import en, { type Dict } from "./dict/en";
import hy from "./dict/hy";
import ru from "./dict/ru";

export type { Dict };
const DICTS: Record<Locale, Dict> = { en, hy, ru };
export const getDict = (locale: Locale): Dict => DICTS[locale];

/** Fill {placeholders}: fmt("Convert {a}", { a: "PDF" }). */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_m, k: string) => String(vars[k] ?? `{${k}}`));
}
