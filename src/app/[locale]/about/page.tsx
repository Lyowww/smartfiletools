import { ContentPage } from "@/components/marketing/content-page";
import { CONTACT_EMAIL, SAME_AS } from "@/config/links";
import { absoluteUrl, SITE } from "@/config/site";
import { ABOUT } from "@/content/about";
import { PAGE_LABELS } from "@/content/labels";
import { localePath } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { breadcrumbLd, faqLd, pageMetadata } from "@/lib/seo/meta";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";

export async function generateMetadata({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = ABOUT[locale];
  return pageMetadata({ locale, path: "/about", title: c.metaTitle, description: c.metaDescription, absoluteTitle: true });
}

export default async function AboutPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  const c = ABOUT[locale];
  const t = getDict(locale);
  const path = localePath(locale, "/about");
  const contact = CONTACT_EMAIL ? c.contactEmail.replace("{email}", CONTACT_EMAIL) : c.contactNoEmail;
  const ld = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: c.title,
      url: absoluteUrl(path),
      description: c.metaDescription,
      about: { "@type": "Organization", name: SITE.name, url: SITE.url },
      author: { "@type": "Person", name: "Lyova Hovhannisyan", jobTitle: "Founder and developer", address: { "@type": "PostalAddress", addressLocality: "Yerevan", addressCountry: "AM" }, ...(SAME_AS.length ? { sameAs: SAME_AS } : {}) },
    },
    breadcrumbLd([
      { name: t.toolPage.breadcrumbHome, path: `/${locale}` },
      { name: PAGE_LABELS[locale].about, path },
    ]),
    faqLd(c.faqs),
  ];
  return (
    <ContentPage
      title={c.title}
      answer={c.answer}
      crumbs={[
        { name: t.toolPage.breadcrumbHome, href: "/" },
        { name: PAGE_LABELS[locale].about, href: "/about" },
      ]}
      sections={[...c.sections, { h: c.contactH, paras: [contact] }]}
      faqs={c.faqs}
      faqTitle={c.faqTitle}
      ld={ld}
    />
  );
}
