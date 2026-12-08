import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Armenian } from "next/font/google";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { isLocale, LOCALE_META } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { I18nProvider } from "@/i18n/provider";
import "../../globals.css";

const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-inter", display: "swap" });
const armenian = Noto_Sans_Armenian({ subsets: ["armenian"], variable: "--font-armenian", display: "swap" });

export const metadata: Metadata = { title: "SmartFileTools widget", robots: { index: false, follow: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1 };

/** The host page picks the theme with ?theme=light or dark; otherwise the visitor's system decides. */
const THEME = `(function(){try{var q=new URLSearchParams(location.search).get("theme");var d=q?q==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

export default async function EmbedLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={LOCALE_META[locale].htmlLang} suppressHydrationWarning className={`${inter.variable} ${armenian.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME }} />
      </head>
      <body className="font-sans">
        <I18nProvider locale={locale} dict={getDict(locale)}>
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
