import { Icon, type UiIcon } from "@/components/ui/icon";
import { SECTION_COLORS } from "@/config/section-colors";
import type { Locale } from "@/i18n/config";
import { LocalLink } from "@/i18n/provider";
import { CV_BUILDER_PATH, CV_HUB_PATH } from "@/lib/cv/routes";

interface Card {
  title: string;
  cta: string;
  more: string[];
}

// TODO: native review (Armenian)
const COPY: Record<Locale, Record<"files" | "ai" | "cv" | "websites", Card>> = {
  en: {
    files: { title: "Files & PDF", cta: "Open PDF tools", more: ["Convert", "OCR"] },
    ai: { title: "AI tools", cta: "Try the AI tools", more: ["Summarize", "Translate"] },
    cv: { title: "CV builder", cta: "Build my CV", more: ["Examples and guides"] },
    websites: { title: "Website builder", cta: "Make a website", more: ["My websites"] },
  },
  hy: {
    files: { title: "Ֆայլեր և PDF", cta: "Բացել PDF գործիքները", more: ["Փոխարկել", "OCR"] },
    ai: { title: "AI գործիքներ", cta: "Փորձել AI գործիքները", more: ["Ամփոփել", "Թարգմանել"] },
    cv: { title: "CV կազմող", cta: "Կազմել իմ CV-ն", more: ["Օրինակներ և ուղեցույցներ"] },
    websites: { title: "Կայքերի կառուցիչ", cta: "Ստեղծել կայք", more: ["Իմ կայքերը"] },
  },
  ru: {
    files: { title: "Файлы и PDF", cta: "Открыть PDF-инструменты", more: ["Конвертер", "OCR"] },
    ai: { title: "ИИ-инструменты", cta: "Попробовать ИИ", more: ["Сократить", "Перевести"] },
    cv: { title: "Конструктор резюме", cta: "Составить резюме", more: ["Примеры и советы"] },
    websites: { title: "Конструктор сайтов", cta: "Сделать сайт", more: ["Мои сайты"] },
  },
};

/** The home page's first screen: one large card for each of the four things the site does. */
export function HomeStart({ locale }: { locale: Locale }) {
  const c = COPY[locale];
  const cards: { card: Card; icon: UiIcon; color: string; href: string; more: string[] }[] = [
    { card: c.files, icon: "pdf", color: SECTION_COLORS.pdf, href: "/pdf", more: ["/convert", "/ocr"] },
    { card: c.ai, icon: "sparkles", color: SECTION_COLORS.ai, href: "/ai", more: ["/ai/document-summarizer", "/translate"] },
    { card: c.cv, icon: "cv", color: SECTION_COLORS.cv, href: CV_BUILDER_PATH, more: [CV_HUB_PATH] },
    { card: c.websites, icon: "browser", color: SECTION_COLORS.websites, href: "/websites", more: ["/dashboard/websites"] },
  ];
  return (
    <ul className="mx-auto mt-10 grid max-w-6xl grid-cols-2 gap-2 text-left sm:gap-3 lg:grid-cols-4">
      {cards.map(({ card, icon, color, href, more }) => (
        <li key={href} className="glass-strong snow-roof flex flex-col rounded-[var(--radius)] transition hover:-translate-y-1">
          <LocalLink href={href} className="group flex flex-1 flex-col gap-2 p-3.5 sm:gap-3 sm:p-5">
            <span className="grid size-10 place-items-center sm:size-12 rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: color }}>
              <Icon name={icon} className="size-6" />
            </span>
            <span className="text-base font-semibold tracking-tight sm:text-xl">{card.title}</span>
            <span className="mt-auto inline-flex items-center gap-1 pt-2 text-sm font-semibold text-accent group-hover:underline">
              {card.cta} <Icon name="arrow-right" className="size-4" />
            </span>
          </LocalLink>
          <p className="flex flex-wrap gap-x-4 gap-y-1 border-t border-line px-3.5 py-3 text-xs sm:px-5">
            {more.map((to, i) => (
              <LocalLink key={to} href={to} className="text-muted hover:text-fg hover:underline">
                {card.more[i]}
              </LocalLink>
            ))}
          </p>
        </li>
      ))}
    </ul>
  );
}
