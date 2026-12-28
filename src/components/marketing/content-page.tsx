import { Fold } from "@/components/marketing/fold";
import type { ReactNode } from "react";
import { JsonLd } from "@/components/seo/json-ld";
import { Icon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/primitives";
import { LocalLink } from "@/i18n/provider";

export interface ContentTable {
  head: string[];
  rows: string[][];
}
export interface ContentSection {
  h: string;
  paras?: string[];
  bullets?: string[];
  table?: ContentTable;
  /** Small print under the section (for example, "as of" dates). */
  note?: string;
}
export interface ContentCta {
  title: string;
  text?: string;
  buttons: { href: string; label: string; variant?: "primary" | "secondary" }[];
}

/**
 * One layout for the marketing and explainer pages (extension, about, comparisons): breadcrumb, a one-sentence
 * answer near the top, sections, an optional comparison table, FAQ and a call to action.
 */
export function ContentPage({
  title,
  answer,
  lead,
  crumbs,
  sections,
  faqs,
  faqTitle,
  cta,
  ld,
  before,
}: {
  title: string;
  /** The single sentence AI assistants and search snippets can quote. */
  answer: string;
  lead?: string;
  crumbs: { name: string; href: string }[];
  sections: ContentSection[];
  faqs?: { q: string; a: string }[];
  faqTitle?: string;
  cta?: ContentCta;
  ld: Record<string, unknown>[];
  before?: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-12">
      <header className="space-y-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-subtle">
          {crumbs.map((c, i) => (
            <span key={c.href} className="inline-flex items-center gap-1">
              {i > 0 && <Icon name="chevron-right" className="size-3.5" />}
              {i < crumbs.length - 1 ? (
                <LocalLink href={c.href} className="hover:text-fg">
                  {c.name}
                </LocalLink>
              ) : (
                <span className="text-muted" aria-current="page">
                  {c.name}
                </span>
              )}
            </span>
          ))}
        </nav>
        <h1 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h1>
        <p className="max-w-3xl text-lg leading-relaxed text-fg">{answer}</p>
        {lead && <p className="max-w-3xl text-muted">{lead}</p>}
      </header>

      {before}

      <div className="space-y-2">
        {sections.map((s) => {
          const body = <SectionBody section={s} />;
          // A comparison table is what the visitor came for, so it stays open.
          return s.table ? (
            <section key={s.h} className="space-y-4 py-2">
              <h2 className="text-xl font-semibold tracking-tight">{s.h}</h2>
              {body}
            </section>
          ) : (
            <Fold key={s.h} title={s.h}>{body}</Fold>
          );
        })}
        {faqs && faqs.length > 0 && (
          <Fold title={faqTitle ?? ""}>
            {faqs.map((f) => (
              <details key={f.q} className="group border-t border-line pt-3">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-medium">
                  <h3>{f.q}</h3>
                  <Icon name="chevron-down" className="size-4 shrink-0 text-subtle transition group-open:rotate-180" />
                </summary>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
              </details>
            ))}
          </Fold>
        )}
      </div>

      {cta && (
        <section className="glass-strong snow-roof space-y-4 rounded-[28px] p-6 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight">{cta.title}</h2>
          {cta.text && <p className="text-muted">{cta.text}</p>}
          <div className="flex flex-wrap gap-3">
            {cta.buttons.map((b) => (
              <LinkButton key={b.href} href={b.href} variant={b.variant ?? "primary"} className="h-auto! min-h-11 max-w-full py-2 text-center whitespace-normal!">
                {b.label}
              </LinkButton>
            ))}
          </div>
        </section>
      )}

      <JsonLd data={ld} />
    </div>
  );
}

function SectionBody({ section: s }: { section: ContentSection }) {
  return (
    <>
      {s.paras?.map((p) => (
        <p key={p.slice(0, 48)} className="text-sm leading-relaxed text-muted">
          {p}
        </p>
      ))}
      {s.bullets && (
        <ul className="space-y-2">
          {s.bullets.map((b) => (
            <li key={b.slice(0, 48)} className="flex gap-3 text-sm leading-relaxed text-muted">
              <Icon name="check" className="mt-1 size-4 shrink-0 text-success" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      )}
      {s.table && (
        <div className="glass overflow-x-auto rounded-2xl">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--line)]">
                {s.table.head.map((h) => (
                  <th key={h} scope="col" className="p-3 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {s.table.rows.map((r) => (
                <tr key={r[0]} className="border-b border-[var(--line)] last:border-0">
                  {r.map((c, i) => (i === 0 ? (
                    <th key={i} scope="row" className="p-3 align-top font-medium">
                      {c}
                    </th>
                  ) : (
                    <td key={i} className="p-3 align-top text-muted">
                      {c}
                    </td>
                  )))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {s.note && <p className="text-xs text-subtle">{s.note}</p>}
    </>
  );
}
