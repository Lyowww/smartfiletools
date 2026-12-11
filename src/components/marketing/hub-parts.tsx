import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { LocalLink } from "@/i18n/provider";

/** Left-aligned heading of a section page: breadcrumbs, a large title and one line about it. */
export function HubHeader({ home, name, title, lead, children }: { home: string; name: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <header className="space-y-4">
      <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-subtle">
        <LocalLink href="/" className="hover:text-fg">{home}</LocalLink>
        <Icon name="chevron-right" className="size-3.5" />
        <span className="text-muted" aria-current="page">{name}</span>
      </nav>
      <h1 className="text-gradient max-w-3xl text-balance pb-1 text-4xl font-bold tracking-tight sm:text-6xl">{title}</h1>
      <p className="max-w-2xl text-lg leading-relaxed text-muted">{lead}</p>
      {children}
    </header>
  );
}

/** Questions that open on click. */
export function Faq({ title, items }: { title: string; items: { q: string; a: string }[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="space-y-2">
        {items.map((f) => (
          <details key={f.q} className="glass group rounded-2xl p-4 open:pb-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              {f.q}
              <Icon name="chevron-down" className="size-4 shrink-0 text-subtle transition group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
