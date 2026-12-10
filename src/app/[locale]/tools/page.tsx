import { JsonLd } from "@/components/seo/json-ld";
import { ToolsDirectory } from "@/components/marketing/tools-directory";
import { sections } from "@/config/sections";
import { getDict } from "@/i18n/dictionaries";
import { sectionStrings } from "@/i18n/sections";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { TITLE_SUFFIX } from "@/lib/seo/pages";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const s = sectionStrings(locale).ui;
  return pageMetadata({ locale, path: "/tools", title: s.seoTitle + TITLE_SUFFIX, description: s.seoDescription, absoluteTitle: true });
}

export default async function ToolsPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  const s = sectionStrings(locale).ui;
  const list = sections(locale);
  return (
    <div className="space-y-10">
      <header className="max-w-3xl space-y-4">
        <h1 className="text-gradient text-balance pb-1 text-4xl font-bold tracking-tight sm:text-5xl">{s.toolsTitle}</h1>
        <p className="text-lg leading-relaxed text-muted">{s.toolsIntro}</p>
      </header>
      <ToolsDirectory sections={list} labels={{ all: s.all, search: s.search, noMatch: s.noMatch, seeAll: s.seeAll }} />
      <JsonLd data={breadcrumbLd([{ name: t.toolPage.breadcrumbHome, path: `/${locale}` }, { name: s.allTools, path: `/${locale}/tools` }])} />
    </div>
  );
}
