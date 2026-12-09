import type { Locale } from "@/i18n/config";

/** Names of the newer pages, for the footer and for breadcrumbs. */
export const PAGE_LABELS: Record<Locale, { extension: string; about: string; compare: string; alternatives: string; armenianOcrComparison: string }> = {
  en: { extension: "Chrome extension", about: "About", compare: "Compare", alternatives: "Alternatives", armenianOcrComparison: "Armenian OCR comparison" },
  hy: { extension: "Chrome ընդլայնում", about: "Մեր մասին", compare: "Համեմատություն", alternatives: "Այլընտրանքներ", armenianOcrComparison: "Հայերեն OCR-ի համեմատություն" },
  ru: { extension: "Расширение для Chrome", about: "О проекте", compare: "Сравнение", alternatives: "Альтернативы", armenianOcrComparison: "Сравнение OCR для армянского" },
};
