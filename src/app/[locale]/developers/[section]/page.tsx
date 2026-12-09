import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Code, Panel, Steps, Table } from "@/components/developers/doc-parts";
import { GlassCard } from "@/components/ui/primitives";
import { absoluteUrl } from "@/config/site";
import { LOCALES, localePath, type Locale } from "@/i18n/config";
import { DEV_SECTIONS, devStrings, type DevSection, type DevStrings } from "@/i18n/developers";
import { fmt, getDict } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { localizeTool } from "@/i18n/tool-copy";
import { codeSamples, sampleResponse } from "@/lib/api/examples";
import { paramsSchema } from "@/lib/api/execute";
import { OPERATIONS, type Operation } from "@/lib/api/operations";
import { EMBED_TOOLS } from "@/lib/embed/tools";
import { DocsViewed } from "@/components/developers/docs-viewed";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbLd, pageMetadata } from "@/lib/seo/meta";
import { resolveLocale } from "@/lib/seo/tool-route";
import { Icon } from "@/components/ui/icon";

type Params = { params: Promise<{ locale: string; section: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.flatMap((locale) => DEV_SECTIONS.map((section) => ({ locale, section })));

const isSection = (v: string): v is DevSection => (DEV_SECTIONS as readonly string[]).includes(v);

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { section } = await params;
  const locale = await resolveLocale(params);
  if (!isSection(section)) return {};
  const s = devStrings(locale).sections[section];
  return pageMetadata({ locale, path: `/developers/${section}`, title: `${s.title} · SmartFileTools`, description: s.body, absoluteTitle: true });
}

export default async function DeveloperSectionPage({ params }: Params) {
  const { section } = await params;
  const locale = await resolveLocale(params);
  if (!isSection(section)) notFound();
  const s = devStrings(locale);

  return (
    <div className="space-y-6">
      <DocsViewed />
      <JsonLd
        data={breadcrumbLd([
          { name: getDict(locale).toolPage.breadcrumbHome, path: `/${locale}` },
          { name: s.title, path: `/${locale}/developers` },
          { name: s.sections[section].title, path: `/${locale}/developers/${section}` },
        ])}
      />
      <header className="space-y-3">
        <LocalLink href="/developers" className="inline-flex items-center gap-1.5 text-sm text-subtle hover:text-fg">
          <Icon name="arrow-left" className="size-4" /> {s.back}
        </LocalLink>
        <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-4xl">{s.sections[section].title}</h1>
        <p className="max-w-2xl text-lg text-muted">{s.sections[section].body}</p>
        <nav className="flex flex-wrap gap-1.5">
          {DEV_SECTIONS.map((id) => (
            <LocalLink key={id} href={`/developers/${id}`} aria-current={id === section ? "page" : undefined} className={`rounded-full px-3 py-1.5 text-sm ${id === section ? "bg-grad" : "bg-accent-soft text-muted hover:text-fg"}`}>
              {s.sections[id].title}
            </LocalLink>
          ))}
        </nav>
      </header>
      {section === "mcp" ? <McpGuide s={s} locale={locale} /> : section === "widgets" ? <WidgetGuide s={s} locale={locale} /> : <ApiGuide s={s} locale={locale} category={section} />}
    </div>
  );
}

const describe = (s: DevStrings, key: string, english: string | undefined) => s.ops[key] ?? english ?? "";

async function ApiGuide({ s, locale, category }: { s: DevStrings; locale: Locale; category: string }) {
  const operations = OPERATIONS.filter((o) => o.category === category);
  const responses = await Promise.all(operations.map(sampleResponse));
  return (
    <>
      <Panel title={s.guideTitle}>
        <Steps items={s.guide.api} />
        <p className="text-sm break-words text-muted">{s.jsonBody}</p>
        <p className="text-sm">
          <LocalLink href="/developers#key" className="font-semibold text-accent underline">{s.key.title}</LocalLink>
          {" · "}
          <LocalLink href="/developers#errors" className="font-semibold text-accent underline">{s.errorsTitle}</LocalLink>
        </p>
      </Panel>
      <Panel title={s.endpoints}>
        <ul className="flex flex-wrap gap-1.5">
          {operations.map((o) => (
            <li key={o.id}>
              <a href={`#${o.tool}`} className="inline-block rounded-full bg-[var(--line)] px-2.5 py-1 font-mono text-xs text-muted hover:bg-accent-soft hover:text-fg">{o.id}</a>
            </li>
          ))}
        </ul>
      </Panel>
      {operations.map((o, i) => (
        <OperationDoc key={o.id} s={s} locale={locale} operation={o} response={responses[i]!} />
      ))}
    </>
  );
}

function inputText(s: DevStrings, o: Operation): string | null {
  const spec = o.files;
  if (!spec) return null;
  if (spec.accept === "text") return s.inputTextOrFile;
  const type = s.fileTypes[spec.accept];
  return spec.max === 1 ? fmt(s.inputFile, { type }) : fmt(s.inputFiles, { n: `${spec.min}–${spec.max}`, type });
}

function OperationDoc({ s, locale, operation: o, response }: { s: DevStrings; locale: Locale; operation: Operation; response: string | null }) {
  const schema = paramsSchema(o);
  const fields = Object.entries(schema.properties ?? {});
  const samples = codeSamples(o, absoluteUrl("/").replace(/\/$/, ""));
  const input = inputText(s, o);
  return (
    <GlassCard className="min-w-0 scroll-mt-24 space-y-4 p-6" id={o.tool}>
      <div className="space-y-1">
        <h2 className="font-mono text-base font-semibold break-all">POST /api/v1/{o.id}</h2>
        <p className="text-sm text-muted">{locale === "en" ? o.summary : describe(s, o.id, o.summary)}</p>
        {input && (
          <p className="text-sm">
            <span className="font-semibold">{s.input}: </span>
            <span className="text-muted">{input}</span>
          </p>
        )}
      </div>
      {fields.length === 0 ? (
        <p className="text-sm text-subtle">{s.noFields}</p>
      ) : (
        <Table
          head={s.fieldHead}
          rows={fields.map(([name, f]) => [
            <span key={name}>
              <code className="font-mono text-fg">{name}</code>
              <span className="block text-xs text-subtle">{schema.required?.includes(name) ? s.required : s.optional}</span>
            </span>,
            f.enum ? f.enum.join(" | ") : (f.type ?? "object"),
            describe(s, `${o.id}.${name}`, f.description),
          ])}
        />
      )}
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">{s.request}</h3>
        {([["curl", samples.curl], ["JavaScript (Node.js 18+)", samples.javascript], ["Python (requests)", samples.python]] as const).map(([label, code], i) => (
          <details key={label} open={i === 0} className="rounded-2xl">
            <summary className="cursor-pointer py-1 text-sm font-medium text-muted">{label}</summary>
            <Code>{code}</Code>
          </details>
        ))}
      </div>
      <div className="space-y-2">
        <h3 className="text-sm font-semibold">{s.response}</h3>
        {response ? <Code>{response}</Code> : <p className="text-sm text-muted">{o.id === "pdf/split" ? s.responseZip : s.responseFile}</p>}
      </div>
    </GlassCard>
  );
}

function McpGuide({ s, locale }: { s: DevStrings; locale: Locale }) {
  const url = absoluteUrl("/api/mcp");
  return (
    <>
      <Panel title={s.guideTitle}>
        <Steps items={s.guide.mcp} />
        <p className="text-sm">
          <LocalLink href="/developers#key" className="font-semibold text-accent underline">{s.key.title}</LocalLink>
        </p>
      </Panel>
      <Panel title={s.mcp.connectTitle}>
        <Code label={s.mcp.claudeCode}>{`claude mcp add --transport http smartfiletools ${url} \\\n  --header "Authorization: Bearer $SFT_KEY"`}</Code>
        <Code label={s.mcp.config}>{JSON.stringify({ mcpServers: { smartfiletools: { type: "http", url, headers: { Authorization: "Bearer <key>" } } } }, null, 2)}</Code>
        <Code label={s.mcp.testTitle}>{`curl ${url} \\\n  -H "Authorization: Bearer $SFT_KEY" \\\n  -H "Content-Type: application/json" \\\n  -H "Accept: application/json, text/event-stream" \\\n  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list"}'`}</Code>
      </Panel>
      <Panel title={s.mcp.filesTitle}>
        <p className="text-sm break-words text-muted">{s.mcp.files}</p>
      </Panel>
      <Panel title={s.mcp.toolsTitle}>
        <Table head={[s.mcp.toolsTitle, s.fieldHead[2]]} rows={OPERATIONS.map((o) => [<code key={o.tool} className="font-mono text-fg">{o.tool}</code>, locale === "en" ? o.summary : describe(s, o.id, o.summary)])} />
      </Panel>
    </>
  );
}

function WidgetGuide({ s, locale }: { s: DevStrings; locale: Locale }) {
  const src = absoluteUrl(`/embed/${locale}/merge`);
  const snippet = `<iframe
  id="sft"
  src="${src}"
  title="SmartFileTools"
  style="width:100%;height:560px;border:0;border-radius:16px"
  allow="clipboard-write"
></iframe>
<script>
  addEventListener("message", (e) => {
    const frame = document.getElementById("sft");
    if (e.source === frame.contentWindow && e.data?.source === "smartfiletools" && e.data.type === "height") {
      frame.style.height = e.data.height + "px";
    }
  });
</script>`;
  return (
    <>
      <Panel title={s.guideTitle}>
        <Steps items={s.guide.widgets} />
      </Panel>
      <Panel title={s.widgets.snippetTitle}>
        <Code>{snippet}</Code>
      </Panel>
      <Panel title={s.widgets.optionsTitle}>
        <ul className="list-disc space-y-1.5 pl-5 text-sm break-words text-muted">
          {s.widgets.options.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
      </Panel>
      <Panel title={s.widgets.listTitle}>
        <ul className="grid gap-2 sm:grid-cols-2">
          {EMBED_TOOLS.map(({ slug, tool }) => (
            <li key={slug} className="min-w-0 rounded-2xl bg-[var(--line)] p-3 text-sm">
              <p className="font-semibold">{localizeTool(tool, locale).name}</p>
              <p className="font-mono text-xs break-all text-subtle">/embed/{locale}/{slug}</p>
              {/* A plain link: the widget has its own root layout. */}
              <a href={`/embed/${locale}/${slug}`} target="_blank" rel="noopener" className="text-accent underline">{s.widgets.preview}</a>
              {" · "}
              <a href={localePath(locale, tool.href)} className="text-subtle underline">SmartFileTools</a>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
