import { JsonLd } from "@/components/seo/json-ld";
import { TemplateIndex } from "@/components/tools/cv/template-index";
import { Icon } from "@/components/ui/icon";
import { buttonClass, LinkButton } from "@/components/ui/primitives";
import { CV_EXAMPLES, exampleCopy } from "@/content/cv/examples";
import { CV_GUIDES, guideCopy } from "@/content/cv/guides";
import { cvLanding, type LandingVariant } from "@/content/cv/landing";
import { cvUi } from "@/content/cv/ui";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { CV_COMPARE_PATH, CV_HUB_PATH, cvExamplePath, cvGuidePath } from "@/lib/cv/routes";
import { breadcrumbLd, cvAppLd, faqLd, howToLd } from "@/lib/seo/meta";
import { LazyCvBuilder } from "./lazy-builder";
import { TemplateGallery } from "./template-gallery";
import { Breadcrumbs, FaqList, LinkList } from "./parts";

/**
 * The CV landing page. With `builder` the editor sits under the heading (/cv-builder); without it the buttons
 * lead there (/en/armenian-cv-builder). All text is rendered on the server.
 */
export function CvLandingPage({ locale, variant, path, builder }: { locale: Locale; variant: LandingVariant; path: string; builder: boolean }) {
  const c = cvLanding(locale, variant);
  const ui = cvUi(locale);
  const t = getDict(locale);
  const crumbName = variant === "armenian" || locale !== "en" ? ui.armenianBuilder : ui.builder;
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, href: "/" },
    { name: crumbName, href: path },
  ];
  const create = builder ? (
    <a href="#builder" className={buttonClass("primary", "lg")}>{c.cta}</a>
  ) : (
    <LinkButton href="/cv-builder#builder" size="lg">{c.cta}</LinkButton>
  );

  return (
    <div className="space-y-16">
      <header className="space-y-5">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-gradient max-w-4xl text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{c.h1}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-fg" data-answer>{c.lead}</p>
        <div className="no-print flex flex-wrap gap-3">
          {create}
          <LinkButton href={CV_HUB_PATH} size="lg" variant="secondary">{c.examplesCta}</LinkButton>
        </div>
      </header>

      {builder && (
        <section aria-label="Tool" id="builder" className="scroll-mt-24">
          <h2 className="no-print mb-4 text-2xl font-semibold tracking-tight">{c.builderTitle}</h2>
          <LazyCvBuilder loading={ui.loading} />
          <noscript>
            <p className="mt-3 text-muted">{ui.noScript}</p>
          </noscript>
        </section>
      )}

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{c.stepsTitle}</h2>
        <ol className="grid gap-3 md:grid-cols-3">
          {c.steps.map((s, i) => (
            <li key={s.title} className="glass-strong space-y-2 rounded-[28px] p-6">
              <span className="text-grad-accent text-3xl font-bold" aria-hidden>0{i + 1}</span>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-sm text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {c.sections.map((s) => (
        <section key={s.h} className="max-w-3xl space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">{s.h}</h2>
          {s.paras?.map((p) => (
            <p key={p.slice(0, 40)} className="leading-relaxed text-muted">{p}</p>
          ))}
          {s.bullets && (
            <ul className="space-y-2">
              {s.bullets.map((b) => (
                <li key={b.slice(0, 40)} className="flex gap-3 leading-relaxed text-muted">
                  <Icon name="check" className="mt-1 size-4 shrink-0 text-success" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}

      <TemplateGallery locale={locale} />

      <FaqList title={ui.faq} faqs={c.faqs} />

      <LinkList title={ui.examples} links={CV_EXAMPLES.map((e) => ({ href: cvExamplePath(e.slug), label: exampleCopy(locale, e.slug).h1 }))} />
      <LinkList title={ui.guides} links={[...CV_GUIDES.map((g) => ({ href: cvGuidePath(g), label: guideCopy(locale, g).h1 })), { href: CV_COMPARE_PATH, label: ui.compare }]} />
      <LinkList
        title={ui.moreTools}
        links={[
          { href: "/ai", label: ui.tools.ai },
          { href: "/translate", label: ui.tools.translate },
          { href: "/armenian-ocr", label: ui.tools.ocr },
        ]}
      />
      {locale === "en" && (
        <p className="text-sm text-muted">
          {variant === "armenian" ? (
            <LocalLink href="/cv-builder" className="underline hover:text-fg">General CV builder in English</LocalLink>
          ) : (
            <LocalLink href="/armenian-cv-builder" className="underline hover:text-fg">Writing your CV in Armenian? See the Armenian CV builder</LocalLink>
          )}
        </p>
      )}

      {!builder && <div className="flex justify-center">{create}</div>}

      <TemplateIndex locale={locale} />

      <JsonLd
        data={[
          cvAppLd({ description: c.metaDescription, path, locale }),
          breadcrumbLd(crumbs.map((x) => ({ name: x.name, path: x.href === "/" ? `/${locale}` : `/${locale}${x.href}` }))),
          faqLd(c.faqs),
          howToLd(c.stepsTitle, c.steps.map((s) => `${s.title}. ${s.body}`)),
        ]}
      />
    </div>
  );
}
