import { Logo } from "@/components/ui/logo";
import { InstallButton } from "./install-button";
import { LocalLink } from "@/i18n/provider";
import { LOCALE_META, LOCALES, localePath, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { PAGE_LABELS } from "@/content/labels";
import { sections } from "@/config/sections";
import { sectionStrings } from "@/i18n/sections";
import { CONTACT_EMAIL } from "@/config/links";
import { Icon, WithArrows } from "@/components/ui/icon";

export function SiteFooter({ locale }: { locale: Locale }) {
  const t = getDict(locale);
  const link = "text-muted transition hover:text-fg hover:translate-x-0.5 inline-block";
  return (
    <footer className="no-print mx-auto mt-28 max-w-6xl px-4 pb-28 sm:pb-12">
      <div className="glass-strong snow-roof rounded-[28px] p-8 sm:p-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_2.6fr]">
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
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {sections(locale).map((section) => (
              <FooterCol key={section.id} title={section.name} color={section.color}>
                {section.items.slice(0, 7).map((item) => (
                  <li key={item.href}>
                    <LocalLink href={item.href} className={link}>
                      <WithArrows text={item.label} />
                    </LocalLink>
                  </li>
                ))}
              </FooterCol>
            ))}
            <FooterCol title={t.footer.colTools}>
              {[
                ["/tools", sectionStrings(locale).ui.allTools],
                ["/compare", PAGE_LABELS[locale].compare],
                ["/about", PAGE_LABELS[locale].about],
                ["/pricing", t.footer.pricing],
                ["/privacy", t.footer.privacy],
              ].map(([href, label]) => (
                <li key={href}>
                  <LocalLink href={href!} className={link}>
                    {label}
                  </LocalLink>
                </li>
              ))}
              <li>
                <a href={`mailto:${CONTACT_EMAIL}`} className={link}>
                  {CONTACT_EMAIL}
                </a>
              </li>
            </FooterCol>
          </div>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-subtle">
        © {new Date().getFullYear()} {t.site.name}. {t.footer.rights}
      </p>
    </footer>
  );
}

function FooterCol({ title, color, children }: { title: string; color?: string; children: React.ReactNode }) {
  return (
    <nav aria-label={title} className="min-w-0 wrap-anywhere">
      <p className="mb-3 flex items-center gap-2 text-[11px] font-bold tracking-normal text-subtle uppercase sm:text-xs sm:tracking-[0.14em]">
        {color && <span className="size-2 rounded-full" style={{ background: color }} aria-hidden />}
        {title}
      </p>
      <ul className="space-y-2 text-sm">{children}</ul>
    </nav>
  );
}
