import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { FLAGS } from "@/config/flags";
import { LOCALE_META, LOCALES, localePath } from "@/i18n/config";
import { ALL_PAIRS } from "@/lib/convert/pairs";
import { pairSlug } from "@/lib/convert/pairs";
import { TEMPLATES } from "@/lib/cv/templates";
import { ALL_TOOLS } from "@/lib/seo/tools";

type Entry = { path: string; priority: number; freq: "daily" | "weekly" | "monthly" };

function entries(): Entry[] {
  const list: Entry[] = [
    { path: "/", priority: 1, freq: "weekly" },
    { path: "/pdf", priority: 0.9, freq: "weekly" },
    { path: "/convert", priority: 0.9, freq: "weekly" },
    { path: "/pricing", priority: 0.5, freq: "monthly" },
    { path: "/privacy", priority: 0.3, freq: "monthly" },
  ];
  const seen = new Set(list.map((e) => e.path));
  for (const t of ALL_TOOLS) {
    if (!t.indexable || (t.flag && !FLAGS[t.flag]) || seen.has(t.href)) continue;
    seen.add(t.href);
    list.push({ path: t.href, priority: 0.8, freq: "monthly" });
  }
  for (const t of TEMPLATES) list.push({ path: `/cv-builder/templates/${t.id}`, priority: 0.7, freq: "monthly" });
  for (const p of ALL_PAIRS) list.push({ path: `/convert/${pairSlug(p.from, p.to)}`, priority: 0.7, freq: "monthly" });
  return list;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return entries().flatMap((e) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(localePath(locale, e.path)),
      lastModified: now,
      changeFrequency: e.freq,
      priority: e.priority,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [LOCALE_META[l].htmlLang, absoluteUrl(localePath(l, e.path))])) },
    })),
  );
}
