/**
 * Addresses of the CV landing pages and content hub, and how their language versions point at each other.
 * Paths are written without the language prefix.
 */
import type { Locale } from "@/i18n/config";

export const CV_BUILDER_PATH = "/cv-builder";
/** English page about writing a CV in Armenian. Its Armenian and Russian versions are /cv-builder. */
export const ARMENIAN_CV_PATH = "/armenian-cv-builder";
export const CV_HUB_PATH = "/cv";
export const CV_COMPARE_PATH = "/cv/free-cv-builders-armenia";
export const cvExamplePath = (slug: string) => `/cv/examples/${slug}`;
export const cvGuidePath = (slug: string) => `/cv/guides/${slug}`;

/** The page about Armenian CVs in a given language. */
export const armenianCvPath = (locale: Locale) => (locale === "en" ? ARMENIAN_CV_PATH : CV_BUILDER_PATH);

type Alternates = Record<string, string>;

/** hreflang group "build a CV in Armenian": /en/armenian-cv-builder, /hy/cv-builder, /ru/cv-builder. */
export const ARMENIAN_CV_ALTERNATES: Alternates = {
  en: `/en${ARMENIAN_CV_PATH}`,
  hy: `/hy${CV_BUILDER_PATH}`,
  ru: `/ru${CV_BUILDER_PATH}`,
  "x-default": `/en${ARMENIAN_CV_PATH}`,
};

/** /en/cv-builder is the general English CV page and has no translation of its own. */
export const GENERAL_CV_ALTERNATES: Alternates = { en: `/en${CV_BUILDER_PATH}`, "x-default": `/en${CV_BUILDER_PATH}` };

export const cvBuilderAlternates = (locale: Locale) => (locale === "en" ? GENERAL_CV_ALTERNATES : ARMENIAN_CV_ALTERNATES);

/** When the CV pages were first published and last changed (YYYY-MM-DD). */
export const CV_PUBLISHED = "2026-12-10";
export const CV_MODIFIED = "2026-12-10";
