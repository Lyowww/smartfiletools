import { Icon, type UiIcon } from "@/components/ui/icon";
import { SectionHeading } from "@/components/ui/primitives";
import { FLAGS } from "@/config/flags";
import { SECTION_COLORS, sectionOfHref } from "@/config/section-colors";
import type { Locale } from "@/i18n/config";
import { LocalLink } from "@/i18n/provider";
import { CV_BUILDER_PATH } from "@/lib/cv/routes";

type Id = "ocr" | "summary" | "exam" | "translate" | "cv" | "site";

interface Example {
  title: string;
  have: string;
  get: string[];
}

const EXAMPLES: { id: Id; href: string; icon: UiIcon; on?: boolean }[] = [
  { id: "ocr", href: "/armenian-ocr", icon: "scan" },
  { id: "summary", href: "/ai/document-summarizer", icon: "summary" },
  { id: "exam", href: "/exam-ai", icon: "exam", on: FLAGS.examAi },
  { id: "translate", href: "/translate", icon: "translate" },
  { id: "cv", href: CV_BUILDER_PATH, icon: "cv" },
  { id: "site", href: "/websites", icon: "browser" },
];

// TODO: native review (Armenian)
const COPY: Record<Locale, { title: string; items: Record<Id, Example> }> = {
  en: {
    title: "Here is what you can do",
    items: {
      ocr: { title: "Take text from a photo", have: "A photo of an Armenian page", get: ["Text you can copy and edit"] },
      summary: { title: "Shorten a long document", have: "A 30-page PDF", get: ["The key points", "on half a page"] },
      exam: { title: "Get help with an exercise", have: "A photo of the question: 2x + 6 = 14", get: ["x = 4", "with an explanation"] },
      translate: { title: "Translate a whole file", have: "contract.docx in Russian", get: ["contract.docx in Armenian"] },
      cv: { title: "Make a CV", have: "Your name, work and skills", get: ["A ready CV in PDF or Word"] },
      site: { title: "Publish a website", have: "A café name and menu", get: ["my-cafe.smartfiletools.app"] },
    },
  },
  hy: {
    title: "Ահա թե ինչ կարող եք անել",
    items: {
      ocr: { title: "Հանել տեքստը լուսանկարից", have: "Հայերեն էջի լուսանկար", get: ["Տեքստ, որը կարելի է պատճենել և խմբագրել"] },
      summary: { title: "Կրճատել երկար փաստաթուղթը", have: "30 էջանոց PDF", get: ["Հիմնական մտքերը", "կես էջում"] },
      exam: { title: "Օգնություն վարժության հարցում", have: "Հարցի լուսանկար՝ 2x + 6 = 14", get: ["x = 4", "բացատրությամբ"] },
      translate: { title: "Թարգմանել ամբողջ ֆայլը", have: "contract.docx ռուսերեն", get: ["contract.docx հայերեն"] },
      cv: { title: "Կազմել CV", have: "Ձեր անունը, աշխատանքը և հմտությունները", get: ["Պատրաստի CV՝ PDF կամ Word"] },
      site: { title: "Հրապարակել կայք", have: "Սրճարանի անուն և մենյու", get: ["my-cafe.smartfiletools.app"] },
    },
  },
  ru: {
    title: "Вот что здесь можно сделать",
    items: {
      ocr: { title: "Извлечь текст из фото", have: "Фото страницы на армянском", get: ["Текст, который можно копировать и править"] },
      summary: { title: "Сократить длинный документ", have: "PDF на 30 страниц", get: ["Главные мысли", "на полстраницы"] },
      exam: { title: "Разобраться с заданием", have: "Фото задачи: 2x + 6 = 14", get: ["x = 4", "с объяснением"] },
      translate: { title: "Перевести файл целиком", have: "contract.docx на русском", get: ["contract.docx на армянском"] },
      cv: { title: "Составить резюме", have: "Имя, опыт и навыки", get: ["Готовое резюме в PDF или Word"] },
      site: { title: "Опубликовать сайт", have: "Название кафе и меню", get: ["my-cafe.smartfiletools.app"] },
    },
  },
};

/** Shows what the site can do as "what you have → what you get", one card per job. */
export function HomeExamples({ locale }: { locale: Locale }) {
  const s = COPY[locale];
  return (
    <div className="space-y-6">
      <SectionHeading title={s.title} />
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {EXAMPLES.filter((x) => x.on !== false).map((x) => {
          const e = s.items[x.id];
          const color = SECTION_COLORS[sectionOfHref(x.href)];
          return (
            <li key={x.id}>
              <LocalLink href={x.href} className="glass group flex h-full flex-col gap-3 rounded-[var(--radius)] p-5 transition hover:-translate-y-1">
                <span className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)]" style={{ background: color }}>
                    <Icon name={x.icon} className="size-5" />
                  </span>
                  <span className="font-semibold">{e.title}</span>
                </span>
                <span className="block text-sm text-muted">{e.have}</span>
                <span className="mt-auto flex items-center gap-2 rounded-xl px-3.5 py-3" style={{ background: `${color}1f` }}>
                  <Icon name="arrow-right" className="size-4 shrink-0 text-subtle" />
                  <span className="min-w-0 text-sm font-semibold break-words">{e.get.join(" ")}</span>
                </span>
              </LocalLink>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
