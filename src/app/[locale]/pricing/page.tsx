import { Icon } from "@/components/ui/icon";
import { GlassCard, LinkButton } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { getDict } from "@/i18n/dictionaries";
import { EDITOR_STRINGS } from "@/i18n/editor-strings";
import { LocalLink } from "@/i18n/provider";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { JsonLd } from "@/components/seo/json-ld";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  return pageMetadata({ locale, path: "/pricing", title: `${t.pricing.title} · ${t.site.name}`, description: t.pricing.lead, absoluteTitle: true });
}

export default async function PricingPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  const p = t.pricing;
  const tr = (text: string) => (locale === "ru" ? EDITOR_STRINGS[text]?.[0] : locale === "hy" ? EDITOR_STRINGS[text]?.[1] : undefined) ?? text;
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="space-y-4 text-center">
        <p className="free-pill mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
          <Icon name="sparkles" className="size-3.5" /> {t.free.pill}
        </p>
        <h1 className="text-gradient text-balance pb-1 text-4xl font-bold tracking-tight sm:text-6xl">{p.title}</h1>
        <p className="text-lg text-muted">{p.lead}</p>
      </header>
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
      <Reveal>
        <GlassCard strong className="h-full space-y-5 p-8">
          <h2 className="text-xl font-semibold">{p.freeTitle}</h2>
          <p className="text-5xl font-bold tracking-tight">$0</p>
          <ul className="space-y-3">
            {p.bullets.map((b) => (
              <li key={b} className="flex gap-2.5">
                <Icon name="check" className="mt-0.5 size-5 shrink-0 text-success" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
          <LinkButton href="/convert" size="lg">{p.start}</LinkButton>
        </GlassCard>
      </Reveal>
      <div className="flex flex-col gap-4">
        <Reveal>
          <GlassCard className="space-y-3 p-6">
            <span className="grid size-10 place-items-center rounded-xl bg-[#a855f7] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]">
              <Icon name="sparkles" className="size-5" />
            </span>
            <h2 className="font-semibold">{p.fairTitle}</h2>
            <p className="text-sm leading-relaxed text-muted">{p.fairBody}</p>
          </GlassCard>
        </Reveal>
        <Reveal>
          <LocalLink href="/dashboard/plans" className="glass flex items-center justify-between gap-3 rounded-[var(--radius)] p-6 transition hover:-translate-y-0.5">
            <span className="space-y-1">
              <span className="flex items-center gap-2 font-semibold">Pro <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[11px] font-bold text-accent uppercase">{tr("Coming soon")}</span></span>
              <span className="block text-sm text-muted">{tr("See Pro, coming soon")}</span>
            </span>
            <Icon name="arrow-right" className="size-5 text-subtle" />
          </LocalLink>
        </Reveal>
      </div>
      </div>
      <JsonLd data={breadcrumbLd([{ name: t.toolPage.breadcrumbHome, path: `/${locale}` }, { name: p.title, path: `/${locale}/pricing` }])} />
    </div>
  );
}
