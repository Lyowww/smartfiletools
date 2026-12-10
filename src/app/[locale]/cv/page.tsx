import Image from "next/image";
import { exampleShot, SHOT } from "@/components/cv/gallery-items";
import { Breadcrumbs, LinkList } from "@/components/cv/parts";
import { JsonLd } from "@/components/seo/json-ld";
import { LinkButton } from "@/components/ui/primitives";
import { CV_EXAMPLES, exampleCopy } from "@/content/cv/examples";
import { CV_GUIDES, guideCopy } from "@/content/cv/guides";
import { cvUi } from "@/content/cv/ui";
import { getDict, fmt } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { armenianCvPath, CV_COMPARE_PATH, CV_HUB_PATH, cvExamplePath, cvGuidePath } from "@/lib/cv/routes";
import { getTemplate } from "@/lib/cv/templates";
import { breadcrumbLd, collectionLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

// TODO: native review (Armenian): /hy/cv
export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const ui = cvUi(locale);
  return pageMetadata({ locale, path: CV_HUB_PATH, title: ui.hubMetaTitle, description: ui.hubMetaDescription, absoluteTitle: true });
}

export default async function CvHubPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const ui = cvUi(locale);
  const t = getDict(locale);
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, href: "/" },
    { name: ui.hub, href: CV_HUB_PATH },
  ];
  const guides = [...CV_GUIDES.map((g) => ({ href: cvGuidePath(g), label: guideCopy(locale, g).h1 })), { href: CV_COMPARE_PATH, label: ui.compare }];
  const items = [...CV_EXAMPLES.map((e) => ({ href: cvExamplePath(e.slug), label: exampleCopy(locale, e.slug).h1 })), ...guides];

  return (
    <div className="space-y-14">
      <header className="space-y-4">
        <Breadcrumbs items={crumbs} />
        <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{ui.hub}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-muted">{ui.hubLead}</p>
        <LinkButton href={armenianCvPath(locale)} size="lg">{ui.armenianBuilder}</LinkButton>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{ui.examples}</h2>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {CV_EXAMPLES.map((e) => {
            const copy = exampleCopy(locale, e.slug);
            return (
              <li key={e.slug}>
                <LocalLink href={cvExamplePath(e.slug)} className="glass block h-full rounded-2xl p-2 transition hover:-translate-y-1">
                  <Image src={exampleShot(locale, e.slug)} alt={fmt(ui.exampleAlt, { role: copy.name, name: getTemplate(e.template)!.name })} {...SHOT} sizes="(min-width: 768px) 260px, 45vw" className="h-auto w-full rounded-lg bg-white" />
                  <span className="block px-1 pt-2 pb-1 text-sm font-semibold">{copy.h1}</span>
                </LocalLink>
              </li>
            );
          })}
        </ul>
      </section>

      <LinkList title={ui.guides} links={guides} />

      <JsonLd
        data={[
          collectionLd({ name: ui.hub, description: ui.hubMetaDescription, path: CV_HUB_PATH, locale, items: items.map((i) => ({ name: i.label, path: i.href })) }),
          breadcrumbLd([
            { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
            { name: ui.hub, path: `/${locale}${CV_HUB_PATH}` },
          ]),
        ]}
      />
    </div>
  );
}
