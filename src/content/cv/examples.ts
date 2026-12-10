/**
 * Sample CVs by profession. Every person, company contact and number in them is invented; the pages say so.
 * The same data draws the text of the page and the screenshot (scripts/cv-screenshots.tsx).
 */
import type { Locale } from "@/i18n/config";
import { emptyCv, type CvData, type CvTemplate } from "@/lib/cv/model";
import { examplesEn } from "./examples-en";
import { examplesHy } from "./examples-hy";
import { examplesRu } from "./examples-ru";

export const CV_EXAMPLES = [
  { slug: "software-developer", template: "mono", accent: "#4f46e5" },
  { slug: "accountant", template: "classic", accent: "#1e3a8a" },
  { slug: "student-first-job", template: "starter", accent: "#0ea5e9" },
  { slug: "teacher", template: "journal", accent: "#0f766e" },
  { slug: "sales-manager", template: "executive", accent: "#1e3a8a" },
  { slug: "designer", template: "aurora", accent: "#7c3aed" },
  { slug: "nurse", template: "nordic", accent: "#14b8a6" },
  { slug: "customer-support", template: "modern", accent: "#be123c" },
] as const satisfies readonly { slug: string; template: CvTemplate; accent: string }[];

export type ExampleSlug = (typeof CV_EXAMPLES)[number]["slug"];

export interface ExampleCopy {
  /** Short profession name used in lists and breadcrumbs. */
  name: string;
  metaTitle: string;
  metaDescription: string;
  h1: string;
  intro: string;
  cv: {
    name: string;
    title: string;
    location: string;
    summary: string;
    experience: { role: string; company: string; start: string; end: string; bullets: string[] }[];
    education: { degree: string; school: string; start: string; end: string; details?: string }[];
    skills: string[];
    languages: string[];
  };
  tips: string[];
}

const COPY: Record<Locale, Record<ExampleSlug, ExampleCopy>> = { en: examplesEn, hy: examplesHy, ru: examplesRu };

export const findExample = (slug: string) => CV_EXAMPLES.find((e) => e.slug === slug);
export const exampleCopy = (locale: Locale, slug: ExampleSlug) => COPY[locale][slug];

/** The example as CV Studio data, ready for the preview component. */
export function exampleCvData(locale: Locale, slug: ExampleSlug): CvData {
  const def = findExample(slug)!;
  const c = COPY[locale][slug].cv;
  return {
    ...emptyCv(locale),
    credit: false,
    template: def.template,
    accent: def.accent,
    name: c.name,
    title: c.title,
    location: c.location,
    email: "name@example.com",
    phone: "+374 00 000000",
    summary: c.summary,
    experience: c.experience.map((e, i) => ({ id: `x${i}`, location: "", role: e.role, company: e.company, start: e.start, end: e.end, bullets: e.bullets.join("\n") })),
    education: c.education.map((e, i) => ({ id: `d${i}`, degree: e.degree, school: e.school, start: e.start, end: e.end, details: e.details ?? "" })),
    skills: c.skills.join("\n"),
    languages: c.languages.join("\n"),
  };
}
