import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { SECTION_COLORS } from "@/config/section-colors";
import type { Locale } from "@/i18n/config";
import { designStrings } from "@/i18n/design-pages";
import { getDict } from "@/i18n/dictionaries";
import { EDITOR_STRINGS } from "@/i18n/editor-strings";
import { LocalLink } from "@/i18n/provider";
import { sectionStrings } from "@/i18n/sections";
import { armenianCvPath, CV_BUILDER_PATH, CV_COMPARE_PATH, CV_HUB_PATH } from "@/lib/cv/routes";
import { getTemplate } from "@/lib/cv/templates";
import { breadcrumbLd, faqLd } from "@/lib/seo/meta";
import { SITE_TEMPLATES } from "@/lib/workspace/site-templates";
import { Faq, HubHeader } from "./hub-parts";

const CV_PICKS = ["classic", "modern", "executive", "minimal", "elegant", "compact"];
const SITE_PICKS = ["agency", "restaurant", "shop", "links"];
const SITE_CHIPS = [...SITE_PICKS, "event", "portfolio"];

/** The Create page: the CV builder and the website builder side by side, with real templates of both. */
export function CreateHub({ locale }: { locale: Locale }) {
  const s = designStrings(locale).create;
  const home = getDict(locale).toolPage.breadcrumbHome;
  const name = sectionStrings(locale).hubs.create.name;
  const tr = (text: string) => (locale === "ru" ? EDITOR_STRINGS[text]?.[0] : locale === "hy" ? EDITOR_STRINGS[text]?.[1] : undefined) ?? text;
  const sites = SITE_PICKS.flatMap((id) => SITE_TEMPLATES.filter((t) => t.id === id));
  const chip = "inline-block rounded-full bg-[var(--line)] px-3 py-1.5 text-xs font-medium text-muted";
  const guides = [
    { href: CV_HUB_PATH, label: s.guideLinks.hub },
    { href: armenianCvPath(locale), label: s.guideLinks.armenian },
    { href: CV_COMPARE_PATH, label: s.guideLinks.compare },
  ];
  return (
    <div className="space-y-12">
      <HubHeader home={home} name={name} title={s.h1} lead={s.lead} />

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="glass-strong flex flex-col gap-4 rounded-[28px] p-6 sm:p-8">
          <Kicker color={SECTION_COLORS.cv} icon="cv" label={s.cvKicker} />
          <h2 className="text-3xl font-semibold tracking-tight">{s.cvTitle}</h2>
          <p className="leading-relaxed text-muted">{s.cvBody}</p>
          <ul className="flex flex-wrap gap-2">
            {CV_PICKS.map((id) => (
              <li key={id}>
                <LocalLink href={`/cv-builder/templates/${id}`} className={`${chip} transition hover:bg-accent-soft hover:text-fg`}>{getTemplate(id)!.name}</LocalLink>
              </li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3 pt-2">
            <LinkButton href={CV_BUILDER_PATH}>{s.cvButton}</LinkButton>
            <LinkButton href={CV_HUB_PATH} variant="secondary">{s.allTemplates}</LinkButton>
          </div>
        </section>

        <section className="glass-strong flex flex-col gap-4 rounded-[28px] p-6 sm:p-8">
          <Kicker color={SECTION_COLORS.websites} icon="browser" label={s.siteKicker} />
          <h2 className="text-3xl font-semibold tracking-tight">{s.siteTitle}</h2>
          <p className="leading-relaxed text-muted">{s.siteBody}</p>
          <ul className="flex flex-wrap gap-2">
            {SITE_TEMPLATES.filter((t) => SITE_CHIPS.includes(t.id)).map((t) => (
              <li key={t.id} className={chip}>{tr(t.name)}</li>
            ))}
          </ul>
          <div className="mt-auto flex flex-wrap gap-3 pt-2">
            <LinkButton href="/websites">{s.siteButton}</LinkButton>
          </div>
        </section>
      </div>

      <Reveal as="section" className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{s.popular}</h2>
        <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {sites.map((t) => (
            <li key={t.id}>
              <LocalLink href="/websites" className="glass block h-full rounded-2xl p-2 transition hover:-translate-y-1">
                <span aria-hidden className="relative block h-40 overflow-hidden rounded-xl bg-white [container-type:inline-size]">
                  <iframe title={tr(t.name)} srcDoc={t.html} sandbox="" tabIndex={-1} loading="lazy" className="pointer-events-none absolute top-0 left-0 h-[900px] w-[1200px] origin-top-left border-0 [transform:scale(calc(100cqw/1200px))]" />
                </span>
                <span className="block px-1 pt-2 text-sm font-semibold">{tr(t.name)}</span>
                <span className="block px-1 pb-1 text-xs text-subtle">{tr(t.desc)}</span>
              </LocalLink>
            </li>
          ))}
        </ul>
      </Reveal>

      <Reveal as="section" className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{s.guides}</h2>
        <ul className="grid gap-3 md:grid-cols-3">
          {guides.map((g) => (
            <li key={g.href}>
              <LocalLink href={g.href} className="glass flex h-full items-center justify-between gap-3 rounded-2xl p-5 font-medium transition hover:-translate-y-0.5">
                {g.label}
                <Icon name="arrow-right" className="size-4 shrink-0 text-subtle" />
              </LocalLink>
            </li>
          ))}
        </ul>
      </Reveal>

      <Faq title={s.questions} items={s.faqs} />

      <JsonLd data={[breadcrumbLd([{ name: home, path: `/${locale}` }, { name, path: `/${locale}/create` }]), faqLd(s.faqs)]} />
    </div>
  );
}

function Kicker({ color, icon, label }: { color: string; icon: "cv" | "browser"; label: string }) {
  return (
    <p className="flex items-center gap-3 text-sm font-semibold">
      <span className="grid size-10 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: color }}>
        <Icon name={icon} className="size-5" />
      </span>
      {label}
    </p>
  );
}
