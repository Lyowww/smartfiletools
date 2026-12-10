import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/primitives";
import { Reveal } from "@/components/ui/reveal";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { localizeTool } from "@/i18n/tool-copy";
import { LocalLink } from "@/i18n/provider";
import { TOOL_ANSWERS } from "@/content/answers";
import { breadcrumbLd, faqLd, howToLd, pageMetadata, webAppLd } from "@/lib/seo/meta";
import { FLAGS } from "@/config/flags";
import { absoluteUrl } from "@/config/site";
import { EMBED_TOOLS } from "@/lib/embed/tools";
import { ALL_TOOLS, type ToolEntry } from "@/lib/seo/tools";
import { EmbedSnippet } from "./embed-snippet";
import { SECTION_COLORS, sectionOfHref } from "@/config/section-colors";
import { sectionStrings } from "@/i18n/sections";

/** Section hub pages a tool can sit under in the breadcrumbs. */
const HUBS: Partial<Record<ReturnType<typeof sectionOfHref>, string>> = { pdf: "/pdf", ocr: "/ocr", create: "/create" };

/**
 * Shared layout for every tool page: heading, the working tool, then original explanatory content
 * (how-to + FAQ) with valid structured data (WebApplication, HowTo, FAQPage, BreadcrumbList).
 */
export function ToolPage({ tool: base, locale, children, privacy = "local" }: { tool: ToolEntry; locale: Locale; children: ReactNode; privacy?: "local" | "ai" }) {
  const t = getDict(locale);
  const tool = localizeTool(base, locale);
  const section = sectionOfHref(tool.href);
  const color = SECTION_COLORS[section];
  const hub = HUBS[section] && HUBS[section] !== tool.href ? { name: sectionStrings(locale).names[section], href: HUBS[section]! } : null;
  const crumbs = [
    { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
    ...(hub ? [{ name: hub.name, path: `/${locale}${hub.href}` }] : []),
    { name: tool.name, path: `/${locale}${tool.href}` },
  ];
  const embed = EMBED_TOOLS.find((e) => e.tool.id === base.id);
  const ld = [
    webAppLd({ name: tool.name, description: tool.metaDescription, path: tool.href, locale }),
    breadcrumbLd(crumbs),
    ...(tool.faqs.length ? [faqLd(tool.faqs)] : []),
    ...(tool.steps.length ? [howToLd(tool.name, tool.steps)] : []),
  ];

  return (
    <div className="space-y-14">
      <header className="flex flex-col items-center gap-4 pt-2 text-center">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center justify-center gap-1 text-sm text-subtle">
          <LocalLink href="/" className="hover:text-fg">
            {t.toolPage.breadcrumbHome}
          </LocalLink>
          <Icon name="chevron-right" className="size-3.5" />
          {hub && (
            <>
              <LocalLink href={hub.href} className="hover:text-fg">
                {hub.name}
              </LocalLink>
              <Icon name="chevron-right" className="size-3.5" />
            </>
          )}
          <span className="text-muted" aria-current="page">
            {tool.name}
          </span>
        </nav>
        <span className="grid size-14 place-items-center rounded-2xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]" style={{ background: color, boxShadow: `inset 0 1px 0 rgb(255 255 255 / 0.35), 0 18px 40px -16px ${color}` }}>
          <Icon name={tool.icon} className="size-7" />
        </span>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{tool.name}</h1>
          {tool.badge && <Badge tone={tool.badge === "pro" ? "accent" : "warning"}>{tool.badge}</Badge>}
        </div>
        <p className="max-w-2xl text-lg leading-relaxed text-muted" data-answer>{TOOL_ANSWERS[base.id]?.[locale] ?? tool.short}</p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-subtle">
          <p className="flex items-center gap-2">
            <Icon name={privacy === "local" ? "shield" : "lock"} className="size-4 text-success" />
            {privacy === "local" ? t.toolPage.localPrivacy : t.toolPage.aiPrivacy}
          </p>
          <p className="free-pill inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold">
            <Icon name="sparkles" className="size-3.5" /> {t.toolPage.freeNote}
          </p>
        </div>
      </header>

      <section aria-label="Tool">{children}</section>

      {tool.steps.length > 0 && (
        <Reveal as="section" className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">{t.toolPage.how}</h2>
          <ol className="grid gap-3 md:grid-cols-3">
            {tool.steps.map((step, i) => (
              <li key={step} className="glass snow-roof flex flex-col gap-2 rounded-[var(--radius)] p-5">
                <span className="text-xs font-bold tracking-wide" style={{ color }}>{String(i + 1).padStart(2, "0")}</span>
                <span className="leading-relaxed text-muted">{step}</span>
              </li>
            ))}
          </ol>
        </Reveal>
      )}

      {tool.intro.length > 0 && (
        <Reveal as="section" className="max-w-3xl space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">{t.toolPage.about}</h2>
          {tool.intro.map((p) => (
            <p key={p.slice(0, 40)} className="leading-relaxed text-muted">
              {p}
            </p>
          ))}
        </Reveal>
      )}

      {tool.faqs.length > 0 && (
        <Reveal as="section" className="space-y-4">
          <h2 className="text-2xl font-semibold tracking-tight">{t.toolPage.questions}</h2>
          <div className="space-y-2">
            {tool.faqs.map((f) => (
              <details key={f.q} className="glass group rounded-2xl p-4 open:pb-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                  {f.q}
                  <Icon name="chevron-down" className="size-4 shrink-0 text-subtle transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </Reveal>
      )}

      {embed && <EmbedSnippet code={`<iframe src="${absoluteUrl(`/embed/${locale}/${embed.slug}`)}" width="100%" height="640" style="border:0" loading="lazy" title="${tool.name}"></iframe>`} />}

      <RelatedTools current={base} locale={locale} title={t.toolPage.related} />

      <JsonLd data={ld} />
    </div>
  );
}

/** Links to up to six other working tools, same category first, so visitors and crawlers can keep going. */
function RelatedTools({ current, locale, title }: { current: ToolEntry; locale: Locale; title: string }) {
  const usable = ALL_TOOLS.filter((x) => x.id !== current.id && x.indexable && !(x.flag && !FLAGS[x.flag]));
  const picked = [...usable.filter((x) => x.category === current.category), ...usable.filter((x) => x.category !== current.category && x.href !== "/pdf")].slice(0, 6);
  if (picked.length === 0) return null;
  return (
    <Reveal as="section" className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {picked.map((x) => {
          const tool = localizeTool(x, locale);
          return (
            <li key={x.id}>
              <LocalLink href={tool.href} className="glass flex h-full items-start gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:text-fg">
                <span className="grid size-9 shrink-0 place-items-center rounded-[10px] text-white" style={{ background: SECTION_COLORS[sectionOfHref(tool.href)] }}>
                  <Icon name={tool.icon} className="size-[18px]" />
                </span>
                <span>
                  <span className="block font-medium">{tool.name}</span>
                  <span className="mt-0.5 block text-sm text-muted">{tool.short}</span>
                </span>
              </LocalLink>
            </li>
          );
        })}
      </ul>
    </Reveal>
  );
}

/** Localized, complete metadata for a tool page. */
export function toolMetadata(base: ToolEntry, locale: Locale) {
  const tool = localizeTool(base, locale);
  return pageMetadata({ locale, path: tool.href, title: tool.metaTitle, description: tool.metaDescription, noindex: !tool.indexable, absoluteTitle: true });
}
