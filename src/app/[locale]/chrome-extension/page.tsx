import { ContentPage } from "@/components/marketing/content-page";
import { buttonClass } from "@/components/ui/primitives";
import { absoluteUrl, SITE } from "@/config/site";
import { CHROME_STORE_URL } from "@/config/links";
import { PAGE_LABELS } from "@/content/labels";
import { EXTENSION } from "@/content/extension";
import { LOCALE_META, LOCALES, localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = EXTENSION[locale];
  return pageMetadata({ locale, path: "/chrome-extension", title: c.metaTitle, description: c.metaDescription, absoluteTitle: true });
}

export default async function ChromeExtensionPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = EXTENSION[locale];
  const t = getDict(locale);
  const path = localePath(locale, "/chrome-extension");
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "SmartFileTools",
      description: c.metaDescription,
      url: absoluteUrl(path),
      applicationCategory: "UtilitiesApplication",
      operatingSystem: "Chrome",
      isAccessibleForFree: true,
      inLanguage: LOCALES.map((l) => LOCALE_META[l].htmlLang),
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
      ...(CHROME_STORE_URL ? { downloadUrl: CHROME_STORE_URL, installUrl: CHROME_STORE_URL } : {}),
    },
    breadcrumbLd([
      { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
      { name: PAGE_LABELS[locale].extension, path },
    ]),
    faqLd(c.faqs),
  ];
  return (
    <ContentPage
      title={c.title}
      answer={c.answer}
      lead={c.lead}
      crumbs={[
        { name: t.toolPage.breadcrumbHome, href: "/" },
        { name: PAGE_LABELS[locale].extension, href: "/chrome-extension" },
      ]}
      before={
        <div className="space-y-6">
          <div className="flex flex-wrap items-center gap-3">
            {CHROME_STORE_URL ? (
              <a href={CHROME_STORE_URL} className={buttonClass("primary", "lg")} rel="noopener">
                {c.addToChrome}
              </a>
            ) : (
              <>
                <span aria-disabled="true" className={buttonClass("secondary", "lg", "cursor-not-allowed opacity-70")}>
                  {c.comingSoon}
                </span>
                <p className="text-sm text-subtle">{c.comingSoonNote}</p>
              </>
            )}
          </div>
          {/* TODO: replace with a real screenshot or GIF of the extension (public/extension/demo.gif). */}
          <div role="img" aria-label={c.screenshotAlt} className="glass grid h-56 place-items-center rounded-[28px] border border-dashed border-[var(--line)] text-sm text-subtle">
            {c.screenshotNote}
          </div>
        </div>
      }
      sections={c.sections}
      faqs={c.faqs}
      faqTitle={c.faqTitle}
      cta={{ title: c.ctaTitle, text: c.ctaText, buttons: [{ href: "/", label: c.ctaButton }] }}
      ld={ld}
    />
  );
}
