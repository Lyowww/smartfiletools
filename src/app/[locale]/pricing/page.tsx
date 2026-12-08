import { Icon } from "@/components/ui/icon";
import { GlassCard, LinkButton } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { getDict } from "@/i18n/dictionaries";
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
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-4 text-center">
        <p className="free-pill mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
          <Icon name="sparkles" className="size-3.5" /> {t.free.pill}
        </p>
        <h1 className="text-gradient text-balance pb-1 text-4xl font-bold tracking-tight sm:text-6xl">{p.title}</h1>
        <p className="text-lg text-muted">{p.lead}</p>
      </header>
      <Reveal>
        <GlassCard strong className="space-y-5 p-8">
          <h2 className="text-xl font-semibold">{p.freeTitle}</h2>
          <p className="text-grad-accent text-5xl font-bold">$0</p>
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
      <Reveal>
        <GlassCard className="space-y-2 p-6">
          <h2 className="font-semibold">{p.fairTitle}</h2>
          <p className="text-muted">{p.fairBody}</p>
        </GlassCard>
      </Reveal>
      <JsonLd data={breadcrumbLd([{ name: t.toolPage.breadcrumbHome, path: `/${locale}` }, { name: p.title, path: `/${locale}/pricing` }])} />
    </div>
  );
}
