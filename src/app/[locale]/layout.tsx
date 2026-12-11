import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Armenian } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { HelperRobot } from "@/components/helper/helper-robot";
import { JsonLd } from "@/components/seo/json-ld";
import { Analytics } from "@/components/layout/analytics";
import { Backdrop } from "@/components/layout/backdrop";
import { SiteFooter } from "@/components/layout/site-footer";
import { NavProgress } from "@/components/layout/nav-progress";
import { MobileTabBar, SiteHeader } from "@/components/layout/site-header";
import { Snow } from "@/components/layout/snow";
import { THEME_SCRIPT } from "@/components/layout/theme";
import { sections } from "@/config/sections";
import { SITE } from "@/config/site";
import { isLocale, LOCALE_META, LOCALES, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { I18nProvider } from "@/i18n/provider";
import { sectionStrings } from "@/i18n/sections";
import { languageAlternates, siteLd } from "@/lib/seo/meta";
import "../globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const armenian = Noto_Sans_Armenian({ subsets: ["armenian"], variable: "--font-armenian", display: "swap" });

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

type Props = { children: ReactNode; params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Pick<Props, "params">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDict(locale);
  return {
    metadataBase: new URL(SITE.url),
    title: { default: `${t.site.name} · ${t.site.tagline}`, template: `%s · ${t.site.name}` },
    description: t.site.oneLiner,
    applicationName: t.site.name,
    authors: [{ name: t.site.name }],
    creator: t.site.name,
    publisher: t.site.name,
    category: "technology",
    formatDetection: { telephone: false, email: false, address: false },
    alternates: { languages: languageAlternates("/") },
    openGraph: { type: "website", siteName: t.site.name, locale: LOCALE_META[locale].og },
    icons: {
      icon: [{ url: "/favicon.ico?v=2", sizes: "48x48" }, { url: "/icon.svg?v=2", type: "image/svg+xml" }],
      apple: "/icons/180.png?v=2",
    },
    manifest: "/manifest.webmanifest",
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e9e9ec" },
    { media: "(prefers-color-scheme: dark)", color: "#030304" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function LocaleLayout({ children, params }: Props) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const dict = getDict(locale);
  const ui = sectionStrings(locale).ui;
  return (
    <html lang={LOCALE_META[locale].htmlLang} suppressHydrationWarning className={`${inter.variable} ${armenian.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="min-h-dvh font-sans">
        <Backdrop />
        <I18nProvider locale={locale} dict={dict}>
          <NavProgress />
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-xl focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-fg">
            {dict.nav.skip}
          </a>
          <SiteHeader sections={sections(locale)} labels={{ allTools: ui.allTools, allToolsNav: ui.allToolsNav, seeAll: ui.seeAll }} />
          <main id="main" className="mx-auto max-w-6xl px-4 pt-8 sm:pt-12">
            {children}
          </main>
          <SiteFooter locale={locale} />
          <MobileTabBar />
          <Snow />
          <HelperRobot />
          <Analytics />
        </I18nProvider>
        <JsonLd data={siteLd(locale, dict.site.oneLiner)} />
      </body>
    </html>
  );
}
