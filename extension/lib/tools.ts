import type { Lang } from "./i18n";

export interface PopupTool {
  path: string;
  name: Record<Lang, string>;
  words: string;
}

const t = (path: string, en: string, ru: string, hy: string, words: string): PopupTool => ({ path, name: { en, ru, hy }, words });

/** Pages that exist on smartfiletools.app (the paths come from the site's own tool list). */
export const TOOLS: PopupTool[] = [
  t("/convert/pdf-to-docx", "PDF to Word", "PDF в Word", "PDF → Word", "pdf word docx convert конвертировать"),
  t("/pdf/compress", "Compress PDF", "Сжать PDF", "Սեղմել PDF", "compress optimize reduce size сжать уменьшить սեղմել"),
  t("/pdf/merge", "Merge PDF", "Объединить PDF", "Միավորել PDF", "merge combine join объединить միավորել"),
  t("/pdf/split", "Split PDF", "Разделить PDF", "Բաժանել PDF", "split separate разделить բաժանել"),
  t("/armenian-ocr", "Armenian OCR", "OCR армянского", "Հայերեն OCR", "armenian hye ocr հայերեն армянский"),
  t("/image-to-text", "Image to text", "Изображение в текст", "Նկարից տեքստ", "ocr image photo scan текст изображение նկար"),
  t("/cv-builder", "CV Builder", "Конструктор резюме", "CV ստեղծող", "cv resume job резюме աշխատանք"),
  t("/ai", "AI Assistant", "ИИ-помощник", "AI օգնական", "ai summarize rewrite translate ии помощник"),
  t("/translate", "File translator", "Переводчик файлов", "Ֆայլերի թարգմանիչ", "translate files document перевод թարգմանել"),
  t("/exam-ai", "Exam & Study AI", "ИИ для учёбы", "AI ուսման համար", "exam study test quiz учёба экзамен քննություն"),
  t("/pdf/images-to-pdf", "Images to PDF", "Картинки в PDF", "Նկարներից PDF", "images jpg png pdf картинки նկար"),
  t("/convert", "All converters", "Все конвертеры", "Բոլոր փոխարկիչները", "convert converter file all конвертер փոխարկել"),
];

export const siteUrl = (origin: string, lang: Lang, path: string, medium: string) =>
  `${origin}/${lang}${path === "/" ? "" : path}?utm_source=chrome_extension&utm_medium=${medium}`;
