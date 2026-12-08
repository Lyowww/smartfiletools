import { FLAGS } from "@/config/flags";
import type { UiIcon } from "@/components/ui/icon";
import type { Dict } from "@/i18n/dictionaries";

export interface NavItem {
  href: string;
  label: string;
  icon: UiIcon;
}

export function primaryNav(t: Dict): NavItem[] {
  return [
    { href: "/workspace", label: t.nav.files, icon: "grid" },
    { href: "/convert", label: t.nav.convert, icon: "convert" },
    { href: "/pdf", label: t.nav.pdf, icon: "pdf" },
    { href: "/image-to-text", label: t.nav.ocr, icon: "scan" },
    { href: "/cv-builder", label: t.nav.cv, icon: "cv" },
    { href: "/translate", label: t.nav.translate, icon: "translate" },
    { href: "/ai", label: t.nav.ai, icon: "sparkles" },
    ...(FLAGS.examAi
      ? [{ href: "/exam-ai", label: t.nav.exam, icon: "exam" as const }]
      : []),
    ...(FLAGS.office
      ? [{ href: "/office", label: "Office", icon: "office" as const }]
      : []),
    { href: "/developers", label: "API", icon: "grid" },
  ];
}

/** Bottom tab bar on mobile: the five most-used destinations. */
export function mobileTabs(t: Dict): NavItem[] {
  return [
    { href: "/", label: t.nav.home, icon: "home" },
    { href: "/convert", label: t.nav.convert, icon: "convert" },
    { href: "/pdf", label: "PDF", icon: "pdf" },
    { href: "/cv-builder", label: "CV", icon: "cv" },
    { href: "/ai", label: t.nav.ai, icon: "sparkles" },
  ];
}
