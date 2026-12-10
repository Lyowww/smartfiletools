/** Section colours and the address → section rule, kept small so client components can use them. */
import type { SectionId } from "@/i18n/sections";

export const SECTION_COLORS: Record<SectionId, string> = {
  workspace: "#64748b",
  pdf: "#ef4444",
  convert: "#6366f1",
  ocr: "#3b82f6",
  ai: "#a855f7",
  create: "#14b8a6",
  developers: "#f59e0b",
};

/** Which section a page belongs to, from its address. */
export function sectionOfHref(href: string): SectionId {
  if (href.startsWith("/pdf")) return "pdf";
  if (href.startsWith("/convert")) return "convert";
  if (href.startsWith("/ocr") || href.startsWith("/image-to-text") || href.startsWith("/armenian-ocr") || href.startsWith("/translate")) return "ocr";
  if (href.startsWith("/ai") || href.startsWith("/exam-ai")) return "ai";
  if (href.startsWith("/create") || href.startsWith("/cv") || href.startsWith("/armenian-cv") || href.startsWith("/dashboard/websites")) return "create";
  if (href.startsWith("/developers") || href.startsWith("/chrome-extension")) return "developers";
  return "workspace";
}
