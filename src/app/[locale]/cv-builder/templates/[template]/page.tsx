import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { CvBuilder } from "@/components/tools/cv/cv-builder";
import { TemplateIndex } from "@/components/tools/cv/template-index";
import { Icon } from "@/components/ui/icon";
import { LOCALES } from "@/i18n/config";
import { fmt, getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { CV_TEMPLATE_IDS, type CvTemplate } from "@/lib/cv/model";
import { getTemplate, TEMPLATES } from "@/lib/cv/templates";
import { breadcrumbLd, pageMetadata, webAppLd } from "@/lib/seo/meta";
import { resolveLocale } from "@/lib/seo/tool-route";

type Params = { params: Promise<{ locale: string; template: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => TEMPLATES.map((x) => ({ locale, template: x.id })));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { template } = await params;
  const locale = await resolveLocale(params);
  const def = getTemplate(template);
  if (!def) return {};
  const t = getDict(locale);
  return pageMetadata({
    locale,
    path: `/cv-builder/templates/${def.id}`,
    title: fmt(t.cv.tplTitle, { name: def.name }),
    description: `${fmt(t.cv.tplDesc, { name: def.name })} ${def.desc[locale]}`,
    absoluteTitle: true,
    keywords: [`${def.name} CV template`, "free CV template", "resume template", "CV builder", "CV template PDF"],
  });
}

export default async function CvTemplatePage({ params }: Params) {
  const { template } = await params;
  const locale = await resolveLocale(params);
  const def = getTemplate(template);
  if (!def || !CV_TEMPLATE_IDS.includes(def.id as CvTemplate)) notFound();
  const t = getDict(locale);
  const title = fmt(t.cv.tplH1, { name: def.name });
  const path = `/cv-builder/templates/${def.id}`;
  return (
    <div className="space-y-12">
      <header className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-subtle">
          <LocalLink href="/" className="hover:text-fg">{t.toolPage.breadcrumbHome}</LocalLink>
          <Icon name="chevron-right" className="size-3.5" />
          <LocalLink href="/cv-builder" className="hover:text-fg">{t.nav.cv}</LocalLink>
          <Icon name="chevron-right" className="size-3.5" />
          <span className="text-muted" aria-current="page">{def.name}</span>
        </nav>
        <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="max-w-2xl text-lg text-muted">{def.desc[locale]}</p>
        <p className="free-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
          <Icon name="sparkles" className="size-3.5" /> {t.cv.allFree}
        </p>
      </header>
      <section aria-label="Tool">
        <CvBuilder initialTemplate={def.id} />
      </section>
      <TemplateIndex locale={locale} exclude={def.id} />
      <JsonLd
        data={[
          webAppLd({ name: title, description: def.desc[locale], path, locale, category: "BusinessApplication" }),
          breadcrumbLd([
            { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
            { name: t.nav.cv, path: `/${locale}/cv-builder` },
            { name: def.name, path: `/${locale}${path}` },
          ]),
        ]}
      />
    </div>
  );
}
