import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { LOCALES, localePath } from "@/i18n/config";
import { languageAlternates } from "@/lib/seo/meta";
import { seoPages } from "@/lib/seo/pages";

export default function sitemap(): MetadataRoute.Sitemap {
  return seoPages().flatMap((page) =>
    (page.locales ?? LOCALES).map((locale) => ({
      url: absoluteUrl(localePath(locale, page.path)),
      lastModified: new Date(`${page.updated}T00:00:00Z`),
      changeFrequency: page.freq,
      priority: page.priority,
      alternates: { languages: languageAlternates(page.path, page.alternates?.(locale)) },
    })),
  );
}
