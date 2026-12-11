import { ToolPage, toolMetadata } from "@/components/marketing/tool-page";
import { ConvertPicker } from "@/components/tools/convert/convert-picker";
import { PopularConversions } from "@/components/tools/convert/popular-conversions";
import { Reveal } from "@/components/ui/reveal";
import { designStrings } from "@/i18n/design-pages";
import { getDict, fmt } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { ALL_FORMATS, CONVERSIONS, availableTargets, FORMAT_INFO } from "@/lib/convert/registry";
import { pairSlug } from "@/lib/convert/pairs";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";
import { getTool } from "@/lib/seo/tools";
import { ArrowTo } from "@/components/ui/icon";

const tool = getTool("convert")!;

export async function generateMetadata({ params }: LocaleParams) {
  return toolMetadata(tool, await resolveLocale(params));
}

export default async function ConvertPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const t = getDict(locale);
  const sources = ALL_FORMATS.filter((f) => CONVERSIONS.some((c) => c.from === f));
  return (
    <ToolPage tool={tool} locale={locale}>
      <div className="space-y-12">
        <ConvertPicker />
        <PopularConversions />
        <ul className="grid gap-3 md:grid-cols-3">
          {designStrings(locale).convert.cards.map((c) => (
            <li key={c.title} className="glass space-y-2 rounded-2xl p-5">
              <h3 className="font-semibold">{c.title}</h3>
              <p className="text-sm leading-relaxed text-muted">{c.body}</p>
            </li>
          ))}
        </ul>
      </div>
      {/* Crawlable index of every conversion page. */}
      <div id="all-conversions" className="scroll-mt-24">
      <Reveal as="section" className="mt-16 space-y-6">
        <header className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">{t.hubs.convertAll}</h2>
          <p className="text-muted">{t.hubs.convertAllBody}</p>
        </header>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {sources.map((from) => (
            <div key={from} className="glass rounded-2xl p-4">
              <h3 className="mb-2 text-sm font-bold">{fmt(t.pair.fromSame, { a: FORMAT_INFO[from].label })}</h3>
              <ul className="flex flex-wrap gap-1.5">
                {availableTargets(from).map((to) => (
                  <li key={to}>
                    <LocalLink href={`/convert/${pairSlug(from, to)}`} className="inline-block rounded-full bg-[var(--line)] px-2 py-1 text-xs text-muted transition hover:bg-accent-soft hover:text-fg">
                      {FORMAT_INFO[from].label}<ArrowTo />{FORMAT_INFO[to].label}
                    </LocalLink>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Reveal>
      </div>
    </ToolPage>
  );
}
