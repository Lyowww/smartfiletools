/** Target languages for file translation. `en` is the name used in the AI prompt; `native` is shown to people. */
export interface TranslateLanguage {
  code: string;
  en: string;
  native: string;
}

export const TRANSLATE_LANGUAGES: TranslateLanguage[] = [
  { code: "en", en: "English", native: "English" },
  { code: "hy", en: "Armenian (Eastern)", native: "Հայերեն" },
  { code: "ru", en: "Russian", native: "Русский" },
  { code: "uk", en: "Ukrainian", native: "Українська" },
  { code: "ka", en: "Georgian", native: "ქართული" },
  { code: "tr", en: "Turkish", native: "Türkçe" },
  { code: "az", en: "Azerbaijani", native: "Azərbaycanca" },
  { code: "fa", en: "Persian (Farsi)", native: "فارسی" },
  { code: "ar", en: "Arabic", native: "العربية" },
  { code: "he", en: "Hebrew", native: "עברית" },
  { code: "de", en: "German", native: "Deutsch" },
  { code: "fr", en: "French", native: "Français" },
  { code: "es", en: "Spanish", native: "Español" },
  { code: "it", en: "Italian", native: "Italiano" },
  { code: "pt", en: "Portuguese", native: "Português" },
  { code: "nl", en: "Dutch", native: "Nederlands" },
  { code: "pl", en: "Polish", native: "Polski" },
  { code: "cs", en: "Czech", native: "Čeština" },
  { code: "sk", en: "Slovak", native: "Slovenčina" },
  { code: "bg", en: "Bulgarian", native: "Български" },
  { code: "sr", en: "Serbian", native: "Српски" },
  { code: "hr", en: "Croatian", native: "Hrvatski" },
  { code: "ro", en: "Romanian", native: "Română" },
  { code: "hu", en: "Hungarian", native: "Magyar" },
  { code: "el", en: "Greek", native: "Ελληνικά" },
  { code: "sv", en: "Swedish", native: "Svenska" },
  { code: "no", en: "Norwegian", native: "Norsk" },
  { code: "da", en: "Danish", native: "Dansk" },
  { code: "fi", en: "Finnish", native: "Suomi" },
  { code: "lt", en: "Lithuanian", native: "Lietuvių" },
  { code: "lv", en: "Latvian", native: "Latviešu" },
  { code: "et", en: "Estonian", native: "Eesti" },
  { code: "kk", en: "Kazakh", native: "Қазақша" },
  { code: "uz", en: "Uzbek", native: "Oʻzbekcha" },
  { code: "zh", en: "Chinese (Simplified)", native: "简体中文" },
  { code: "ja", en: "Japanese", native: "日本語" },
  { code: "ko", en: "Korean", native: "한국어" },
  { code: "hi", en: "Hindi", native: "हिन्दी" },
  { code: "bn", en: "Bengali", native: "বাংলা" },
  { code: "ur", en: "Urdu", native: "اردو" },
  { code: "th", en: "Thai", native: "ไทย" },
  { code: "vi", en: "Vietnamese", native: "Tiếng Việt" },
  { code: "id", en: "Indonesian", native: "Bahasa Indonesia" },
  { code: "ms", en: "Malay", native: "Bahasa Melayu" },
  { code: "sw", en: "Swahili", native: "Kiswahili" },
];

export const findLanguage = (code: string) => TRANSLATE_LANGUAGES.find((l) => l.code === code);

/** Accepts a language name typed by the visitor ("Latin", "Klingon"…): letters, spaces, hyphens, parentheses only. */
export function sanitizeLanguageName(raw: string): string | null {
  const v = raw.trim().replace(/\s+/g, " ");
  if (v.length < 2 || v.length > 60) return null;
  return /^[\p{L}\p{M}][\p{L}\p{M} ()'’.-]*$/u.test(v) ? v : null;
}

/** Short suffix for the output file name, e.g. "hy" or "latin". */
export function languageSuffix(codeOrName: string): string {
  return codeOrName.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").slice(0, 16) || "translated";
}
