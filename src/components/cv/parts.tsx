import { Icon } from "@/components/ui/icon";
import { LocalLink } from "@/i18n/provider";

export function Breadcrumbs({ items }: { items: { name: string; href: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1 text-sm text-subtle">
      {items.map((c, i) => (
        <span key={c.href} className="inline-flex items-center gap-1">
          {i > 0 && <Icon name="chevron-right" className="size-3.5" />}
          {i < items.length - 1 ? (
            <LocalLink href={c.href} className="hover:text-fg">{c.name}</LocalLink>
          ) : (
            <span className="text-muted" aria-current="page">{c.name}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function FaqList({ title, faqs }: { title: string; faqs: { q: string; a: string }[] }) {
  return (
    <section className="max-w-3xl space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="space-y-2">
        {faqs.map((f) => (
          <details key={f.q} className="glass group rounded-2xl p-4 open:pb-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
              <h3>{f.q}</h3>
              <Icon name="chevron-down" className="size-4 shrink-0 text-subtle transition group-open:rotate-180" />
            </summary>
            <p className="mt-2 text-sm leading-relaxed text-muted">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

export function LinkList({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <section className="space-y-4">
      <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {links.map((l) => (
          <li key={l.href}>
            <LocalLink href={l.href} className="glass flex h-full items-center justify-between gap-3 rounded-2xl p-4 font-medium transition hover:-translate-y-0.5">
              {l.label}
              <Icon name="arrow-right" className="size-4 shrink-0 text-accent" />
            </LocalLink>
          </li>
        ))}
      </ul>
    </section>
  );
}
