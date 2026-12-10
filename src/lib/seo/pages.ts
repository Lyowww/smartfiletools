/**
 * Every indexable page of the site in one list: its address, how often it changes and, for each language,
 * the title, description and heading. The page files, the sitemap, the share images and the SEO tests all
 * read from here, so they can't drift apart.
 */
import { FLAGS } from "@/config/flags";
import { LOCALES, type Locale } from "@/i18n/config";
import { DEV_SECTIONS, devStrings } from "@/i18n/developers";
import { fmt, getDict } from "@/i18n/dictionaries";
import { localizeTool } from "@/i18n/tool-copy";
import { ALL_PAIRS, pairSlug } from "@/lib/convert/pairs";
import { FORMAT_INFO } from "@/lib/convert/registry";
import { TEMPLATES } from "@/lib/cv/templates";
import { ABOUT } from "@/content/about";
import { COMPARE_STRINGS, COMPETITORS, fill } from "@/content/compare";
import { EXTENSION } from "@/content/extension";
import { pairTitle } from "./pair-title";
import { ALL_TOOLS } from "./tools";

export type PageKind = "home" | "hub" | "tool" | "pair" | "template" | "docs" | "info";

export interface PageText {
  /** The full title as it appears in the browser tab and in search results. */
  title: string;
  description: string;
  /** The page's H1, also shown on its share image. */
  heading: string;
}

export interface SeoPage {
  path: string;
  kind: PageKind;
  priority: number;
  freq: "daily" | "weekly" | "monthly";
  /** When the page's content last changed in a way worth telling search engines (YYYY-MM-DD). */
  updated: string;
  text(locale: Locale): PageText;
}

/**
 * Bump a date when the copy or the tool of that group changes in a way a visitor would notice. A date that
 * moves on every build tells search engines nothing.
 */
export const UPDATED = {
  home: "2026-12-09",
  tools: "2026-12-09",
  converter: "2026-12-10",
  cv: "2026-12-09",
  developers: "2026-12-08",
  info: "2026-12-09",
} as const;

/** The title tail the layout appends to pages that don't set an absolute title. */
export const TITLE_SUFFIX = " · SmartFileTools";

function build(): SeoPage[] {
  const list: SeoPage[] = [];

  list.push({
    path: "/",
    kind: "home",
    priority: 1,
    freq: "weekly",
    updated: UPDATED.home,
    text: (locale) => {
      const t = getDict(locale);
      return { title: t.seo.homeTitle, description: t.seo.homeDescription, heading: `${t.home.h1a} ${t.home.h1b}` };
    },
  });

  list.push({
    path: "/pdf",
    kind: "hub",
    priority: 0.9,
    freq: "weekly",
    updated: UPDATED.tools,
    text: (locale) => {
      const t = getDict(locale);
      return { title: t.hubs.pdfTitle + TITLE_SUFFIX, description: t.hubs.pdfBody, heading: t.hubs.pdfTitle };
    },
  });

  const hrefs = new Set<string>(["/", "/pdf"]);
  for (const base of ALL_TOOLS) {
    if (!base.indexable || (base.flag && !FLAGS[base.flag]) || hrefs.has(base.href)) continue;
    hrefs.add(base.href);
    list.push({
      path: base.href,
      kind: "tool",
      priority: base.href === "/convert" ? 0.9 : 0.8,
      freq: base.href === "/convert" ? "weekly" : "monthly",
      updated: base.href === "/convert" ? UPDATED.converter : UPDATED.tools,
      text: (locale) => {
        const tool = localizeTool(base, locale);
        return { title: tool.metaTitle, description: tool.metaDescription, heading: tool.name };
      },
    });
  }

  for (const def of TEMPLATES) {
    list.push({
      path: `/cv-builder/templates/${def.id}`,
      kind: "template",
      priority: 0.7,
      freq: "monthly",
      updated: UPDATED.cv,
      text: (locale) => {
        const t = getDict(locale);
        return {
          title: fmt(t.cv.tplTitle, { name: def.name }),
          description: fmt(t.cv.tplDesc, { name: def.name }),
          heading: fmt(t.cv.tplTitle, { name: def.name }).split(/[:：՝]/)[0]!.trim(),
        };
      },
    });
  }

  for (const pair of ALL_PAIRS) {
    list.push({
      path: `/convert/${pairSlug(pair.from, pair.to)}`,
      kind: "pair",
      priority: 0.7,
      freq: "monthly",
      updated: UPDATED.converter,
      text: (locale) => {
        const t = getDict(locale);
        const v = { a: FORMAT_INFO[pair.from].label, b: FORMAT_INFO[pair.to].label };
        return { title: pairTitle(t.pair.title, pair.from, pair.to), description: fmt(t.pair.description, v), heading: fmt(t.pair.h1, v) };
      },
    });
  }

  list.push({
    path: "/developers",
    kind: "docs",
    priority: 0.7,
    freq: "monthly",
    updated: UPDATED.developers,
    text: (locale) => {
      const s = devStrings(locale);
      return { title: s.metaTitle, description: s.metaDescription, heading: s.metaTitle.split(/ · /)[0]! };
    },
  });
  for (const section of DEV_SECTIONS) {
    list.push({
      path: `/developers/${section}`,
      kind: "docs",
      priority: 0.6,
      freq: "monthly",
      updated: UPDATED.developers,
      text: (locale) => {
        const s = devStrings(locale).sections[section];
        return { title: `${s.title}${TITLE_SUFFIX}`, description: s.body, heading: s.title };
      },
    });
  }

  const info = (path: string, priority: number, text: SeoPage["text"]) => list.push({ path, kind: "info", priority, freq: "monthly", updated: UPDATED.info, text });
  info("/chrome-extension", 0.7, (l) => ({ title: EXTENSION[l].metaTitle, description: EXTENSION[l].metaDescription, heading: EXTENSION[l].title }));
  info("/about", 0.6, (l) => ({ title: ABOUT[l].metaTitle, description: ABOUT[l].metaDescription, heading: ABOUT[l].title }));
  info("/compare", 0.6, (l) => ({ title: COMPARE_STRINGS[l].hub.meta, description: COMPARE_STRINGS[l].hub.metaDesc, heading: COMPARE_STRINGS[l].hub.title }));
  for (const c of COMPETITORS) {
    const v = { c: c.name, site: c.site };
    info(`/compare/${c.compareSlug}`, 0.6, (l) => ({ title: fill(COMPARE_STRINGS[l].vs.meta, v), description: fill(COMPARE_STRINGS[l].vs.metaDesc, v), heading: fill(COMPARE_STRINGS[l].vs.title, v) }));
    if (c.alternativeSlug) info(`/alternatives/${c.alternativeSlug}`, 0.6, (l) => ({ title: fill(COMPARE_STRINGS[l].alt.meta, v), description: fill(COMPARE_STRINGS[l].alt.metaDesc, v), heading: fill(COMPARE_STRINGS[l].alt.title, v) }));
  }
  info("/armenian-ocr-comparison", 0.7, (l) => ({ title: COMPARE_STRINGS[l].ocr.meta, description: COMPARE_STRINGS[l].ocr.metaDesc, heading: COMPARE_STRINGS[l].ocr.title }));

  list.push({
    path: "/pricing",
    kind: "info",
    priority: 0.5,
    freq: "monthly",
    updated: UPDATED.info,
    text: (locale) => {
      const t = getDict(locale);
      return { title: `${t.pricing.title}${TITLE_SUFFIX}`, description: t.pricing.lead, heading: t.pricing.title };
    },
  });
  list.push({
    path: "/privacy",
    kind: "info",
    priority: 0.3,
    freq: "monthly",
    updated: UPDATED.info,
    text: (locale) => {
      const p = getDict(locale).app.privacy;
      return { title: `${p.title}${TITLE_SUFFIX}`, description: p.desc, heading: p.title };
    },
  });

  return list;
}

let cached: SeoPage[] | null = null;

export function seoPages(): readonly SeoPage[] {
  return (cached ??= build());
}

export const findSeoPage = (path: string) => seoPages().find((p) => p.path === path);

export const PAGE_LOCALES = LOCALES;
