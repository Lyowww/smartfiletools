/** Templates shown with a screenshot on the landing pages, each filled with one of the example CVs. */
import type { ExampleSlug } from "@/content/cv/examples";
import type { CvTemplate } from "@/lib/cv/model";

export const GALLERY: readonly { template: CvTemplate; example: ExampleSlug; accent: string }[] = [
  { template: "classic", example: "accountant", accent: "#1e3a8a" },
  { template: "modern", example: "customer-support", accent: "#be123c" },
  { template: "mono", example: "software-developer", accent: "#4f46e5" },
  { template: "sidebar", example: "sales-manager", accent: "#0f766e" },
  { template: "aurora", example: "designer", accent: "#7c3aed" },
  { template: "nordic", example: "nurse", accent: "#14b8a6" },
  { template: "journal", example: "teacher", accent: "#0f766e" },
  { template: "starter", example: "student-first-job", accent: "#0ea5e9" },
  { template: "executive", example: "sales-manager", accent: "#1e3a8a" },
  { template: "timeline", example: "software-developer", accent: "#0ea5e9" },
  { template: "coral", example: "designer", accent: "#ef4444" },
  { template: "metro", example: "accountant", accent: "#334155" },
];

export const SHOT = { width: 600, height: 849 };
export const templateShot = (locale: string, template: string) => `/cv/templates/${locale}-${template}.webp`;
export const exampleShot = (locale: string, slug: string) => `/cv/examples/${locale}-${slug}.webp`;
