import { Icon } from "@/components/ui/icon";
import { GlassCard, LinkButton } from "@/components/ui/primitives";
import type { Locale } from "@/i18n/config";
import { armenianCvPath, CV_HUB_PATH } from "@/lib/cv/routes";
import { TEMPLATES } from "@/lib/cv/templates";

const N = TEMPLATES.length;

// TODO: native review (Armenian): home page, CV builder and Armenian OCR sections of /hy
const COPY: Record<Locale, Record<"cv" | "ocr", { title: string; body: string; points: string[]; cta: string; second?: string }>> = {
  en: {
    cv: {
      title: "Free CV Builder with AI — in Armenian, Russian and English",
      body: "Make a CV in your browser, let AI polish or translate it, and download a PDF or Word file.",
      points: [`${N} free templates`, "No sign-up and no watermark", "AI rewriting and translation, with a fair daily limit"],
      cta: "Open the Armenian CV builder",
      second: "CV examples and guides",
    },
    ocr: {
      title: "Armenian OCR: text from photos and scans",
      body: "Turn a picture or scanned PDF with Armenian text into text you can copy and edit. Recognition runs on your own device and is in beta, so check the result.",
      points: ["Photos, screenshots and PDFs", "Armenian together with English or Russian", "Files are not uploaded"],
      cta: "Try Armenian OCR",
    },
  },
  hy: {
    cv: {
      title: "Անվճար CV կազմող AI-ով՝ հայերեն, ռուսերեն և անգլերեն",
      body: "Կազմեք CV ձեր բրաուզերում, AI-ի օգնությամբ լավացրեք կամ թարգմանեք այն և ներբեռնեք PDF կամ Word ձևաչափով։",
      points: [`${N} անվճար ձևանմուշ`, "Առանց գրանցման և ջրանշանի", "AI վերաշարադրում և թարգմանություն՝ օրական սահմանաչափով"],
      cta: "Բացել հայերեն CV կազմողը",
      second: "CV-ի օրինակներ և ուղեցույցներ",
    },
    ocr: {
      title: "Հայերեն OCR՝ տեքստ լուսանկարներից և սկաններից",
      body: "Հայերեն տեքստով նկարը կամ սկանավորված PDF-ը դարձրեք պատճենվող և խմբագրվող տեքստ։ Ճանաչումը կատարվում է ձեր սարքում և դեռ բետա փուլում է, ուստի ստուգեք արդյունքը։",
      points: ["Լուսանկարներ, սքրինշոթներ և PDF", "Հայերեն՝ անգլերենի կամ ռուսերենի հետ", "Ֆայլերը չեն վերբեռնվում"],
      cta: "Փորձել հայերեն OCR-ը",
    },
  },
  ru: {
    cv: {
      title: "Бесплатный конструктор резюме с ИИ на армянском, русском и английском",
      body: "Составьте резюме в браузере, улучшите или переведите его с помощью ИИ и скачайте в PDF или Word.",
      points: [`Бесплатных шаблонов: ${N}`, "Без регистрации и водяных знаков", "Переписывание и перевод с ИИ, есть дневной лимит"],
      cta: "Открыть конструктор резюме",
      second: "Примеры резюме и руководства",
    },
    ocr: {
      title: "Армянский OCR: текст из фото и сканов",
      body: "Превратите картинку или скан PDF с армянским текстом в текст, который можно копировать и править. Распознавание идёт на вашем устройстве и пока в бета-версии, поэтому проверяйте результат.",
      points: ["Фото, скриншоты и PDF", "Армянский вместе с английским или русским", "Файлы не загружаются на сервер"],
      cta: "Попробовать армянский OCR",
    },
  },
};

/** Two home page sections about what sets the site apart: the CV builder and Armenian OCR. */
export function HomeHighlights({ locale }: { locale: Locale }) {
  const { cv, ocr } = COPY[locale];
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {[
        { c: cv, href: armenianCvPath(locale), second: CV_HUB_PATH },
        { c: ocr, href: "/armenian-ocr", second: undefined },
      ].map(({ c, href, second }) => (
        <section key={href}>
          <GlassCard strong className="flex h-full flex-col items-start gap-4 p-6 sm:p-8">
            <h2 className="text-2xl font-semibold tracking-tight">{c.title}</h2>
            <p className="text-muted">{c.body}</p>
            <ul className="space-y-2">
              {c.points.map((p) => (
                <li key={p} className="flex gap-2 text-sm text-muted">
                  <Icon name="check" className="mt-0.5 size-4 shrink-0 text-success" />
                  {p}
                </li>
              ))}
            </ul>
            <div className="mt-auto flex flex-wrap gap-3 pt-2">
              <LinkButton href={href}>{c.cta}</LinkButton>
              {second && c.second && <LinkButton href={second} variant="secondary">{c.second}</LinkButton>}
            </div>
          </GlassCard>
        </section>
      ))}
    </div>
  );
}
