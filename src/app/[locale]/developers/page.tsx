import { Code, Panel, Steps, Table } from "@/components/developers/doc-parts";
import { KeyForm } from "@/components/developers/key-form";
import { Badge, buttonClass, GlassCard } from "@/components/ui/primitives";
import { CHROME_STORE_URL } from "@/config/links";
import { designStrings } from "@/i18n/design-pages";
import { absoluteUrl } from "@/config/site";
import { DEV_SECTIONS, devStrings } from "@/i18n/developers";
import { fmt, getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { API_ERRORS, type ApiErrorCode } from "@/lib/api/errors";
import { API_LIMITS } from "@/lib/api/limits";
import { OPERATIONS } from "@/lib/api/operations";
import { DocsViewed } from "@/components/developers/docs-viewed";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";
import { Icon } from "@/components/ui/icon";

const SECTION_ICONS = { pdf: "pdf", data: "convert", cv: "cv", mcp: "sparkles", widgets: "office" } as const;

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const s = devStrings(locale);
  return pageMetadata({ locale, path: "/developers", title: s.metaTitle, description: s.metaDescription, absoluteTitle: true });
}

export default async function DevelopersPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const s = devStrings(locale);
  const d = designStrings(locale).developers;
  const home = getDict(locale).toolPage.breadcrumbHome;
  const mb = (n: number) => n / 1024 / 1024;
  const numbers = { perMinute: API_LIMITS.perMinute, perDay: API_LIMITS.perDay, request: mb(API_LIMITS.maxRequestBytes), mcpResult: mb(API_LIMITS.maxMcpResultBytes) };

  return (
    <div className="space-y-8">
      <DocsViewed />
      <JsonLd data={breadcrumbLd([{ name: home, path: `/${locale}` }, { name: s.title, path: `/${locale}/developers` }])} />
      <header className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div className="space-y-4">
          <Badge tone="success">{s.beta}</Badge>
          <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{s.title}</h1>
          <p className="max-w-2xl text-lg text-muted">{s.lead}</p>
          <div className="flex flex-wrap gap-3">
            <a href="#key" className={buttonClass("primary", "md")}>{d.getKey}</a>
            <a href="/api/v1/openapi.json" className={buttonClass("secondary", "md")}>{d.spec}</a>
          </div>
        </div>
        <div className="glass-strong overflow-hidden rounded-[var(--radius)]">
          <div className="flex items-center gap-1.5 border-b border-line px-4 py-3" aria-hidden>
            <span className="size-2.5 rounded-full bg-[var(--line)]" />
            <span className="size-2.5 rounded-full bg-[var(--line)]" />
            <span className="size-2.5 rounded-full bg-[var(--line)]" />
            <span className="ml-2 font-mono text-xs text-subtle">/api/v1/data/csv-to-json</span>
          </div>
          <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-muted">
            <code>{`curl ${absoluteUrl("/api/v1/data/csv-to-json")} \\\n  -H "Authorization: Bearer $SFT_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"text":"name,city\\nAnna,Yerevan"}'`}</code>
          </pre>
        </div>
      </header>

      <section className="space-y-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-semibold tracking-tight">{s.pickTitle}</h2>
          <p className="text-muted">{s.pickBody}</p>
        </div>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {DEV_SECTIONS.map((id) => (
            <li key={id}>
              <LocalLink href={`/developers/${id}`} className="block h-full">
                <GlassCard className="flex h-full flex-col gap-2 p-5 transition hover:-translate-y-0.5">
                  <span className="grid size-10 place-items-center rounded-xl bg-[#f59e0b] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]">
                    <Icon name={SECTION_ICONS[id]} className="size-5" />
                  </span>
                  <h3 className="font-semibold">{s.sections[id].title}</h3>
                  <p className="text-sm text-muted">{s.sections[id].body}</p>
                  <p className="font-mono text-xs break-words text-subtle">
                    {OPERATIONS.filter((o) => o.category === id)
                      .map((o) => o.id.split("/")[1])
                      .join(" · ")}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-accent">
                    {s.openGuide} <Icon name="arrow-right" className="size-4" />
                  </span>
                </GlassCard>
              </LocalLink>
            </li>
          ))}
          <li>
            <a href={CHROME_STORE_URL} target="_blank" rel="noopener noreferrer" className="block h-full">
              <GlassCard className="flex h-full flex-col gap-2 p-5 transition hover:-translate-y-0.5">
                <span className="grid size-10 place-items-center rounded-xl bg-[#3b82f6] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]">
                  <Icon name="puzzle" className="size-5" />
                </span>
                <h3 className="font-semibold">{d.extensionTitle}</h3>
                <p className="text-sm text-muted">{d.extensionBody}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 pt-1 text-sm font-semibold text-accent">
                  {d.extensionCta} <Icon name="arrow-right" className="size-4" />
                </span>
              </GlassCard>
            </a>
          </li>
          <li>
            <GlassCard className="h-full space-y-2 p-5">
              <h3 className="font-semibold">{s.notAvailableTitle}</h3>
              <p className="text-sm text-muted">{s.notAvailable}</p>
            </GlassCard>
          </li>
        </ul>
      </section>

      <KeyForm s={s.key} />

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={s.quickTitle}>
          <Steps items={s.quickSteps} />
          <Code>{`curl ${absoluteUrl("/api/v1/data/csv-to-json")} \\\n  -H "Authorization: Bearer $SFT_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"text":"name,city\\nAnna,Yerevan"}'`}</Code>
        </Panel>
        <Panel title={s.authTitle}>
          <p className="text-sm leading-relaxed text-muted">{s.auth}</p>
          <h3 className="pt-2 font-semibold">{s.limitsTitle}</h3>
          <ul className="list-disc space-y-1.5 pl-5 text-sm text-muted">
            {s.limits.map((l) => (
              <li key={l}>{fmt(l, numbers)}</li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title={s.errorsTitle} id="errors">
        <p className="text-sm break-words text-muted">{s.errorsIntro}</p>
        <Table head={s.errorHead} rows={Object.entries(API_ERRORS).map(([code, status]) => [status, <code key={code} className="font-mono text-fg">{code}</code>, s.errors[code as ApiErrorCode]])} />
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel title={s.privacyTitle}>
          <p className="text-sm leading-relaxed text-muted">{s.privacy}</p>
        </Panel>
        <Panel title={s.openapiTitle}>
          <p className="text-sm text-muted">{s.openapi}</p>
          <a href="/api/v1/openapi.json" className="inline-block font-mono text-sm break-all text-accent underline">{absoluteUrl("/api/v1/openapi.json")}</a>
        </Panel>
      </div>
    </div>
  );
}
