import type { Locale } from "@/i18n/config";
import { sectionStrings } from "@/i18n/sections";
import { pageMetadata } from "@/lib/seo/meta";
import { TITLE_SUFFIX } from "@/lib/seo/pages";

/** Metadata for a section hub page (/ocr, /create, /websites). */
export function hubMetadata(id: "ocr" | "create" | "websites", locale: Locale) {
  const s = sectionStrings(locale).hubs[id];
  return pageMetadata({ locale, path: `/${id}`, title: s.title + TITLE_SUFFIX, description: s.description, absoluteTitle: true });
}
