import { JsonLd } from "@/components/seo/json-ld";
import { ToolCard } from "@/components/marketing/tool-card";
import { Reveal } from "@/components/ui/reveal";
import { getDict } from "@/i18n/dictionaries";
import { localizeTool } from "@/i18n/tool-copy";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";
import { PDF_TOOLS } from "@/lib/seo/tools";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  return pageMetadata({ locale, path: "/pdf", title: t.hubs.pdfTitle, description: t.hubs.pdfBody });
}

export default async function PdfHubPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  return (
    <div className="space-y-8">
      <header className="max-w-2xl space-y-3">
        <h1 className="text-gradient text-balance pb-1 text-4xl font-bold tracking-tight sm:text-5xl">{t.hubs.pdfTitle}</h1>
        <p className="text-lg text-muted">{t.hubs.pdfBody}</p>
      </header>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {PDF_TOOLS.map((tool, i) => (
          <Reveal key={tool.id} delay={(i % 3) * 80}>
            <ToolCard tool={localizeTool(tool, locale)} />
          </Reveal>
        ))}
      </div>
      <JsonLd data={breadcrumbLd([{ name: t.toolPage.breadcrumbHome, path: `/${locale}` }, { name: "PDF", path: `/${locale}/pdf` }])} />
    </div>
  );
}
