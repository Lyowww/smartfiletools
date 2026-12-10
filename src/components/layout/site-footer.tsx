import { Logo } from "@/components/ui/logo";
import { InstallButton } from "./install-button";
import { LocalLink } from "@/i18n/provider";
import { LOCALE_META, LOCALES, localePath, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { localizeTool } from "@/i18n/tool-copy";
import { PAGE_LABELS } from "@/content/labels";
import { cvUi } from "@/content/cv/ui";
import { PDF_TOOLS } from "@/lib/seo/tools";
import { pairSlug, POPULAR_PAIRS } from "@/lib/convert/pairs";
import { Icon, ArrowTo } from "@/components/ui/icon";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const link = "text-muted transition hover:text-fg hover:translate-x-0.5 inline-block";
  return (
    <footer className="no-print mx-auto mt-28 max-w-6xl px-4 pb-28 sm:pb-12">
      <div className="glass-strong snow-roof rounded-[32px] p-8 sm:p-10">
        <div className="grid gap-10 lg:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div className="space-y-4">
            <Logo />
            <p className="max-w-xs text-sm leading-relaxed text-muted">{t.site.oneLiner}</p>
            <p className="free-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold">
              <Icon name="sparkles" className="size-3.5" /> {t.free.badge}
            </p>
            <InstallButton />
            <ul className="flex flex-wrap gap-2 pt-1" aria-label={t.nav.language}>
              {LOCALES.map((l) => (
                <li key={l}>
                  <a href={localePath(l, "/")} hrefLang={LOCALE_META[l].htmlLang} lang={LOCALE_META[l].htmlLang} className={`rounded-full bg-[var(--line)] px-3 py-1 text-xs font-medium transition hover:bg-accent-soft ${l === locale ? "bg-accent-soft text-fg" : "text-muted"}`}>
                    {LOCALE_META[l].label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <FooterCol title={t.footer.colPdf}>
            {PDF_TOOLS.slice(0, 8).map((tool) => (
              <li key={tool.id}>
                <LocalLink href={tool.href} className={link}>
                  {localizeTool(tool, locale).name}
                </LocalLink>
              </li>
            ))}
          </FooterCol>
          <FooterCol title={t.footer.colTools}>
            {[
              ["/convert", t.nav.convert],
              ["/image-to-text", t.nav.ocr],
              ["/armenian-ocr", "Armenian OCR"],
              ["/cv-builder", t.nav.cv],
              ["/cv", cvUi(locale).hub],
              ["/translate", t.nav.translate],
              ["/ai", t.nav.ai],
              ["/exam-ai", t.nav.exam],
              ["/chrome-extension", PAGE_LABELS[locale].extension],
              ["/compare", PAGE_LABELS[locale].compare],
              ["/about", PAGE_LABELS[locale].about],
              ["/developers", "API & MCP"],
              ["/pricing", t.footer.pricing],
              ["/privacy", t.footer.privacy],
            ].map(([href, label]) => (
              <li key={href}>
                <LocalLink href={href!} className={link}>
                  {label}
                </LocalLink>
              </li>
            ))}
          </FooterCol>
          <FooterCol title={t.footer.colConvert}>
            {POPULAR_PAIRS.slice(0, 10).map(([a, b]) => (
              <li key={pairSlug(a, b)}>
                <LocalLink href={`/convert/${pairSlug(a, b)}`} className={link}>
                  {t.formats[a].name}
                  <ArrowTo />
                  {t.formats[b].name}
                </LocalLink>
              </li>
            ))}
          </FooterCol>
        </div>
      </div>
      <div aria-hidden className="snow-icicles relative h-0" />
      <p className="mt-6 text-center text-xs text-subtle">
        © {new Date().getFullYear()} {t.site.name}. {t.footer.rights}
      </p>
    </footer>
  );
}

function FooterCol({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title}>
      <p className="mb-3 text-xs font-bold tracking-[0.16em] text-subtle uppercase">{title}</p>
      <ul className="space-y-2 text-sm">{children}</ul>
    </nav>
  );
}
