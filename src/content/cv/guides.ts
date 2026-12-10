/** How-to guides about writing a CV, in all three languages. */
import type { ContentSection } from "@/components/marketing/content-page";
import type { Locale } from "@/i18n/config";
import { guidesEn } from "./guides-en";
import { guidesHy } from "./guides-hy";
import { guidesRu } from "./guides-ru";

export const CV_GUIDES = ["write-cv-in-armenian", "first-job-cv", "translate-cv", "cv-vs-resume-armenia"] as const;
export type GuideSlug = (typeof CV_GUIDES)[number];

export interface GuideCopy {
  metaTitle: string;
  metaDescription: string;
  h1: string;
  /** The short answer, shown first. */
  answer: string;
  sections: ContentSection[];
}

const COPY: Record<Locale, Record<GuideSlug, GuideCopy>> = { en: guidesEn, hy: guidesHy, ru: guidesRu };

export const isGuide = (slug: string): slug is GuideSlug => (CV_GUIDES as readonly string[]).includes(slug);
export const guideCopy = (locale: Locale, slug: GuideSlug) => COPY[locale][slug];
