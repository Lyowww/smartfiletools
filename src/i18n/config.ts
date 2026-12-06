/** Locale configuration shared by server, client, proxy and sitemap. Framework-free. */
export const LOCALES = ["en", "hy", "ru"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "en";

export const LOCALE_META: Record<Locale, { label: string; short: string; htmlLang: string; og: string; dir: "ltr" }> = {
  en: { label: "English", short: "EN", htmlLang: "en", og: "en_US", dir: "ltr" },
  hy: { label: "Հայերեն", short: "ՀԱՅ", htmlLang: "hy", og: "hy_AM", dir: "ltr" },
  ru: { label: "Русский", short: "РУС", htmlLang: "ru", og: "ru_RU", dir: "ltr" },
};

export const isLocale = (v: unknown): v is Locale => typeof v === "string" && (LOCALES as readonly string[]).includes(v);

/** "/pdf/merge" → "/hy/pdf/merge". The home page is "/hy". */
export function localePath(locale: Locale, path = "/"): string {
  const clean = path.startsWith("/") ? path : `/${path}`;
  return clean === "/" ? `/${locale}` : `/${locale}${clean}`;
}

/** "/hy/pdf/merge" → { locale: "hy", rest: "/pdf/merge" } */
export function splitLocale(pathname: string): { locale: Locale | null; rest: string } {
  const m = /^\/([a-z]{2})(\/.*)?$/.exec(pathname);
  if (m && isLocale(m[1])) return { locale: m[1], rest: m[2] || "/" };
  return { locale: null, rest: pathname };
}

/** Pick the best locale from an Accept-Language header. */
export function negotiateLocale(header: string | null | undefined): Locale {
  if (!header) return DEFAULT_LOCALE;
  const ranked = header
    .split(",")
    .map((part) => {
      const [tag, q] = part.trim().split(";q=");
      return { tag: (tag ?? "").toLowerCase().split("-")[0]!, q: q ? Number(q) : 1 };
    })
    .sort((a, b) => b.q - a.q);
  for (const { tag } of ranked) if (isLocale(tag)) return tag;
  return DEFAULT_LOCALE;
}
