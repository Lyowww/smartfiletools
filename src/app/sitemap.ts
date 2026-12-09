import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { LOCALE_META, LOCALES, localePath } from "@/i18n/config";
import { seoPages } from "@/lib/seo/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return seoPages().flatMap((page) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(localePath(locale, page.path)),
      lastModified: new Date(`${page.updated}T00:00:00Z`),
      changeFrequency: page.freq,
      priority: page.priority,
      alternates: { languages: Object.fromEntries(LOCALES.map((l) => [LOCALE_META[l].htmlLang, absoluteUrl(localePath(l, page.path))])) },
    })),
  );
}
