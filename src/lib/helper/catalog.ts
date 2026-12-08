/**
 * What the helper robot can point people to. The same list feeds the instant search in the browser and the
 * instructions for the AI, so the robot only links to pages that exist.
 */
import { FLAGS } from "@/config/flags";
import type { Locale } from "@/i18n/config";

export interface HelperPlace {
  id: string;
  href: string;
  name: Record<Locale, string>;
  /** English, for the AI. */
  about: string;
  /** Words people type, in all three languages. A "*" is not needed: words are matched by their start. */
  words: string;
}

const p = (id: string, href: string, en: string, ru: string, hy: string, about: string, words: string): HelperPlace => ({ id, href, name: { en, ru, hy }, about, words });

export const PLACES: readonly HelperPlace[] = [
  p("merge", "/pdf/merge", "Merge PDF", "Объединить PDF", "Միավորել PDF", "Join several PDF files into one.", "merge combine join together объединить соединить склеить միավորել միացնել"),
  p("split", "/pdf/split", "Split PDF", "Разделить PDF", "Բաժանել PDF", "Split a PDF by pages or ranges.", "split separate divide разделить разрезать բաժանել"),
  p("compress", "/pdf/compress", "Optimize PDF", "Оптимизировать PDF", "Օպտիմալացնել PDF", "Make a PDF smaller without losing quality. Photo-heavy files may not shrink.", "compress optimize reduce smaller size shrink сжать уменьшить размер սեղմել փոքրացնել"),
  p("rotate", "/pdf/rotate", "Rotate PDF", "Повернуть PDF", "Պտտել PDF", "Turn PDF pages.", "rotate turn sideways upside повернуть перевернуть պտտել շրջել"),
  p("reorder", "/pdf/reorder", "Reorder pages", "Изменить порядок страниц", "Վերադասավորել էջերը", "Move PDF pages into a new order.", "reorder rearrange order sort порядок переставить հերթականություն դասավորել"),
  p("watermark", "/pdf/watermark", "Watermark PDF", "Водяной знак на PDF", "Ջրանիշ PDF-ում", "Write a text watermark across PDF pages.", "watermark stamp водяной знак штамп ջրանիշ"),
  p("extract", "/pdf/extract", "Extract pages", "Извлечь страницы", "Առանձնացնել էջեր", "Save chosen PDF pages as a new PDF. Also the way to remove pages.", "extract pages remove delete извлечь вырезать удалить страницы առանձնացնել հեռացնել էջեր"),
  p("images-to-pdf", "/pdf/images-to-pdf", "Images to PDF", "Изображения в PDF", "Նկարներից PDF", "Turn JPG or PNG pictures into a PDF.", "images photos pictures jpg png to pdf картинки фото изображения նկարներ լուսանկար"),
  p("pdf-to-images", "/pdf/pdf-to-images", "PDF to images", "PDF в изображения", "PDF-ից նկարներ", "Save PDF pages as JPG or PNG.", "pdf to jpg png images export pictures картинки նկար"),
  p("pdf-to-text", "/pdf/pdf-to-text", "PDF to text", "Текст из PDF", "Տեքստ PDF-ից", "Copy the text out of a PDF that has real text. Scans need OCR.", "pdf text copy extract текст скопировать տեքստ պատճենել"),
  p("metadata", "/pdf/metadata", "PDF metadata", "Метаданные PDF", "PDF-ի մետատվյալներ", "See or change a PDF's title, author and keywords.", "metadata author title properties метаданные автор մետատվյալ հեղինակ"),
  p("ocr", "/image-to-text", "Image to Text (OCR)", "Текст с картинки (OCR)", "Տեքստ նկարից (OCR)", "Read text from a photo or scan in English, Russian or Armenian.", "ocr scan photo recognize recognise read image text распознать скан фото текст ճանաչել սկան լուսանկարից"),
  p("armenian-ocr", "/armenian-ocr", "Armenian OCR", "Армянский OCR", "Հայերեն OCR", "Read Armenian text from images and scans.", "armenian ocr армянский հայերեն"),
  p("convert", "/convert", "File converter", "Конвертер файлов", "Ֆայլերի փոխարկիչ", "Convert between PDF, Word, Excel, PowerPoint, images, HTML, Markdown, CSV, JSON and more.", "convert converter format word docx excel xlsx powerpoint pptx csv json html markdown jpg png webp конвертировать преобразовать формат ворд эксель փոխարկել ձևաչափ"),
  p("cv", "/cv-builder", "CV Studio", "Конструктор резюме", "CV ստեղծել", "Build a CV from templates, check how screening software reads it, match it to a job, export to PDF.", "cv resume job career ats template резюме работа вакансия ռեզյումե ինքնակենսագրական աշխատանք"),
  p("translate", "/translate", "AI File Translator", "Перевод файлов", "Ֆայլերի թարգմանություն", "Translate whole documents with AI and get the same kind of file back.", "translate translation language перевести перевод язык թարգմանել թարգմանություն լեզու"),
  p("ai", "/ai", "AI Assistant", "ИИ-помощник", "ԱԲ օգնական", "Summarize, rewrite, explain or improve a text with AI.", "ai rewrite improve explain write text assistant ии переписать улучшить объяснить վերաշարադրել բարելավել բացատրել"),
  p("summarize", "/ai/document-summarizer", "Document summarizer", "Краткое содержание", "Փաստաթղթի ամփոփում", "Summarize a PDF or other document with AI.", "summarize summary shorten краткое содержание суммировать ամփոփել ամփոփում"),
  ...(FLAGS.examAi ? [p("exam", "/exam-ai", "Exam & Study AI", "ИИ для экзаменов", "ԱԲ քննությունների համար", "Explain test and study questions from a photo or text. For practice, not live exams.", "exam test quiz study homework question экзамен тест учеба задача քննություն թեստ ուսում")] : []),
  p("files", "/workspace", "My files and editors", "Мои файлы и редакторы", "Իմ ֆայլերը և խմբագիրները", "Open and edit documents, spreadsheets, presentations, PDFs and images, and build a simple website.", "edit editor document spreadsheet presentation slides website builder photo files редактировать документ таблица презентация сайт խմբագրել փաստաթուղթ աղյուսակ շնորհանդես կայք"),
  p("api", "/developers", "API, MCP and widgets", "API, MCP и виджеты", "API, MCP և վիդջեթներ", "For developers: put these tools in your own product.", "api mcp developer integration integrate widget embed разработчик интеграция виджет ծրագրավորող ինտեգրում"),
  p("privacy", "/privacy", "Privacy", "Конфиденциальность", "Գաղտնիություն", "What happens to files and data.", "privacy safe secure data upload конфиденциальность безопасно данные գաղտնիություն անվտանգ տվյալներ"),
];

export const placeById = (id: string) => PLACES.find((x) => x.id === id);

const tokens = (text: string) => text.toLocaleLowerCase().split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 1);

/** Grammar changes word endings (especially in Russian and Armenian), so long words match by their start. */
const same = (a: string, b: string) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

const index = PLACES.map((place) => ({ place, words: tokens(place.words), names: tokens(Object.values(place.name).join(" ")) }));

/** In a question like "join two PDF files" the word "files" says nothing about which tool is wanted. */
const GENERIC = /^(files?|файл.*|ֆայլ.*)$/;

export function searchPlaces(query: string, limit = 3): HelperPlace[] {
  const all = tokens(query);
  const specific = all.filter((w) => !GENERIC.test(w));
  const asked = specific.length ? specific : all;
  const scored = index.map(({ place, words, names }) => ({
    place,
    score: asked.reduce((n, q) => n + (words.some((w) => same(q, w)) ? 2 : 0) + (names.some((w) => same(q, w)) ? 1 : 0), 0),
  }));
  // One matching name word alone (such as "pdf") says too little to be worth a link.
  return scored.filter((s) => s.score >= 2).sort((a, b) => b.score - a.score).slice(0, limit).map((s) => s.place);
}

/** "merge pdf" needs no AI; a sentence or a question does. */
export const isSimpleSearch = (query: string) => !/[?？՞]/.test(query) && tokens(query).length <= 3 && searchPlaces(query).length > 0;
