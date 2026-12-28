import type { Locale } from "./config";

/** Words for the eight site sections, the All tools page and the menus (en / hy / ru). */
export interface SectionStrings {
  names: Record<SectionId, string>;
  /** Short names for the header, where space is tight. */
  nav: Record<SectionId, string>;
  purposes: Record<SectionId, string>;
  items: Record<ExtraItem, { label: string; short: string }>;
  /** Search titles and descriptions for the section hub pages. */
  hubs: Record<"ocr" | "create" | "websites", { title: string; description: string }> & { create: { name: string } };
  ui: {
    allTools: string;
    allToolsNav: string;
    seeAll: string;
    search: string;
    all: string;
    noMatch: string;
    toolsTitle: string;
    toolsIntro: string;
    seoTitle: string;
    seoDescription: string;
  };
}

export type SectionId = "workspace" | "pdf" | "convert" | "ocr" | "ai" | "cv" | "websites" | "developers";
export type ExtraItem = "files" | "dashboard" | "allConversions" | "cvGuides" | "armenianCv" | "websites" | "mySites" | "api" | "extension";

const EN: SectionStrings = {
  names: { workspace: "Workspace", pdf: "PDF", convert: "Convert", ocr: "OCR & Translate", ai: "AI", cv: "CV", websites: "Websites", developers: "Developers" },
  nav: { workspace: "Workspace", pdf: "PDF", convert: "Convert", ocr: "OCR & Translate", ai: "AI", cv: "CV", websites: "Websites", developers: "Developers" },
  purposes: {
    workspace: "Open, edit and keep every file in one place.",
    pdf: "Organize, shrink and change PDFs in your browser.",
    convert: "Change any file into the format you need.",
    ocr: "Read text from images and translate files.",
    ai: "Write, summarize and study with AI.",
    cv: "Build a CV from a free template.",
    websites: "Make and publish a website from a template.",
    developers: "Use SmartFileTools inside your own product.",
  },
  hubs: {
    ocr: { title: "OCR and file translation: free tools", description: "Free OCR for photos, scans and PDFs in English, Russian and Armenian, plus whole-document translation. No sign-up needed." },
    websites: { title: "Free website builder with templates", description: "Make a website from a free template in your browser, edit the text, photos and colours, then publish it with your own link." },
    create: { name: "Create", title: "Create a CV or a website for free", description: "Build a ready-to-send CV from free templates in English, Armenian or Russian, read CV guides, or make a simple website from a template." },
  },
  items: {
    files: { label: "My files", short: "Browse, edit and restore your files." },
    dashboard: { label: "Dashboard", short: "Activity, usage and your plan." },
    allConversions: { label: "All conversions", short: "Every supported format pair." },
    cvGuides: { label: "CV examples & guides", short: "Examples and step-by-step guides." },
    armenianCv: { label: "Armenian CV", short: "Build your CV in Armenian." },
    websites: { label: "Website builder", short: "Make a simple site from a template." },
    mySites: { label: "My websites", short: "Edit and manage published sites." },
    api: { label: "Public API", short: "Call any tool from your own code." },
    extension: { label: "Chrome extension", short: "Use the tools right in your browser." },
  },
  ui: {
    allTools: "All tools",
    allToolsNav: "All tools",
    seeAll: "See all",
    search: "Search tools",
    all: "All",
    noMatch: "No tool matches that search.",
    toolsTitle: "All tools, in eight clear places",
    toolsIntro: "Pick what you want to do. Each section holds one kind of job, so you always know where a tool lives.",
    seoTitle: "All tools: PDF, OCR, convert, AI and CV",
    seoDescription: "Every SmartFileTools tool in one place, grouped by job: PDF, convert, OCR, AI, CV, websites, workspace and developers.",
  },
};

const HY: SectionStrings = {
  nav: { workspace: "Ֆայլեր", pdf: "PDF", convert: "Փոխարկել", ocr: "OCR", ai: "AI", cv: "CV", websites: "Կայքեր", developers: "API" },
  names: { workspace: "Աշխատանքային տարածք", pdf: "PDF", convert: "Փոխարկել", ocr: "OCR և թարգմանություն", ai: "AI", cv: "CV", websites: "Կայքեր", developers: "Ծրագրավորողներին" },
  purposes: {
    workspace: "Բացեք, խմբագրեք և պահեք բոլոր ֆայլերը մեկ տեղում։",
    pdf: "Կազմակերպեք, փոքրացրեք և փոխեք PDF-ները ձեր բրաուզերում։",
    convert: "Փոխեք ցանկացած ֆայլ ձեզ անհրաժեշտ ձևաչափի։",
    ocr: "Կարդացեք տեքստը նկարներից և թարգմանեք ֆայլերը։",
    ai: "Գրեք, ամփոփեք և սովորեք AI-ի օգնությամբ։",
    cv: "Կազմեք CV անվճար ձևանմուշից։",
    websites: "Ստեղծեք և հրապարակեք կայք ձևանմուշից։",
    developers: "Օգտագործեք SmartFileTools-ը ձեր սեփական արտադրանքում։",
  },
  hubs: {
    ocr: { title: "OCR և ֆայլերի թարգմանություն՝ անվճար", description: "Անվճար OCR լուսանկարների, սկաների և PDF-ների համար՝ անգլերեն, ռուսերեն և հայերեն, ինչպես նաև ամբողջական փաստաթղթերի թարգմանություն։" },
    websites: { title: "Անվճար կայքերի կառուցիչ ձևանմուշներով", description: "Ստեղծեք կայք անվճար ձևանմուշից ձեր բրաուզերում, փոխեք տեքստը, նկարներն ու գույները և հրապարակեք ձեր հղումով։" },
    create: { name: "Ստեղծել", title: "Ստեղծեք CV կամ կայք՝ անվճար", description: "Կազմեք պատրաստի CV անվճար ձևանմուշներով՝ հայերեն, անգլերեն կամ ռուսերեն, կարդացեք ուղեցույցներ կամ ստեղծեք պարզ կայք ձևանմուշից։" },
  },
  items: {
    files: { label: "Իմ ֆայլերը", short: "Դիտեք, խմբագրեք և վերականգնեք ֆայլերը։" },
    dashboard: { label: "Վահանակ", short: "Գործողություններ, օգտագործում և ձեր պլանը։" },
    allConversions: { label: "Բոլոր փոխարկումները", short: "Աջակցվող բոլոր ձևաչափերը։" },
    cvGuides: { label: "CV օրինակներ և ուղեցույցներ", short: "Օրինակներ և քայլ առ քայլ ուղեցույցներ։" },
    armenianCv: { label: "Հայերեն CV", short: "Կազմեք ձեր CV-ն հայերենով։" },
    websites: { label: "Կայքերի կառուցիչ", short: "Պարզ կայք՝ պատրաստի ձևանմուշից։" },
    mySites: { label: "Իմ կայքերը", short: "Կառավարեք հրապարակված կայքերը։" },
    api: { label: "Հանրային API", short: "Կանչեք ցանկացած գործիք ձեր կոդից։" },
    extension: { label: "Chrome ընդլայնում", short: "Գործիքները անմիջապես ձեր բրաուզերում։" },
  },
  ui: {
    allTools: "Բոլոր գործիքները",
    allToolsNav: "Գործիքներ",
    seeAll: "Տեսնել բոլորը",
    search: "Որոնել գործիքներ",
    all: "Բոլորը",
    noMatch: "Այս որոնմանը համապատասխան գործիք չկա։",
    toolsTitle: "Բոլոր գործիքները՝ ութ պարզ բաժնում",
    toolsIntro: "Ընտրեք, թե ինչ եք ուզում անել։ Յուրաքանչյուր բաժին մեկ տեսակի գործի համար է, այնպես որ միշտ կիմանաք, թե որտեղ է գործիքը։",
    seoTitle: "Բոլոր գործիքները՝ PDF, OCR, AI և CV",
    seoDescription: "SmartFileTools-ի բոլոր գործիքները մեկ տեղում՝ ութ բաժնով. PDF, փոխարկում, OCR, AI, CV, կայքեր, աշխատանքային տարածք, API։",
  },
};

const RU: SectionStrings = {
  nav: { workspace: "Файлы", pdf: "PDF", convert: "Конвертация", ocr: "OCR", ai: "ИИ", cv: "Резюме", websites: "Сайты", developers: "API" },
  names: { workspace: "Рабочая область", pdf: "PDF", convert: "Конвертация", ocr: "OCR и перевод", ai: "ИИ", cv: "Резюме", websites: "Сайты", developers: "Разработчикам" },
  purposes: {
    workspace: "Открывайте, редактируйте и храните все файлы в одном месте.",
    pdf: "Упорядочивайте, сжимайте и меняйте PDF прямо в браузере.",
    convert: "Превратите любой файл в нужный формат.",
    ocr: "Распознавайте текст на изображениях и переводите файлы.",
    ai: "Пишите, сокращайте тексты и учитесь вместе с ИИ.",
    cv: "Составьте резюме по бесплатному шаблону.",
    websites: "Сделайте и опубликуйте сайт по шаблону.",
    developers: "Используйте SmartFileTools в своём продукте.",
  },
  hubs: {
    ocr: { title: "OCR и перевод файлов бесплатно", description: "Бесплатное распознавание текста на фото, сканах и PDF на английском, русском и армянском, а также перевод документов целиком." },
    websites: { title: "Бесплатный конструктор сайтов по шаблонам", description: "Сделайте сайт по бесплатному шаблону в браузере, измените тексты, фото и цвета и опубликуйте по своей ссылке." },
    create: { name: "Создать", title: "Создайте резюме или сайт бесплатно", description: "Составьте готовое резюме по бесплатным шаблонам на русском, армянском или английском, прочитайте советы или сделайте простой сайт." },
  },
  items: {
    files: { label: "Мои файлы", short: "Просматривайте, редактируйте и восстанавливайте файлы." },
    dashboard: { label: "Панель", short: "Активность, лимиты и ваш тариф." },
    allConversions: { label: "Все конвертации", short: "Все поддерживаемые пары форматов." },
    cvGuides: { label: "Примеры и советы по резюме", short: "Примеры и пошаговые руководства." },
    armenianCv: { label: "Резюме на армянском", short: "Составьте резюме на армянском языке." },
    websites: { label: "Конструктор сайтов", short: "Простой сайт по готовому шаблону." },
    mySites: { label: "Мои сайты", short: "Управляйте опубликованными сайтами." },
    api: { label: "Публичный API", short: "Вызывайте любой инструмент из своего кода." },
    extension: { label: "Расширение для Chrome", short: "Инструменты прямо в вашем браузере." },
  },
  ui: {
    allTools: "Все инструменты",
    allToolsNav: "Все",
    seeAll: "Смотреть все",
    search: "Поиск инструментов",
    all: "Все",
    noMatch: "Ничего не найдено.",
    toolsTitle: "Все инструменты в восьми понятных разделах",
    toolsIntro: "Выберите, что нужно сделать. Каждый раздел отвечает за один вид задач, поэтому инструмент всегда легко найти.",
    seoTitle: "Все инструменты: PDF, OCR, конвертация, ИИ",
    seoDescription: "Все инструменты SmartFileTools в одном месте, в восьми разделах: PDF, конвертация, OCR, ИИ, резюме, сайты, файлы и API.",
  },
};

const ALL: Record<Locale, SectionStrings> = { en: EN, hy: HY, ru: RU };
export const sectionStrings = (locale: Locale): SectionStrings => ALL[locale];
