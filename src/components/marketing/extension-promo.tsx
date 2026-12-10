import { Icon } from "@/components/ui/icon";
import { LogoMark } from "@/components/ui/logo";
import { buttonClass, GlassCard } from "@/components/ui/primitives";
import { CHROME_STORE_URL } from "@/config/links";
import { EXTENSION, EXTENSION_PROMO } from "@/content/extension";
import type { Locale } from "@/i18n/config";
import { LocalLink } from "@/i18n/provider";

const ACTION_ICONS = ["merge", "compress", "text"] as const;

/** A drawing of the extension's side panel, so the page shows what you get without a screenshot to keep up to date. */
export function ExtensionPreview({ locale }: { locale: Locale }) {
  const p = EXTENSION_PROMO[locale];
  return (
    <div aria-hidden className="mx-auto w-full max-w-xs space-y-3 rounded-[28px] bg-bg p-3 shadow-[var(--shadow)] ring-1 ring-[var(--line)]">
      <div className="flex items-center gap-2">
        <LogoMark className="size-7" />
        <span className="text-sm font-semibold">SmartFileTools</span>
      </div>
      <div className="grid grid-cols-3 gap-1 rounded-xl bg-[var(--line)] p-1 text-center text-xs font-semibold">
        {p.tabs.map((tab, i) => (
          <span key={tab} className={i === 0 ? "bg-grad rounded-lg py-1.5" : "py-1.5 text-muted"}>{tab}</span>
        ))}
      </div>
      <div className="grid place-items-center gap-2 rounded-2xl border border-dashed border-accent bg-accent-soft px-3 py-5 text-center">
        <span className="bg-grad grid size-11 place-items-center rounded-2xl">
          <Icon name="upload" className="size-5" />
        </span>
        <span className="text-sm font-semibold">{p.drop}</span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {p.actions.map((action, i) => (
          <span key={action} className="glass flex min-w-0 flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-center text-[11px] font-semibold">
            <Icon name={ACTION_ICONS[i] ?? "text"} className="size-5 text-accent" />
            <span className="w-full truncate">{action}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

/** The home page's introduction to the Chrome extension. */
export function ExtensionPromo({ locale }: { locale: Locale }) {
  const p = EXTENSION_PROMO[locale];
  return (
    <GlassCard strong className="grid items-center gap-8 p-6 sm:p-10 md:grid-cols-[1.2fr_1fr]">
      <div className="min-w-0 space-y-5">
        <p className="text-grad-accent text-sm font-semibold">{p.eyebrow}</p>
        <h2 className="text-2xl font-semibold tracking-tight text-balance sm:text-4xl">{p.title}</h2>
        <p className="text-muted">{p.text}</p>
        <ul className="space-y-2">
          {p.points.map((point) => (
            <li key={point} className="flex gap-2.5 text-sm">
              <Icon name="check" className="mt-0.5 size-4 shrink-0 text-success" />
              <span>{point}</span>
            </li>
          ))}
        </ul>
        <div className="flex flex-wrap gap-3">
          <a href={CHROME_STORE_URL} target="_blank" rel="noopener" className={buttonClass("primary", "lg")}>
            {EXTENSION[locale].addToChrome}
          </a>
          <LocalLink href="/chrome-extension" className={buttonClass("secondary", "lg")}>
            {p.more}
          </LocalLink>
        </div>
      </div>
      <ExtensionPreview locale={locale} />
    </GlassCard>
  );
}
