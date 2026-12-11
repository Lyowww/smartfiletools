import type { Lang } from "./i18n";
import type { IconName } from "./icons";
import type { Tone } from "./ui";

export interface PopupTool {
  path: string;
  name: Record<Lang, string>;
  words: string;
  look: [IconName, Tone];
}

const t = (path: string, icon: IconName, tone: Tone, en: string, ru: string, hy: string, words: string): PopupTool => ({ path, look: [icon, tone], name: { en, ru, hy }, words });

/** Pages that exist on smartfiletools.app (the paths come from the site's own tool list). */
export const TOOLS: PopupTool[] = [
  t("/convert/pdf-to-docx", "text", "blue", "PDF to Word", "PDF в Word", "PDF → Word", "pdf word docx convert конвертировать"),
  t("/pdf/compress", "compress", "green", "Compress PDF", "Сжать PDF", "Սեղմել PDF", "compress optimize reduce size сжать уменьшить սեղմել"),
  t("/pdf/merge", "merge", "violet", "Merge PDF", "Объединить PDF", "Միավորել PDF", "merge combine join объединить միավորել"),
  t("/pdf/split", "split", "rose", "Split PDF", "Разделить PDF", "Բաժանել PDF", "split separate разделить բաժանել"),
  t("/armenian-ocr", "scan", "amber", "Armenian OCR", "OCR армянского", "Հայերեն OCR", "armenian hye ocr հայերեն армянский"),
  t("/image-to-text", "image", "teal", "Image to text", "Изображение в текст", "Նկարից տեքստ", "ocr image photo scan текст изображение նկար"),
  t("/cv-builder", "summary", "blue", "CV Builder", "Конструктор резюме", "CV ստեղծող", "cv resume job резюме աշխատանք"),
  t("/ai", "sparkles", "violet", "AI Assistant", "ИИ-помощник", "AI օգնական", "ai summarize rewrite translate ии помощник"),
  t("/translate", "translate", "teal", "File translator", "Переводчик файлов", "Ֆայլերի թարգմանիչ", "translate files document перевод թարգմանել"),
  t("/exam-ai", "bulb", "amber", "Exam & Study AI", "ИИ для учёбы", "AI ուսման համար", "exam study test quiz учёба экзамен քննություն"),
  t("/pdf/images-to-pdf", "images", "rose", "Images to PDF", "Картинки в PDF", "Նկարներից PDF", "images jpg png pdf картинки նկար"),
  t("/convert", "convert", "green", "All converters", "Все конвертеры", "Բոլոր փոխարկիչները", "convert converter file all конвертер փոխարկել"),
];

export const siteUrl = (origin: string, lang: Lang, path: string, medium: string) =>
  `${origin}/${lang}${path === "/" ? "" : path}?utm_source=chrome_extension&utm_medium=${medium}`;
