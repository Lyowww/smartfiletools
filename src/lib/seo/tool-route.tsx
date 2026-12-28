import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ToolPage, toolMetadata } from "@/components/marketing/tool-page";
import { isLocale, type Locale } from "@/i18n/config";
import { getTool } from "./tools";

export type LocaleParams = { params: Promise<{ locale: string }> };

export async function resolveLocale(params: Promise<{ locale: string }>): Promise<Locale> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return locale;
}

/** Builds metadata + page exports for a simple one-tool route. */
export function toolRoute(id: string, render: () => ReactNode, privacy: "local" | "ai" | "ocr" = "local") {
  const tool = getTool(id)!;
  return {
    generateMetadata: async ({ params }: LocaleParams) => toolMetadata(tool, await resolveLocale(params)),
    Page: async function Page({ params }: LocaleParams) {
      const locale = await resolveLocale(params);
      return (
        <ToolPage tool={tool} locale={locale} privacy={privacy}>
          {render()}
        </ToolPage>
      );
    },
  };
}
