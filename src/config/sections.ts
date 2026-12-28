/**
 * The eight site sections: one list that the header menus, the All tools page, the footer and the tool
 * cards all read, so a tool can't appear in one place and be missing from another.
 */
import type { UiIcon } from "@/components/ui/icon";
import { FLAGS } from "@/config/flags";
import { cvUi } from "@/content/cv/ui";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { type SectionId, sectionStrings } from "@/i18n/sections";
import { localizeTool } from "@/i18n/tool-copy";
import { ARMENIAN_CV_PATH, CV_HUB_PATH } from "@/lib/cv/routes";
import { pairSlug, POPULAR_PAIRS } from "@/lib/convert/pairs";
import { ALL_TOOLS, PDF_TOOLS, type ToolEntry } from "@/lib/seo/tools";

export type { SectionId };

export interface SectionItem {
  href: string;
  label: string;
  short?: string;
  icon: UiIcon;
}

export interface Section {
  id: SectionId;
  name: string;
  /** Short name for the header. */
  navName: string;
  purpose: string;
  /** Colour of the section's icon tile: the only place colour is used. */
  color: string;
  icon: UiIcon;
  /** Where "See all" goes. */
  href: string;
  items: SectionItem[];
}

import { SECTION_COLORS } from "./section-colors";

export { SECTION_COLORS, sectionOfHref } from "./section-colors";

const enabled = (tool: ToolEntry) => !tool.flag || FLAGS[tool.flag];

function toolItem(id: string, locale: Locale): SectionItem | null {
  const base = ALL_TOOLS.find((t) => t.id === id);
  if (!base || !enabled(base)) return null;
  const tool = localizeTool(base, locale);
  return { href: tool.href, label: tool.name, short: tool.short, icon: tool.icon };
}

export function sections(locale: Locale): Section[] {
  const s = sectionStrings(locale);
  const t = getDict(locale);
  const compact = <T,>(list: (T | null)[]) => list.filter((x): x is T => x !== null);
  const make = (id: SectionId, icon: UiIcon, href: string, items: (SectionItem | null)[]): Section => ({
    id, name: s.names[id], navName: s.nav[id], purpose: s.purposes[id], color: SECTION_COLORS[id], icon, href, items: compact(items),
  });

  return [
    make("pdf", "pdf", "/pdf", PDF_TOOLS.map((tool) => toolItem(tool.id, locale))),
    make("convert", "convert", "/convert", [
      ...POPULAR_PAIRS.slice(0, 8).map(([a, b]) => ({
        href: `/convert/${pairSlug(a, b)}`,
        label: `${t.formats[a].name} → ${t.formats[b].name}`,
        icon: "convert" as const,
      })),
      { href: "/convert", label: s.items.allConversions.label, short: s.items.allConversions.short, icon: "grid" },
    ]),
    make("ocr", "scan", "/ocr", [toolItem("image-to-text", locale), toolItem("armenian-ocr", locale), toolItem("file-translator", locale)]),
    make("ai", "sparkles", "/ai", [toolItem("ai-assistant", locale), toolItem("document-summarizer", locale), toolItem("exam-ai", locale)]),
    make("cv", "cv", CV_HUB_PATH, [
      toolItem("cv-builder", locale),
      // A separate page in English only; in Armenian and Russian the CV builder itself is that page.
      locale === "en" ? { href: ARMENIAN_CV_PATH, label: s.items.armenianCv.label, short: s.items.armenianCv.short, icon: "cv" } : null,
      { href: CV_HUB_PATH, label: cvUi(locale).hub, short: s.items.cvGuides.short, icon: "book" },
    ]),
    make("websites", "browser", "/websites", [
      { href: "/websites", label: s.items.websites.label, short: s.items.websites.short, icon: "browser" },
      { href: "/dashboard/websites", label: s.items.mySites.label, short: s.items.mySites.short, icon: "folder" },
    ]),
    make("workspace", "folder", "/workspace", [
      { href: "/workspace", label: s.items.files.label, short: s.items.files.short, icon: "folder" },
      { href: "/dashboard", label: s.items.dashboard.label, short: s.items.dashboard.short, icon: "home" },
      FLAGS.office ? toolItem("office", locale) : null,
    ]),
    make("developers", "code", "/developers", [
      { href: "/developers", label: s.items.api.label, short: s.items.api.short, icon: "code" },
      { href: "/chrome-extension", label: s.items.extension.label, short: s.items.extension.short, icon: "puzzle" },
    ]),
  ];
}
