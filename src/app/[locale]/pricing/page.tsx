import { Icon } from "@/components/ui/icon";
import { GlassCard, LinkButton } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import { Faq } from "@/components/marketing/hub-parts";
import { designStrings } from "@/i18n/design-pages";
import { fmt, getDict } from "@/i18n/dictionaries";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo/meta";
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
  const d = designStrings(locale).pricing;
  const pro = PLAN_ENTITLEMENTS.pro;
  return (
    <div className="mx-auto max-w-5xl space-y-10">
      <header className="space-y-4 text-center">
        <p className="free-pill mx-auto inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold">
          <Icon name="sparkles" className="size-3.5" /> {t.free.pill}
        </p>
        <h1 className="text-gradient text-balance pb-1 text-4xl font-bold tracking-tight sm:text-5xl">{d.h1}</h1>
        <p className="text-lg text-muted">{p.lead}</p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        <Reveal className="h-full">
          <GlassCard strong className="flex h-full flex-col gap-5 p-8">
            <h2 className="text-xl font-semibold">{p.freeTitle}</h2>
            <p className="text-5xl font-bold tracking-tight">$0</p>
            <Bullets items={p.bullets} />
            <LinkButton href="/convert" size="lg" className="mt-auto self-start">{p.start}</LinkButton>
          </GlassCard>
        </Reveal>
        <Reveal className="h-full" delay={80}>
          <GlassCard className="flex h-full flex-col gap-5 p-8">
            <h2 className="flex items-center gap-2 text-xl font-semibold">{d.pro}</h2>
            <p className="text-5xl font-bold tracking-tight text-muted">{d.soon}</p>
            <Bullets items={d.proBullets.map((b) => fmt(b, { mb: pro.maxFileMb, pages: pro.ocrPagesPerJob, ai: pro.aiRequestsPerDay }))} />
            <LinkButton href="/dashboard/plans" size="lg" variant="secondary" className="mt-auto self-start">{d.proButton}</LinkButton>
          </GlassCard>
        </Reveal>
      </div>
      <Reveal>
        <GlassCard className="flex flex-col gap-3 p-6 sm:flex-row sm:items-start">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#a855f7] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]">
            <Icon name="sparkles" className="size-5" />
          </span>
          <div className="space-y-1">
            <h2 className="font-semibold">{p.fairTitle}</h2>
            <p className="text-sm leading-relaxed text-muted">{p.fairBody}</p>
          </div>
        </GlassCard>
      </Reveal>
      <Faq title={d.questions} items={d.faqs} />
      <JsonLd data={[breadcrumbLd([{ name: t.toolPage.breadcrumbHome, path: `/${locale}` }, { name: p.title, path: `/${locale}/pricing` }]), faqLd(d.faqs)]} />
    </div>
  );
}

function Bullets({ items }: { items: readonly string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((b) => (
        <li key={b} className="flex gap-2.5">
          <Icon name="check" className="mt-0.5 size-5 shrink-0 text-success" />
          <span>{b}</span>
        </li>
      ))}
    </ul>
  );
}
