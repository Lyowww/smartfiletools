import { JsonLd } from "@/components/seo/json-ld";
import type { Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { sectionStrings } from "@/i18n/sections";
import { breadcrumbLd, faqLd } from "@/lib/seo/meta";
import { Faq, HubHeader } from "./hub-parts";
import { SitePicker } from "./site-picker";

// TODO: native review (Armenian)
const COPY: Record<Locale, { title: string; lead: string; templates: string; steps: string[]; questions: string; faqs: { q: string; a: string }[] }> = {
  en: {
    title: "Build your website from a template.",
    lead: "Pick a design, change the text, photos and colours, then publish it with your own link. No code, and no sign-up until you publish.",
    templates: "Choose a template",
    steps: ["Pick a template", "Edit it in your browser", "Sign in and publish"],
    questions: "Questions",
    faqs: [
      { q: "Is the website builder free?", a: "Yes. Building, editing and publishing with a free name.smartfiletools.app link cost nothing." },
      { q: "Do I need an account?", a: "Not to build. Your website is saved in this browser. You sign in only to publish it." },
      { q: "Can I use my own domain?", a: "Yes. After publishing, you can connect your own domain from My websites." },
    ],
  },
  hy: {
    title: "Ստեղծեք ձեր կայքը ձևանմուշից։",
    lead: "Ընտրեք դիզայն, փոխեք տեքստը, նկարներն ու գույները և հրապարակեք ձեր հղումով։ Կոդ պետք չէ, իսկ մուտք գործել պետք է միայն հրապարակելիս։",
    templates: "Ընտրեք ձևանմուշ",
    steps: ["Ընտրեք ձևանմուշ", "Խմբագրեք բրաուզերում", "Մուտք գործեք և հրապարակեք"],
    questions: "Հարցեր",
    faqs: [
      { q: "Կայքերի կառուցիչն անվճա՞ր է։", a: "Այո։ Կառուցելը, խմբագրելը և անվճար name.smartfiletools.app հղումով հրապարակելը անվճար են։" },
      { q: "Հաշիվ պե՞տք է։", a: "Կառուցելու համար՝ ոչ։ Կայքը պահվում է այս բրաուզերում։ Մուտք գործում եք միայն հրապարակելու համար։" },
      { q: "Կարո՞ղ եմ օգտագործել իմ դոմենը։", a: "Այո։ Հրապարակելուց հետո կարող եք միացնել ձեր դոմենը «Իմ կայքերը» բաժնից։" },
    ],
  },
  ru: {
    title: "Создайте свой сайт по шаблону.",
    lead: "Выберите дизайн, измените тексты, фото и цвета и опубликуйте по своей ссылке. Без кода, а вход нужен только для публикации.",
    templates: "Выберите шаблон",
    steps: ["Выберите шаблон", "Отредактируйте в браузере", "Войдите и опубликуйте"],
    questions: "Вопросы",
    faqs: [
      { q: "Конструктор сайтов бесплатный?", a: "Да. Создание, редактирование и публикация по бесплатной ссылке name.smartfiletools.app ничего не стоят." },
      { q: "Нужен ли аккаунт?", a: "Для создания нет. Сайт сохраняется в этом браузере. Вход нужен только для публикации." },
      { q: "Можно подключить свой домен?", a: "Да. После публикации свой домен подключается в разделе «Мои сайты»." },
    ],
  },
};

/** The public page of the website builder: every template, open to visitors and search engines. */
export function WebsitesHub({ locale }: { locale: Locale }) {
  const s = COPY[locale];
  const home = getDict(locale).toolPage.breadcrumbHome;
  const name = sectionStrings(locale).names.websites;
  return (
    <div className="space-y-12">
      <HubHeader home={home} name={name} title={s.title} lead={s.lead}>
        <ol className="flex flex-wrap gap-2 pt-1">
          {s.steps.map((step, i) => (
            <li key={step} className="glass flex items-center gap-2 rounded-full px-4 py-2 text-sm">
              <span className="text-grad-accent font-bold">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </HubHeader>
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-tight">{s.templates}</h2>
        <SitePicker />
      </section>
      <Faq title={s.questions} items={s.faqs} />
      <JsonLd data={[breadcrumbLd([{ name: home, path: `/${locale}` }, { name, path: `/${locale}/websites` }]), faqLd(s.faqs)]} />
    </div>
  );
}
