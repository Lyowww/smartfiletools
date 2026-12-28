import { notFound } from "next/navigation";
import { EmbedFrame } from "@/components/developers/embed-frame";
import { ConverterTool } from "@/components/tools/converter-tool";
import { OcrTool } from "@/components/tools/ocr-tool";
import { PdfTool } from "@/components/tools/pdf/pdf-tool";
import { absoluteUrl } from "@/config/site";
import { LOCALES, localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { localizeTool } from "@/i18n/tool-copy";
import { EMBED_TOOLS } from "@/lib/embed/tools";
import { resolveLocale } from "@/lib/seo/tool-route";
import type { PdfToolId } from "@/lib/seo/tools";
import { Icon } from "@/components/ui/icon";

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => EMBED_TOOLS.map((t) => ({ locale, tool: t.slug })));

export default async function EmbedPage({ params }: { params: Promise<{ locale: string; tool: string }> }) {
  const { tool: slug } = await params;
  const locale = await resolveLocale(params);
  const entry = EMBED_TOOLS.find((t) => t.slug === slug);
  if (!entry) notFound();
  const tool = localizeTool(entry.tool, locale);
  return (
    <EmbedFrame>
      <main className="space-y-3">
        <h1 className="text-lg font-semibold">{tool.name}</h1>
        {slug === "convert" ? <ConverterTool /> : slug === "ocr" ? <OcrTool defaultLangs={["eng"]} allowAi={false} /> : <PdfTool id={slug as PdfToolId} />}
      </main>
      <p className="flex flex-wrap justify-between gap-2 text-xs text-subtle">
        <span>{getDict(locale).toolPage.localPrivacy}</span>
        <a href={absoluteUrl(localePath(locale, entry.tool.href))} target="_blank" rel="noopener" className="inline-flex items-center gap-1 font-semibold hover:text-fg">
          SmartFileTools <Icon name="external" className="size-3.5" />
        </a>
      </p>
    </EmbedFrame>
  );
}
