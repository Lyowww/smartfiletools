import type { Metadata } from "next";
import { absoluteUrl, SITE } from "@/config/site";
import { CONTACT_EMAIL, SAME_AS } from "@/config/links";
import { DEFAULT_LOCALE, LOCALE_META, LOCALES, localePath, type Locale } from "@/i18n/config";

/** hreflang map for a page: every language version plus x-default. */
export function languageAlternates(path: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const l of LOCALES) map[LOCALE_META[l].htmlLang] = absoluteUrl(localePath(l, path));
  map["x-default"] = absoluteUrl(localePath(DEFAULT_LOCALE, path));
  return map;
}

/** Complete, consistent metadata for a localized page (canonical, hreflang, Open Graph, Twitter). */
export function pageMetadata(opts: { locale: Locale; path: string; title: string; description: string; noindex?: boolean; keywords?: string[]; absoluteTitle?: boolean }): Metadata {
  const url = absoluteUrl(localePath(opts.locale, opts.path));
  const image = absoluteUrl(`/og/${opts.locale}${opts.path === "/" ? "/index" : opts.path}.png`);
  return {
    title: opts.absoluteTitle ? { absolute: opts.title } : opts.title,
    description: opts.description,
    keywords: opts.keywords,
    alternates: { canonical: url, languages: languageAlternates(opts.path) },
    openGraph: {
      type: "website",
      siteName: SITE.name,
      title: opts.title,
      description: opts.description,
      url,
      locale: LOCALE_META[opts.locale].og,
      alternateLocale: LOCALES.filter((l) => l !== opts.locale).map((l) => LOCALE_META[l].og),
      images: [{ url: image, width: 1200, height: 630, alt: opts.title }],
    },
    twitter: { card: "summary_large_image", title: opts.title, description: opts.description, images: [image] },
    robots: opts.noindex ? { index: false, follow: false } : { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  };
}

type Json = Record<string, unknown>;

export const breadcrumbLd = (items: { name: string; path: string }[]): Json => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((it, i) => ({ "@type": "ListItem", position: i + 1, name: it.name, item: absoluteUrl(it.path) })),
});

export const faqLd = (faqs: { q: string; a: string }[]): Json => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});

export const howToLd = (name: string, steps: string[]): Json => ({
  "@context": "https://schema.org",
  "@type": "HowTo",
  name,
  totalTime: "PT1M",
  estimatedCost: { "@type": "MonetaryAmount", currency: "USD", value: "0" },
  step: steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, name: text, text })),
});

export const webAppLd = (opts: { name: string; description: string; path: string; locale: Locale; category?: string }): Json => ({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: opts.name,
  url: absoluteUrl(localePath(opts.locale, opts.path)),
  description: opts.description,
  applicationCategory: opts.category ?? "UtilitiesApplication",
  operatingSystem: "Any (web browser)",
  inLanguage: LOCALES.map((l) => LOCALE_META[l].htmlLang),
  isAccessibleForFree: true,
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
});

export const siteLd = (locale: Locale, description: string): Json[] => [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE.name,
    url: SITE.url,
    logo: absoluteUrl("/icon.svg"),
    founder: { "@type": "Person", name: "Lyova Hovhannisyan" },
    address: { "@type": "PostalAddress", addressLocality: "Yerevan", addressCountry: "AM" },
    ...(CONTACT_EMAIL ? { contactPoint: { "@type": "ContactPoint", contactType: "customer support", email: CONTACT_EMAIL } } : {}),
    // Filled from NEXT_PUBLIC_SAMEAS_* and the Chrome Web Store URL; empty values are skipped.
    ...(SAME_AS.length ? { sameAs: SAME_AS } : {}),
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE.name,
    url: absoluteUrl(localePath(locale)),
    description,
    inLanguage: LOCALE_META[locale].htmlLang,
    publisher: { "@type": "Organization", name: SITE.name },
  },
];

/** Serialise structured data safely for a <script type="application/ld+json">. */
export const ldString = (data: Json | Json[]) => JSON.stringify(data).replace(/</g, "\\u003c");
