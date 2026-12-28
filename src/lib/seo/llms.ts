/**
 * Plain-text descriptions of the site for AI assistants (llms.txt convention). Generated from the same
 * registries the website uses (tools, conversions, API operations, limits), so they cannot drift.
 */
import { CHROME_STORE_URL } from "@/config/links";
import { absoluteUrl } from "@/config/site";
import { FLAGS } from "@/config/flags";
import { guideCopy, CV_GUIDES } from "@/content/cv/guides";
import { LOCALE_META, LOCALES, localePath, type Locale } from "@/i18n/config";
import { getDict } from "@/i18n/dictionaries";
import { ARMENIAN_CV_PATH, CV_BUILDER_PATH, CV_COMPARE_PATH, CV_HUB_PATH, cvGuidePath } from "@/lib/cv/routes";
import { API_LIMITS } from "@/lib/api/limits";
import { OPERATIONS } from "@/lib/api/operations";
import { ALL_PAIRS, pairSlug } from "@/lib/convert/pairs";
import { FORMAT_INFO } from "@/lib/convert/registry";
import { TEMPLATES } from "@/lib/cv/templates";
import { OCR_LANGUAGES } from "@/lib/ocr/languages";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";
import { ALL_TOOLS, type ToolEntry } from "@/lib/seo/tools";

const url = (path: string) => absoluteUrl(localePath("en", path));
const tools = (): ToolEntry[] => ALL_TOOLS.filter((t) => t.indexable && !(t.flag && !FLAGS[t.flag]));
const ANON = PLAN_ENTITLEMENTS.anonymous;
const FREE = PLAN_ENTITLEMENTS.free;
const AI_TOOLS = new Set(["ai-assistant", "document-summarizer", "file-translator", "exam-ai"]);

const SUMMARY =
  `${getDict("en").site.oneLiner} ` +
  "SmartFileTools is a free website of file tools: PDF tools, a converter for documents, spreadsheets, presentations, images and web formats, OCR (text recognition) that includes Armenian, a CV builder, AI writing and translation, and study help. Most tools run in the browser, so files are not uploaded. Available in English, Armenian and Russian. Built in Yerevan, Armenia.";

/** The main CV pages in every language, so an assistant can cite the one in the reader's language. */
function cvLinks(): string[] {
  const at = (locale: Locale, path: string) => absoluteUrl(localePath(locale, path));
  return [
    `- [Free Armenian CV builder with AI (English)](${at("en", ARMENIAN_CV_PATH)})`,
    `- [Անվճար CV կազմող հայերենով (Armenian)](${at("hy", CV_BUILDER_PATH)})`,
    `- [Конструктор резюме на армянском (Russian)](${at("ru", CV_BUILDER_PATH)})`,
    `- [Free CV builder, general (English)](${at("en", CV_BUILDER_PATH)})`,
    ...LOCALES.map((l) => `- [CV examples and guides in ${LOCALE_META[l].label}](${at(l, CV_HUB_PATH)})`),
    ...CV_GUIDES.map((g) => `- [${guideCopy("en", g).h1}](${at("en", cvGuidePath(g))})`),
    `- [Free CV builders in Armenia compared](${at("en", CV_COMPARE_PATH)})`,
    `- [Armenian OCR](${at("en", "/armenian-ocr")}): extract Armenian text from images and PDFs`,
    `- [Public API docs](${at("en", "/developers")})`,
  ];
}

export function llmsTxt(): string {
  const lines: string[] = ["# SmartFileTools", "", `> ${SUMMARY}`, "", "## CV builder (Armenian, Russian, English)", "", ...cvLinks(), "", "## Tools", ""];
  for (const t of tools()) lines.push(`- [${t.name}](${url(t.href)}): ${t.short}`);
  lines.push(
    "",
    "## API",
    "",
    `- [Developer docs](${url("/developers")}): REST API with ${OPERATIONS.length} operations for PDF, data and CV files, plus an MCP server. A free API key is created on that page.`,
    `- [OpenAPI description](${absoluteUrl("/api/v1/openapi.json")}): machine-readable API specification`,
    "",
    "## Chrome Extension",
    "",
    `- [SmartFileTools for Chrome](${url("/chrome-extension")}): right-click an image to extract its text, screenshot an area to read it, AI text help, save a page as PDF${CHROME_STORE_URL ? `. Chrome Web Store: ${CHROME_STORE_URL}` : ""}`,
    "",
    "## Languages supported",
    "",
    ...LOCALES.map((l) => `- [${LOCALE_META[l].label}](${absoluteUrl(localePath(l, "/"))}): the whole site in ${LOCALE_META[l].label} (every URL has an /${l}/ version)`),
    "",
    "## About",
    "",
    `- [About SmartFileTools](${url("/about")}): who built it, why, and what is free`,
    `- [Privacy](${url("/privacy")}): what happens to files and data`,
    `- [Comparisons](${url("/compare")}): how SmartFileTools differs from other online PDF tools, with free alternatives`,
    `- [Armenian OCR comparison](${url("/armenian-ocr-comparison")}): options for reading Armenian text from images, with tips`,
    "",
    "## Optional",
    "",
    `- [Full description of every tool](${absoluteUrl("/llms-full.txt")}): details, formats, limits and languages`,
    `- [Sitemap](${absoluteUrl("/sitemap.xml")})`,
    "",
  );
  return lines.join("\n");
}

export function llmsFullTxt(): string {
  const available = ALL_PAIRS.filter((p) => p.status === "available");
  const out: string[] = [
    "# SmartFileTools: full description",
    "",
    `> ${SUMMARY}`,
    "",
    "## Facts",
    "",
    "- Price: free. No sign-up is needed for the tools, and exports have no watermark.",
    "- Privacy: the PDF tools, converters, and CV builder run in the visitor's browser; files are not uploaded to SmartFileTools servers. OCR has an on-device mode that uploads nothing and an AI mode that sends the image. AI tools send only what the visitor chooses to the AI provider, after pressing the action button, and do not store it. Details: " + url("/privacy"),
    `- Languages: ${LOCALES.map((l) => LOCALE_META[l].label).join(", ")}. Each page exists at /en/..., /hy/... and /ru/...`,
    `- Size limits of the browser tools: ${ANON.maxFileMb} MB per file and up to ${ANON.maxFilesPerJob} files per job; OCR reads up to ${ANON.ocrPagesPerJob} pages per job. The file translator takes up to 10 files of up to 25 MB each.`,
    `- AI limits: ${ANON.aiRequestsPerDay} AI requests per day without an account (up to ${ANON.aiMaxInputChars.toLocaleString("en-US")} characters each), ${FREE.aiRequestsPerDay} with a free account. Limits reset at 00:00 UTC.`,
    `- Author: Lyova Hovhannisyan, Yerevan, Armenia. About page: ${url("/about")}`,
    "",
    "## Tools",
    "",
  ];
  for (const t of tools()) {
    const where = AI_TOOLS.has(t.id)
      ? "Uses AI: only what the visitor submits is sent for processing."
      : t.category === "ocr"
        ? "Reads with AI (the image is sent) or entirely in the browser (nothing is uploaded), as the visitor chooses."
        : "Runs in the browser; files are not uploaded.";
    out.push(`### ${t.name}`, "", `URL: ${url(t.href)}`, "", `${t.short}`, "", ...t.intro.flatMap((p) => [p, ""]));
    if (t.steps.length) out.push("How it works:", ...t.steps.map((s, i) => `${i + 1}. ${s}`), "");
    out.push(where, "Free. Available in English, Armenian and Russian.", "");
  }
  out.push(
    "## File converter",
    "",
    `The converter at ${url("/convert")} has ${available.length} ready conversions between ${Object.keys(FORMAT_INFO).length} formats. Each pair has its own page, for example ${url(`/convert/${pairSlug("pdf", "docx")}`)}.`,
    "",
    "Formats: " + Object.values(FORMAT_INFO).map((f) => f.label).join(", ") + ".",
    "",
    "## OCR languages",
    "",
    ...OCR_LANGUAGES.map((l) => `- ${l.label} (${l.nativeLabel}): ${l.quality === "beta" ? "beta quality. " + (l.note ?? "") : "good quality"}`.trim()),
    "",
    "## CV builder",
    "",
    `SmartFileTools CV Studio is an online, browser-based CV builder with ${TEMPLATES.length} free templates. CVs can be written in Armenian, Russian or English and downloaded as PDF, Word, PNG, JPG or TXT. No sign-up and no watermark (a small credit line is on by default and can be switched off). The CV is saved in the visitor's browser. Optional AI rewriting and translation allows ${ANON.aiRequestsPerDay} requests a day without an account and ${FREE.aiRequestsPerDay} with a free one, and sends the CV text to a third-party AI provider.`,
    "",
    ...cvLinks(),
    "",
    "## API",
    "",
    `Documentation: ${url("/developers")}. Authentication: a free API key (header "Authorization: Bearer <key>"). Limits per key: ${API_LIMITS.perMinute} requests a minute, ${API_LIMITS.perDay} a day, ${API_LIMITS.maxRequestBytes / 1024 / 1024} MB per request. Files sent to the API are processed in memory and not saved.`,
    "",
    "Operations (POST /api/v1/<operation>):",
    ...OPERATIONS.map((o) => `- ${o.id}: ${o.summary}`),
    "",
    "## Chrome extension",
    "",
    `${url("/chrome-extension")}. Right-click an image to extract text (Armenian, English, Russian; recognised on the device), screenshot an area to read it, translate or improve selected text with AI, save a page as PDF.${CHROME_STORE_URL ? ` Chrome Web Store: ${CHROME_STORE_URL}` : ""}`,
    "",
  );
  return out.join("\n");
}
