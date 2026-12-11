import { getDict } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";
import { CONTACT_EMAIL } from "@/config/links";
import { GlassCard } from "@/components/ui/primitives";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  return pageMetadata({ locale, path: "/privacy", title: `${getDict(locale).app.privacy.title} · SmartFileTools`, description: getDict(locale).app.privacy.desc, absoluteTitle: true });
}

export default async function PrivacyPage({ params }: LocaleParams) {
  const pr = getDict(await resolveLocale(params)).app.privacy;
  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <header className="space-y-3">
        <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{pr.title}</h1>
        <p className="text-lg text-muted">{pr.lead}</p>
      </header>
      <GlassCard className="divide-y divide-[var(--line)] p-2">
        {pr.sections.map((s) => (
          <section key={s.h} className="space-y-2 p-5">
            <h2 className="font-semibold">{s.h}</h2>
            <p className="leading-relaxed text-muted">{s.p}</p>
          </section>
        ))}
      </GlassCard>
      <p className="text-center text-sm text-muted">
        <a href={`mailto:${CONTACT_EMAIL}`} className="underline">{CONTACT_EMAIL}</a>
      </p>
    </div>
  );
}
