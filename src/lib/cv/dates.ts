import type { CvLocale } from "./model";

/** CV dates are free text; the picker reads and writes "Mar 2022" or just "2022". */
export const MONTHS: Record<CvLocale, string[]> = {
  en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
  ru: ["Янв", "Фев", "Мар", "Апр", "Май", "Июн", "Июл", "Авг", "Сен", "Окт", "Ноя", "Дек"],
  hy: ["Հնվ", "Փտր", "Մրտ", "Ապր", "Մյս", "Հնս", "Հլս", "Օգս", "Սեպ", "Հոկ", "Նոյ", "Դեկ"],
};

// The start of each month's full name in the three languages.
const STEMS = ["jan|янв|հունվ", "feb|фев|փետ", "mar|мар|մարտ", "apr|апр|ապր", "may|ма[йя]|մայ", "jun|июн|հունի", "jul|июл|հուլ", "aug|авг|օգո", "sep|сен|սեպ", "oct|окт|հոկ", "nov|ноя|նոյ", "dec|дек|դեկ"];

const shortMonth = (t: string) => Object.values(MONTHS).map((list) => list.findIndex((m) => t.startsWith(m.toLowerCase()))).find((i) => i >= 0);

export function parseCvDate(text: string): { year: number | null; month: number | null } {
  const t = text.trim().toLowerCase();
  const year = Number(t.match(/(19|20)\d{2}/)?.[0]) || null;
  const numeric = t.match(/^(\d{1,2})\s*[./-]\s*(19|20)\d{2}$/) ?? t.match(/^(?:19|20)\d{2}\s*[./-]\s*(\d{1,2})$/);
  if (numeric) {
    const m = Number(numeric[1]);
    return { year, month: m >= 1 && m <= 12 ? m - 1 : null };
  }
  const month = shortMonth(t) ?? STEMS.findIndex((s) => new RegExp(`^(${s})`, "u").test(t));
  return { year, month: month < 0 ? null : month };
}

export const formatCvDate = (year: number, month: number | null, locale: CvLocale) => (month === null ? String(year) : `${MONTHS[locale][month]} ${year}`);
