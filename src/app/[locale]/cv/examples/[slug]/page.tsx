import { Fold } from "@/components/marketing/fold";
import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { exampleShot, SHOT } from "@/components/cv/gallery-items";
import { Breadcrumbs, LinkList } from "@/components/cv/parts";
import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/primitives";
import { CV_EXAMPLES, exampleCopy, exampleCvData, findExample } from "@/content/cv/examples";
import { cvUi } from "@/content/cv/ui";
import { LOCALES } from "@/i18n/config";
import { fmt, getDict } from "@/i18n/dictionaries";
import { CV_LABELS, dateRange } from "@/lib/cv/model";
import { armenianCvPath, CV_HUB_PATH, CV_MODIFIED, cvExamplePath } from "@/lib/cv/routes";
import { getTemplate } from "@/lib/cv/templates";
import { articleLd, breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { resolveLocale } from "@/lib/seo/tool-route";

type Params = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => CV_EXAMPLES.map((e) => ({ locale, slug: e.slug })));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const def = findExample(slug);
  if (!def) return {};
  const c = exampleCopy(locale, def.slug);
  return pageMetadata({ locale, path: cvExamplePath(def.slug), title: c.metaTitle, description: c.metaDescription, article: true, absoluteTitle: true });
}

export default async function CvExamplePage({ params }: Params) {
  const { slug } = await params;
  const locale = await resolveLocale(params);
  const def = findExample(slug);
  if (!def) notFound();
  const c = exampleCopy(locale, def.slug);
  const cv = exampleCvData(locale, def.slug);
  const ui = cvUi(locale);
  const t = getDict(locale);
  const L = CV_LABELS[locale];
  const template = getTemplate(def.template)!.name;
  const path = cvExamplePath(def.slug);
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, href: "/" },
    { name: ui.hub, href: CV_HUB_PATH },
    { name: c.name, href: path },
  ];
  const use = <LinkButton href={`/cv-builder/templates/${def.template}`} size="lg">{ui.useThis}</LinkButton>;

  return (
    <div className="mx-auto max-w-5xl space-y-12">
      <header className="space-y-4">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{c.h1}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-fg">{c.intro}</p>
        <p className="flex items-center gap-2 text-sm text-subtle">
          <Icon name="info" className="size-4 shrink-0" /> {ui.fictional}
        </p>
        <p className="text-xs text-subtle">
          {ui.updated}: <time dateTime={CV_MODIFIED}>{CV_MODIFIED}</time>
        </p>
        <div className="flex flex-wrap gap-3">
          {use}
          <LinkButton href={armenianCvPath(locale)} size="lg" variant="secondary">{ui.armenianBuilder}</LinkButton>
        </div>
      </header>

      <div className="grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <section className="glass-strong space-y-6 rounded-[28px] p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">{ui.sampleHeading}</h2>
          <div>
            <p className="text-2xl font-bold">{cv.name}</p>
            <p className="font-medium text-accent">{cv.title}</p>
            <p className="mt-1 text-sm text-muted">{[cv.location, cv.email, cv.phone].join(" · ")}</p>
          </div>
          <Block title={L.summary}>
            <p className="text-muted">{c.cv.summary}</p>
          </Block>
          <Block title={L.experience}>
            {c.cv.experience.map((e) => (
              <div key={e.role + e.company} className="space-y-1">
                <p className="font-semibold">{e.role}, {e.company}</p>
                <p className="text-xs text-subtle">{dateRange(e.start, e.end, locale)}</p>
                <ul className="list-disc space-y-1 pl-5 text-muted">
                  {e.bullets.map((b) => <li key={b}>{b}</li>)}
                </ul>
              </div>
            ))}
          </Block>
          <Block title={L.education}>
            {c.cv.education.map((e) => (
              <div key={e.school}>
                <p className="font-semibold">{e.degree}</p>
                <p className="text-muted">{e.school}, {dateRange(e.start, e.end, locale)}</p>
                {e.details && <p className="text-muted">{e.details}</p>}
              </div>
            ))}
          </Block>
          <Block title={L.skills}>
            <p className="text-muted">{c.cv.skills.join(", ")}</p>
          </Block>
          <Block title={L.languages}>
            <p className="text-muted">{c.cv.languages.join(", ")}</p>
          </Block>
        </section>
        <figure className="space-y-3 lg:sticky lg:top-24">
          <Image src={exampleShot(locale, def.slug)} alt={fmt(ui.exampleAlt, { role: c.name, name: template })} {...SHOT} sizes="(min-width: 1024px) 360px, 100vw" priority className="h-auto w-full rounded-2xl bg-white shadow-[var(--shadow)]" />
          <figcaption className="flex justify-center">{use}</figcaption>
        </figure>
      </div>

      <div className="max-w-3xl">
        <Fold title={ui.tips}>
          <ul className="space-y-2">
            {c.tips.map((tip) => (
              <li key={tip} className="flex gap-3 text-sm leading-relaxed text-muted">
                <Icon name="check" className="mt-1 size-4 shrink-0 text-success" />
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </Fold>
      </div>

      <LinkList title={ui.otherExamples} links={CV_EXAMPLES.filter((e) => e.slug !== def.slug).map((e) => ({ href: cvExamplePath(e.slug), label: exampleCopy(locale, e.slug).h1 }))} />

      <JsonLd
        data={[
          articleLd({ headline: c.h1, description: c.metaDescription, path, locale }),
          breadcrumbLd(crumbs.map((x) => ({ name: x.name, path: x.href === "/" ? `/${locale}` : `/${locale}${x.href}` }))),
        ]}
      />
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3 text-sm leading-relaxed">
      <h3 className="border-b border-[var(--line)] pb-1 text-xs font-bold tracking-wide text-subtle uppercase">{title}</h3>
      {children}
    </div>
  );
}
