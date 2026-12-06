"use client";

import Link from "next/link";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { localePath, type Locale } from "./config";
import type { Dict } from "./dictionaries";

interface Ctx {
  locale: Locale;
  t: Dict;
}

const I18nContext = createContext<Ctx | null>(null);

export function I18nProvider({ locale, dict, children }: { locale: Locale; dict: Dict; children: ReactNode }) {
  return <I18nContext.Provider value={{ locale, t: dict }}>{children}</I18nContext.Provider>;
}

function useCtx(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("I18nProvider is missing");
  return ctx;
}

export const useT = () => useCtx().t;
export const useLocale = () => useCtx().locale;

/** next/link that keeps the visitor in their language. Pass unprefixed paths ("/pdf/merge"). */
export function LocalLink({ href, ...rest }: Omit<ComponentProps<typeof Link>, "href"> & { href: string }) {
  const locale = useLocale();
  const external = /^(https?:|mailto:|#)/.test(href);
  return <Link href={external ? href : localePath(locale, href)} {...rest} />;
}
