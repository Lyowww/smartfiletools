import { browser } from "wxt/browser";
import { PANEL } from "./i18n-panel";

export type Lang = "en" | "hy" | "ru";
export const LANGS: Lang[] = ["en", "hy", "ru"];
export const LANG_NAMES: Record<Lang, string> = { en: "English", hy: "Հայերեն", ru: "Русский" };

type Dict = Record<string, string>;

const en: Dict = {
  extName: "SmartFileTools: OCR, PDF & AI tools",
  menuOcrImage: "Extract text with SmartFileTools",
  menuAiSelection: "Translate / Improve with SmartFileTools AI",
  menuSavePdf: "Save this page as PDF (SmartFileTools)",
  menuShotOcr: "Screenshot area → text (SmartFileTools)",
  searchLabel: "Search tools",
  searchPlaceholder: "Search tools: merge, OCR, CV…",
  noMatch: "No tool matches. Browse all tools",
  quickActions: "Quick actions",
  actShot: "Screenshot → text",
  actPdf: "Save page as PDF",
  popularTools: "Popular tools",
  openSite: "Open smartfiletools.app",
  language: "Language",
  selectHint: "Drag to select the area to read. Press Esc to cancel.",
  resultTitle: "SmartFileTools",
  ocrTitle: "Text from image",
  ocrLanguage: "Language",
  langAuto: "Auto (Armenian + English + Russian)",
  langHy: "Armenian",
  langEn: "English",
  langRu: "Russian",
  runOcr: "Extract text",
  reading: "Reading the image on your device…",
  loadingEngine: "Loading the text reader…",
  confidence: "Confidence",
  copy: "Copy",
  copied: "Copied",
  openInSite: "Open in SmartFileTools",
  openInSiteHint: "Opens the website tool. Your text is not sent there.",
  nothingFound: "No text was found. Try another language or a sharper, larger image.",
  armenianNote: "Armenian recognition is in beta. Please review the result, especially the letter «և».",
  aiTitle: "Translate / Improve",
  aiTask: "What should the AI do?",
  taskImprove: "Improve",
  taskRewrite: "Rewrite",
  taskTranslate: "Translate",
  taskSummarize: "Summarize",
  taskExplain: "Explain",
  aiLanguage: "Answer language",
  aiAuto: "Same as the text",
  aiPrivacy: "The text below is sent to our AI only when you press Run.",
  runAi: "Run",
  working: "Working…",
  aiLeft: "AI requests left today: {n}",
  pdfTitle: "Save as PDF",
  errOffline: "You are offline. Connect to the internet and try again.",
  errTooLarge: "This image is too large (limit: 6 MB). Try a smaller area.",
  errUnsupported: "This image can't be read. Use a PNG, JPG, WEBP or GIF picture.",
  errRate: "Too many requests. Please wait a minute and try again.",
  errDaily: "Today's free AI requests are used up. They reset at 00:00 UTC. The website offers more with a free account.",
  errTooLong: "The text is too long for one request. Select a shorter part.",
  errGeneric: "Something went wrong. Please try again.",
  errPageBlocked: "This page can't be used here (browser pages and the Web Store are protected). Open a normal web page.",
  errNoImage: "The image could not be read from the page. Try “Screenshot → text” instead.",
  errExpired: "This job expired. Start it again from the page.",
};

const ru: Dict = {
  extName: "SmartFileTools: OCR, PDF и ИИ",
  menuOcrImage: "Извлечь текст через SmartFileTools",
  menuAiSelection: "Перевести / улучшить с ИИ SmartFileTools",
  menuSavePdf: "Сохранить страницу как PDF (SmartFileTools)",
  menuShotOcr: "Область экрана → текст (SmartFileTools)",
  searchLabel: "Поиск инструментов",
  searchPlaceholder: "Найти: объединить, OCR, резюме…",
  noMatch: "Ничего не найдено. Все инструменты",
  quickActions: "Быстрые действия",
  actShot: "Скриншот → текст",
  actPdf: "Страница в PDF",
  popularTools: "Популярные инструменты",
  openSite: "Открыть smartfiletools.app",
  language: "Язык",
  selectHint: "Выделите область мышью. Esc — отмена.",
  resultTitle: "SmartFileTools",
  ocrTitle: "Текст с изображения",
  ocrLanguage: "Язык",
  langAuto: "Авто (армянский + английский + русский)",
  langHy: "Армянский",
  langEn: "Английский",
  langRu: "Русский",
  runOcr: "Извлечь текст",
  reading: "Читаем изображение на вашем устройстве…",
  loadingEngine: "Загружаем распознавание текста…",
  confidence: "Уверенность",
  copy: "Копировать",
  copied: "Скопировано",
  openInSite: "Открыть в SmartFileTools",
  openInSiteHint: "Откроется инструмент на сайте. Ваш текст туда не передаётся.",
  nothingFound: "Текст не найден. Попробуйте другой язык или изображение чётче и крупнее.",
  armenianNote: "Распознавание армянского пока в бета-версии. Проверьте результат, особенно букву «և».",
  aiTitle: "Перевод / улучшение",
  aiTask: "Что должен сделать ИИ?",
  taskImprove: "Улучшить",
  taskRewrite: "Переписать",
  taskTranslate: "Перевести",
  taskSummarize: "Кратко",
  taskExplain: "Объяснить",
  aiLanguage: "Язык ответа",
  aiAuto: "Как в тексте",
  aiPrivacy: "Текст ниже уходит в наш ИИ только после нажатия «Запустить».",
  runAi: "Запустить",
  working: "Работаем…",
  aiLeft: "Осталось запросов ИИ сегодня: {n}",
  pdfTitle: "Сохранить как PDF",
  errOffline: "Нет подключения к интернету. Проверьте сеть и попробуйте снова.",
  errTooLarge: "Изображение слишком большое (лимит: 6 МБ). Выберите область поменьше.",
  errUnsupported: "Не удаётся прочитать это изображение. Подойдут PNG, JPG, WEBP или GIF.",
  errRate: "Слишком много запросов. Подождите минуту и повторите.",
  errDaily: "Бесплатные запросы ИИ на сегодня закончились. Они обновятся в 00:00 UTC. На сайте с бесплатным аккаунтом их больше.",
  errTooLong: "Текст слишком длинный для одного запроса. Выделите часть покороче.",
  errGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
  errPageBlocked: "Эта страница недоступна для расширения (служебные страницы браузера и магазин защищены). Откройте обычный сайт.",
  errNoImage: "Не удалось получить изображение со страницы. Попробуйте «Скриншот → текст».",
  errExpired: "Задание устарело. Запустите его заново на странице.",
};

const hy: Dict = {
  extName: "SmartFileTools՝ OCR, PDF և AI",
  menuOcrImage: "Հանել տեքստը SmartFileTools-ով",
  menuAiSelection: "Թարգմանել / լավացնել SmartFileTools AI-ով",
  menuSavePdf: "Պահել էջը որպես PDF (SmartFileTools)",
  menuShotOcr: "Էկրանի հատված → տեքստ (SmartFileTools)",
  searchLabel: "Որոնել գործիքներ",
  searchPlaceholder: "Որոնել՝ միավորել, OCR, CV…",
  noMatch: "Ոչինչ չգտնվեց։ Բոլոր գործիքները",
  quickActions: "Արագ գործողություններ",
  actShot: "Սքրինշոթ → տեքստ",
  actPdf: "Էջը՝ PDF",
  popularTools: "Հանրաճանաչ գործիքներ",
  openSite: "Բացել smartfiletools.app-ը",
  language: "Լեզու",
  selectHint: "Ընտրեք ընթերցվող հատվածը մկնիկով։ Esc՝ չեղարկելու համար։",
  resultTitle: "SmartFileTools",
  ocrTitle: "Տեքստ նկարից",
  ocrLanguage: "Լեզու",
  langAuto: "Ավտոմատ (հայերեն + անգլերեն + ռուսերեն)",
  langHy: "Հայերեն",
  langEn: "Անգլերեն",
  langRu: "Ռուսերեն",
  runOcr: "Հանել տեքստը",
  reading: "Նկարը կարդացվում է ձեր սարքում…",
  loadingEngine: "Բեռնվում է տեքստի ճանաչումը…",
  confidence: "Վստահություն",
  copy: "Պատճենել",
  copied: "Պատճենվեց",
  openInSite: "Բացել SmartFileTools-ում",
  openInSiteHint: "Կբացվի կայքի գործիքը։ Ձեր տեքստն այնտեղ չի ուղարկվում։",
  nothingFound: "Տեքստ չգտնվեց։ Փորձեք այլ լեզու կամ ավելի հստակ, մեծ նկար։",
  armenianNote: "Հայերենի ճանաչումը դեռ բետա է։ Ստուգեք արդյունքը, հատկապես «և» տառը։",
  aiTitle: "Թարգմանել / լավացնել",
  aiTask: "Ի՞նչ անի AI-ը",
  taskImprove: "Լավացնել",
  taskRewrite: "Վերաշարադրել",
  taskTranslate: "Թարգմանել",
  taskSummarize: "Համառոտել",
  taskExplain: "Բացատրել",
  aiLanguage: "Պատասխանի լեզուն",
  aiAuto: "Ինչպես տեքստում",
  aiPrivacy: "Ներքևի տեքստը մեր AI-ին ուղարկվում է միայն «Գործարկել» սեղմելուց հետո։",
  runAi: "Գործարկել",
  working: "Աշխատում է…",
  aiLeft: "Այսօր մնացել է AI հարցումներ՝ {n}",
  pdfTitle: "Պահել որպես PDF",
  errOffline: "Չկա ինտերնետ կապ։ Ստուգեք կապը և կրկին փորձեք։",
  errTooLarge: "Նկարը չափազանց մեծ է (սահման՝ 6 ՄԲ)։ Ընտրեք ավելի փոքր հատված։",
  errUnsupported: "Այս նկարը հնարավոր չէ կարդալ։ Օգտագործեք PNG, JPG, WEBP կամ GIF։",
  errRate: "Չափազանց շատ հարցումներ։ Սպասեք մեկ րոպե և կրկին փորձեք։",
  errDaily: "Այսօրվա անվճար AI հարցումները սպառվել են։ Դրանք թարմացվում են 00:00 UTC-ին։ Կայքում անվճար հաշվով ավելին է։",
  errTooLong: "Տեքստը չափազանց երկար է մեկ հարցման համար։ Ընտրեք ավելի կարճ հատված։",
  errGeneric: "Ինչ-որ բան սխալ ընթացավ։ Կրկին փորձեք։",
  errPageBlocked: "Այս էջը հասանելի չէ ընդլայնման համար (դիտարկչի ներքին էջերը և Web Store-ը պաշտպանված են)։ Բացեք սովորական կայք։",
  errNoImage: "Չհաջողվեց էջից ստանալ նկարը։ Փորձեք «Սքրինշոթ → տեքստ»։",
  errExpired: "Առաջադրանքի ժամկետն անցել է։ Սկսեք էջից նորից։",
};

const panel = (column: 0 | 1 | 2): Dict => Object.fromEntries(Object.entries(PANEL).map(([key, row]) => [key, row[column]]));
const DICTS: Record<Lang, Dict> = { en: { ...en, ...panel(0) }, ru: { ...ru, ...panel(1) }, hy: { ...hy, ...panel(2) } };

export type Key = string;

/** The language to use: the saved choice, else the browser's UI language, else English. */
export async function getLang(): Promise<Lang> {
  try {
    const saved = (await browser.storage.local.get("lang")).lang;
    if (saved === "en" || saved === "hy" || saved === "ru") return saved;
  } catch {
    /* storage unavailable: fall through */
  }
  const ui = (browser.i18n.getUILanguage() || "en").toLowerCase();
  return ui.startsWith("ru") ? "ru" : ui.startsWith("hy") ? "hy" : "en";
}

export const setLang = (lang: Lang) => browser.storage.local.set({ lang });

export function translator(lang: Lang) {
  return (key: Key, vars?: Record<string, string | number>) => {
    let text = DICTS[lang][key] ?? DICTS.en[key] ?? key;
    for (const [k, v] of Object.entries(vars ?? {})) text = text.replace(`{${k}}`, String(v));
    return text;
  };
}
export type T = ReturnType<typeof translator>;
