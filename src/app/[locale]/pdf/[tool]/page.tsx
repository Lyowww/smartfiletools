import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPage, toolMetadata } from "@/components/marketing/tool-page";
import { PdfTool } from "@/components/tools/pdf/pdf-tool";
import { LOCALES } from "@/i18n/config";
import { resolveLocale } from "@/lib/seo/tool-route";
import { getPdfTool, PDF_TOOLS } from "@/lib/seo/tools";

type Params = { params: Promise<{ locale: string; tool: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return LOCALES.flatMap((locale) => PDF_TOOLS.map((t) => ({ locale, tool: t.pdfTool })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { tool: id } = await params;
  const locale = await resolveLocale(params);
  const tool = getPdfTool(id);
  return tool ? toolMetadata(tool, locale) : {};
}

export default async function PdfToolPage({ params }: Params) {
  const { tool: id } = await params;
  const locale = await resolveLocale(params);
  const tool = getPdfTool(id);
  if (!tool) notFound();
  return (
    <ToolPage tool={tool} locale={locale}>
      <PdfTool id={tool.pdfTool} />
    </ToolPage>
  );
}
