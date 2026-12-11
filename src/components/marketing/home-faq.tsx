import { Icon, type UiIcon } from "@/components/ui/icon";
import { LinkButton } from "@/components/ui/primitives";
import { LocalLink } from "@/i18n/provider";

/** Icon, colour and destination of each question, in the order of `home.faq` in the dictionaries. */
const LOOKS: { icon: UiIcon; color: string; href: string }[] = [
  { icon: "sparkles", color: "#14b8a6", href: "/tools" },
  { icon: "shield", color: "#3b82f6", href: "/pdf" },
  { icon: "convert", color: "#6366f1", href: "/convert" },
  { icon: "scan", color: "#f59e0b", href: "/ocr" },
  { icon: "cv", color: "#ef4444", href: "/cv-builder" },
  { icon: "grid", color: "#64748b", href: "/tools" },
  { icon: "globe", color: "#a855f7", href: "/armenian-ocr" },
  { icon: "puzzle", color: "#ec4899", href: "/chrome-extension" },
];

interface Props {
  title: string;
  lead: string;
  more: { title: string; body: string; button: string };
  items: { q: string; a: string; tag: string; link: string }[];
}

/** Home page questions: a colour per topic, a short verdict you can read at a glance and a button to try it. */
export function HomeFaq({ title, lead, more, items }: Props) {
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]">
      <div className="space-y-5 text-center lg:sticky lg:top-24 lg:text-left">
        <h2 className="text-gradient text-balance pb-1 text-3xl font-bold tracking-tight sm:text-5xl">{title}</h2>
        <p className="mx-auto max-w-md leading-relaxed text-muted lg:mx-0">{lead}</p>
        <div className="glass-strong hidden space-y-3 rounded-3xl p-5 lg:block">
          <p className="font-semibold">{more.title}</p>
          <p className="text-sm leading-relaxed text-muted">{more.body}</p>
          <LinkButton href="/ai">
            <Icon name="sparkles" className="size-4" /> {more.button}
          </LinkButton>
        </div>
      </div>
      <div className="space-y-2.5">
        {items.map((f, i) => {
          const look = LOOKS[i % LOOKS.length]!;
          return (
            // The shared name lets only one answer stay open at a time.
            <details key={f.q} name="home-faq" open={i === 0} className="glass group rounded-2xl transition hover:-translate-y-0.5 open:translate-y-0 open:shadow-[var(--shadow)]">
              <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 p-3 sm:gap-4 sm:p-4 [&::-webkit-details-marker]:hidden">
                <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] transition group-open:scale-110 group-hover:-rotate-6" style={{ background: look.color }}>
                  <Icon name={look.icon} className="size-5" />
                </span>
                <span className="min-w-0 flex-1 font-semibold">{f.q}</span>
                <span className="hidden shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap sm:inline" style={{ background: `color-mix(in srgb, ${look.color} 16%, transparent)` }}>
                  {f.tag}
                </span>
                <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--line)] transition duration-300 group-open:rotate-45">
                  <Icon name="plus" className="size-4" />
                </span>
              </summary>
              <div className="animate-pop space-y-3 px-3 pb-4 sm:pr-14 sm:pb-5 sm:pl-[4.5rem]">
                <p className="text-sm leading-relaxed text-muted">{f.a}</p>
                <LocalLink href={look.href} className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline">
                  {f.link} <Icon name="arrow-right" className="size-4" />
                </LocalLink>
              </div>
            </details>
          );
        })}
      </div>
    </div>
  );
}
