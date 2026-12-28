/**
 * Comparison, alternative and Armenian-OCR pages. Everything said about SmartFileTools here is checked against the
 * code (limits, privacy, languages). Facts about other services are NOT written down: competitor cells show a neutral
 * "check their site" line until someone verifies a fact and fills in `COMPETITOR_FACTS` (see the list below).
 */
import type { ContentSection } from "@/components/marketing/content-page";
import type { Locale } from "@/i18n/config";
import { API_LIMITS } from "@/lib/api/limits";
import { PLAN_ENTITLEMENTS } from "@/lib/plans/entitlements";

export type CompetitorId = "ilovepdf" | "smallpdf" | "adobe-acrobat-online";
export interface Competitor {
  id: CompetitorId;
  /** Plain text name (never a logo). */
  name: string;
  /** Host shown to readers, so they can check current details. */
  site: string;
  /** URL slugs. */
  compareSlug: string;
  alternativeSlug?: string;
}

export const COMPETITORS: Competitor[] = [
  { id: "ilovepdf", name: "iLovePDF", site: "ilovepdf.com", compareSlug: "smartfiletools-vs-ilovepdf", alternativeSlug: "ilovepdf" },
  { id: "smallpdf", name: "Smallpdf", site: "smallpdf.com", compareSlug: "smartfiletools-vs-smallpdf", alternativeSlug: "smallpdf" },
  { id: "adobe-acrobat-online", name: "Adobe Acrobat online", site: "adobe.com/acrobat/online", compareSlug: "smartfiletools-vs-adobe-acrobat-online" },
];

export const findByCompareSlug = (slug: string) => COMPETITORS.find((c) => c.compareSlug === slug);
export const findByAlternativeSlug = (slug: string) => COMPETITORS.find((c) => c.alternativeSlug === slug);

/**
 * Verified facts about other services, by competitor and feature row. EMPTY ON PURPOSE.
 * TODO: verify (as of 2026-12-09), then add an entry per language, e.g.
 *   COMPETITOR_FACTS["ilovepdf"]["price"] = { en: "...", hy: "...", ru: "..." }
 * Rows to check for each of iLovePDF, Smallpdf and Adobe Acrobat online (see the root checklist):
 *   price (free plan and limits), processing (browser or server), armenianOcr, fileLimits, api, extension, languages.
 */
export type FeatureId = "price" | "processing" | "armenianOcr" | "fileLimits" | "api" | "extension" | "languages";
export const COMPETITOR_FACTS: Partial<Record<CompetitorId, Partial<Record<FeatureId, Record<Locale, string>>>>> = {};

const ANON = PLAN_ENTITLEMENTS.anonymous;

interface Strings {
  checkOn: string;
  feature: string;
  us: string;
  features: Record<FeatureId, string>;
  ours: Record<FeatureId, string>;
  chooseH: string;
  choose: string[];
  limitsH: string;
  limits: string[];
  limitsTail: string;
  howH: string;
  howIntro: string;
  how: string[];
  noteCompetitors: string;
  faqTitle: string;
  ctaTitle: string;
  ctaText: string;
  ctaPdf: string;
  ctaAll: string;
  vs: { title: string; meta: string; metaDesc: string; answer: string; lead: string; tableH: string; faqs: { q: string; a: string }[] };
  alt: { title: string; meta: string; metaDesc: string; answer: string; lead: string; doH: string; do: string[]; diffH: string; diff: string[]; switchH: string; switchSteps: string[]; faqs: { q: string; a: string }[] };
  hub: { title: string; meta: string; metaDesc: string; answer: string; lead: string; cardsH: string; vsLabel: string; altLabel: string; ocrLabel: string; ocrDesc: string; howH: string; how: string[] };
  ocr: { title: string; meta: string; metaDesc: string; answer: string; lead: string; tableH: string; head: [string, string, string, string]; rows: [string, string, string, string][]; tipsH: string; tips: string[]; whyH: string; why: string[]; faqs: { q: string; a: string }[]; ctaText: string; ctaExt: string; extPath: string };
}

const en: Strings = {
  checkOn: "Check {site} for current details",
  feature: "Feature",
  us: "SmartFileTools",
  features: { price: "Price and sign-up", processing: "Where files are processed", armenianOcr: "Armenian text recognition (OCR)", fileLimits: "File limits", api: "Developer API", extension: "Browser extension", languages: "Interface languages" },
  ours: {
    price: "Free. No sign-up and no watermark on exports.",
    processing: "In your browser: the PDF tools, converter, CV builder don't upload files, and OCR has an on-device mode. AI tools and AI OCR send what you submit to an AI provider.",
    armenianOcr: "Yes, with AI or on your device (beta).",
    fileLimits: `Up to ${ANON.maxFileMb} MB per file in the browser tools; OCR reads up to ${ANON.ocrPagesPerJob} pages per job.`,
    api: `Free API key; ${API_LIMITS.perMinute} requests a minute, ${API_LIMITS.perDay} a day, ${API_LIMITS.maxRequestBytes / 1024 / 1024} MB per request.`,
    extension: "Chrome extension: image OCR, screenshot OCR, AI text help, save a page as PDF.",
    languages: "English, Armenian, Russian.",
  },
  chooseH: "When SmartFileTools is a good fit",
  choose: [
    "You want a free tool with no sign-up and no watermark.",
    "You would rather not upload documents: files stay on your device.",
    "You need Armenian text recognition, or an Armenian or Russian interface.",
    "You want a developer API or an MCP server with a free key.",
  ],
  limitsH: "Where SmartFileTools has limits today",
  limits: [
    `Files are limited to ${ANON.maxFileMb} MB each in the browser tools.`,
    "Optimize PDF is lossless only: PDFs made mostly of photos may not shrink, and image downsampling is not available yet.",
    "Password-protected PDFs can't be merged yet. Remove the password first.",
    "The PDF watermark font supports Latin characters only.",
    "Armenian recognition is in beta and should be reviewed.",
    `AI features have small free daily limits (${ANON.aiRequestsPerDay} requests without an account).`,
  ],
  limitsTail: "If one of these matters for your task, check what other services offer for it before you decide.",
  howH: "How to compare any PDF tool",
  howIntro: "Whichever service you consider, ask the same few questions:",
  how: [
    "Is it really free, and what changes after the free limit?",
    "Where does my file go: is it processed on my device or uploaded?",
    "Do I need an account, and are exports watermarked?",
    "What are the file size and daily use limits?",
    "Does it handle my language and my kind of document (for example Armenian scans)?",
  ],
  noteCompetitors: "Information about other services can change. We name them only to help you compare; check their sites for current details.",
  faqTitle: "Questions",
  ctaTitle: "Try it yourself",
  ctaText: "Every tool opens instantly, with no sign-up.",
  ctaPdf: "Open the PDF tools",
  ctaAll: "All tools",
  vs: {
    title: "SmartFileTools vs {c}",
    meta: "SmartFileTools vs {c}: PDF tools compared",
    metaDesc: "SmartFileTools and {c} compared fairly: price, privacy, limits, Armenian OCR and where each one fits. Free, no sign-up, in your browser.",
    answer: "SmartFileTools and {c} are both online tools for working with PDF files; SmartFileTools is free, needs no sign-up, processes most files in your browser and also reads Armenian text.",
    lead: "This page lists what we can verify about SmartFileTools. For {c}'s current plans, limits and features, check {site}.",
    tableH: "At a glance",
    faqs: [
      { q: "Is SmartFileTools free compared with {c}?", a: "SmartFileTools is free, with no sign-up and no watermark on exports. For {c}'s current pricing and free limits, check {site}." },
      { q: "Does SmartFileTools upload my files?", a: "The PDF tools, converter, CV builder run in your browser and do not upload your files. OCR has an AI mode that sends the image to an AI provider and an on-device mode that sends nothing. AI tools send what you submit." },
      { q: "Can SmartFileTools read Armenian text?", a: "Yes. Armenian OCR reads with AI for the best accuracy, or on your device with an open engine that is still in beta. Please review the result, especially the letter «և»." },
      { q: "Should I use SmartFileTools or {c}?", a: "Try SmartFileTools for common tasks such as merging, splitting, converting and OCR. If you need a feature it doesn't have, see the limits above and check {site}." },
    ],
  },
  alt: {
    title: "Free {c} alternative",
    meta: "Free {c} alternative: SmartFileTools",
    metaDesc: "Looking for a free {c} alternative? SmartFileTools merges, splits, converts and reads PDFs in your browser. No sign-up, no watermark, Armenian OCR.",
    answer: "SmartFileTools is a free alternative to {c} for common PDF tasks: merge, split, rotate, reorder, extract pages, watermark, images to PDF, PDF to text and file conversion, all in your browser without sign-up.",
    lead: "It is built for everyday jobs and for Armenian, English and Russian speakers.",
    doH: "What you can do",
    do: ["Merge, split, rotate, reorder and extract PDF pages.", "Turn images into a PDF and a PDF into images or text.", "Convert between PDF, Word, Excel, PowerPoint, images, HTML and more.", "Read text from photos and scans, including Armenian.", "Build a CV, translate files and use AI helpers."],
    diffH: "How it is different",
    diff: ["Files stay on your device for the browser tools.", "Free, with no sign-up and no watermark.", "Interface in English, Armenian and Russian.", "A free developer API and a Chrome extension."],
    switchH: "How to switch",
    switchSteps: ["Open the tool you need, for example Merge PDF.", "Drop your file in: it opens on your device.", "Download the result. No account is needed."],
    faqs: [
      { q: "Is SmartFileTools really a free {c} alternative?", a: "For the common tasks listed on this page, yes: SmartFileTools is free with no sign-up and no watermark. For features it doesn't have, see the limits on our comparison page." },
      { q: "Do I need an account?", a: "No. The tools work without an account." },
      { q: "Are my files uploaded?", a: "Not for the browser tools, which run on your device. OCR uploads the image only in its AI mode." },
      { q: "Where can I see {c}'s details?", a: "On {site}." },
    ],
  },
  hub: {
    title: "SmartFileTools compared",
    meta: "Compare SmartFileTools with other online PDF tools",
    metaDesc: "Fair comparisons of SmartFileTools with other online PDF tools, free alternatives, and a guide to Armenian OCR options.",
    answer: "These pages compare SmartFileTools, a free browser-based set of PDF, OCR and file tools, with other online PDF services, and explain when each choice makes sense.",
    lead: "We state only facts about SmartFileTools that we can verify, and we point to the other services' own sites for theirs.",
    cardsH: "Pages",
    vsLabel: "SmartFileTools vs {c}",
    altLabel: "Free {c} alternative",
    ocrLabel: "Armenian OCR comparison",
    ocrDesc: "Options for reading Armenian text from images and scans.",
    howH: "How we write these pages",
    how: ["Facts about SmartFileTools are checked against how the product actually works.", "We don't copy text or logos from other services, and we say where we have limits.", "For other services we link you to their sites instead of guessing."],
  },
  ocr: {
    title: "Armenian OCR comparison",
    meta: "Armenian OCR compared: how to read Armenian text from images",
    metaDesc: "Options for Armenian (Հայերեն) OCR: on-device browser OCR, the open Tesseract engine and other services, with tips for better results.",
    answer: "Armenian OCR turns pictures and scans of Armenian text into editable text; SmartFileTools offers free Armenian OCR with an AI mode and an on-device mode that uses the open-source Tesseract engine (beta).",
    lead: "Quality varies with the scan. Below is what we can say about our own tool and how to check the others.",
    tableH: "Options",
    head: ["Option", "How it works", "Armenian support", "Where the image goes"],
    rows: [
      ["SmartFileTools Armenian OCR", "AI, or the open Tesseract engine in your browser", "Yes", "Sent to AI in AI mode; stays on your device otherwise"],
      ["Tesseract (open source, on your computer)", "Command-line engine with the Armenian language model", "The engine has an Armenian model, which is what SmartFileTools uses", "Stays on your computer"],
      ["Online OCR services", "Upload the image to a server", "Check the service's list of languages", "Uploaded; read its privacy policy"],
      ["PDF editors with OCR", "Desktop or online PDF software", "Check the product's list of OCR languages", "Depends on the product"],
    ],
    tipsH: "Tips for better Armenian OCR",
    tips: ["Use clear printed text; handwriting and decorative fonts are hard for any OCR.", "Scan or photograph at a high resolution, straight and evenly lit, with dark text on a light background.", "Crop to the text and remove shadows or folds.", "Read the result: the ligature «և» is often misread by the open model, and numbers can be confused with letters.", "For long documents, check a page first, then run the rest."],
    whyH: "How to choose",
    why: ["If you care about privacy, choose a mode that runs on your device.", "If you need guaranteed quality for a contract or an official form, compare services on your own sample scan.", "Always proofread important text."],
    faqs: [
      { q: "Is there a free Armenian OCR?", a: "Yes. SmartFileTools Armenian OCR is free, needs no sign-up and works with AI or in your browser. Review the result." },
      { q: "Is my image uploaded?", a: "Only in AI mode, where it is sent to an AI provider to be read and not kept by us. In “On this device” mode only the language data is downloaded." },
      { q: "Why is the letter «և» sometimes wrong?", a: "The open Tesseract model often misreads this ligature. Check it when you proofread." },
      { q: "Can I use it in Chrome without opening the site?", a: "Yes: the SmartFileTools Chrome extension reads Armenian text from images and screenshots on your device." },
    ],
    ctaText: "Pick an image and choose: AI for accuracy, or on your device to upload nothing.",
    ctaExt: "Chrome extension",
    extPath: "/chrome-extension",
  },
};

const hy: Strings = {
  checkOn: "Ընթացիկ տվյալների համար՝ {site}",
  feature: "Հնարավորություն",
  us: "SmartFileTools",
  features: { price: "Գին և գրանցում", processing: "Որտեղ են մշակվում ֆայլերը", armenianOcr: "Հայերեն տեքստի ճանաչում (OCR)", fileLimits: "Ֆայլերի սահմանաչափեր", api: "API ծրագրավորողների համար", extension: "Դիտարկչի ընդլայնում", languages: "Ինտերֆեյսի լեզուներ" },
  ours: {
    price: "Անվճար։ Առանց գրանցման և ջրանշանի։",
    processing: "Ձեր բրաուզերում՝ PDF գործիքները, փոխարկիչը, CV ստեղծողը ֆայլեր չեն վերբեռնում, իսկ OCR-ն ունի սարքում աշխատող ռեժիմ։ AI գործիքները և AI OCR-ն ձեր ներկայացրածն ուղարկում են AI մատակարարին։",
    armenianOcr: "Այո՝ AI-ով կամ ձեր սարքում (բետա)։",
    fileLimits: `Բրաուզերի գործիքներում՝ մինչև ${ANON.maxFileMb} ՄԲ մեկ ֆայլի համար. OCR-ը կարդում է մինչև ${ANON.ocrPagesPerJob} էջ մեկ առաջադրանքում։`,
    api: `Անվճար API բանալի՝ րոպեում ${API_LIMITS.perMinute}, օրական ${API_LIMITS.perDay} հարցում, մինչև ${API_LIMITS.maxRequestBytes / 1024 / 1024} ՄԲ հարցման համար։`,
    extension: "Chrome ընդլայնում՝ նկարի OCR, սքրինշոթի OCR, AI տեքստի օգնություն, էջը՝ PDF։",
    languages: "Հայերեն, անգլերեն, ռուսերեն։",
  },
  chooseH: "Երբ է SmartFileTools-ը հարմար",
  choose: ["Ցանկանում եք անվճար գործիք՝ առանց գրանցման և ջրանշանի։", "Չեք ուզում փաստաթղթեր վերբեռնել՝ ֆայլերը մնում են ձեր սարքում։", "Պետք է հայերեն տեքստի ճանաչում կամ հայերեն/ռուսերեն ինտերֆեյս։", "Ցանկանում եք API կամ MCP սերվեր՝ անվճար բանալիով։"],
  limitsH: "Որտեղ SmartFileTools-ն այսօր սահմանափակ է",
  limits: [
    `Բրաուզերի գործիքներում ֆայլը մինչև ${ANON.maxFileMb} ՄԲ է։`,
    "PDF-ի օպտիմալացումն անկորուստ է. հիմնականում նկարներից բաղկացած PDF-ները կարող են չփոքրանալ, նկարների նվազեցումը դեռ հասանելի չէ։",
    "Գաղտնաբառով պաշտպանված PDF-ները դեռ չեն միավորվում. նախ հանեք գաղտնաբառը։",
    "PDF ջրանշանի տառատեսակը աջակցում է միայն լատինական նիշեր։",
    "Հայերենի ճանաչումը բետա է և պահանջում է ստուգում։",
    `AI հնարավորությունների անվճար օրական սահմանը փոքր է (${ANON.aiRequestsPerDay} հարցում՝ առանց հաշվի)։`,
  ],
  limitsTail: "Եթե սրանցից որևէ մեկը կարևոր է ձեր խնդրի համար, նախքան որոշելը ստուգեք, թե ինչ են առաջարկում այլ ծառայությունները։",
  howH: "Ինչպես համեմատել ցանկացած PDF գործիք",
  howIntro: "Ցանկացած ծառայության համար տվեք նույն հարցերը.",
  how: ["Իսկապե՞ս անվճար է, և ինչ է փոխվում անվճար սահմանից հետո։", "Ո՞ւր է գնում իմ ֆայլը՝ մշակվում է իմ սարքու՞մ, թե՞ վերբեռնվում է։", "Պե՞տք է հաշիվ, և արդյո՞ք արտահանումները ջրանշանով են։", "Որո՞նք են ֆայլի չափի և օրական օգտագործման սահմանները։", "Աջակցո՞ւմ է իմ լեզվին և փաստաթղթի տեսակին (օրինակ՝ հայերեն սկաններին)։"],
  noteCompetitors: "Այլ ծառայությունների տվյալները կարող են փոխվել։ Մենք դրանք նշում ենք միայն համեմատելու համար. ընթացիկ տվյալների համար այցելեք նրանց կայքերը։",
  faqTitle: "Հարցեր",
  ctaTitle: "Փորձեք ինքներդ",
  ctaText: "Յուրաքանչյուր գործիք բացվում է անմիջապես՝ առանց գրանցման։",
  ctaPdf: "Բացել PDF գործիքները",
  ctaAll: "Բոլոր գործիքները",
  vs: {
    title: "SmartFileTools և {c}",
    meta: "SmartFileTools և {c}՝ համեմատություն",
    metaDesc: "SmartFileTools-ի և {c}-ի արդար համեմատություն՝ գին, գաղտնիություն, սահմանաչափեր, հայերեն OCR։ Անվճար, առանց գրանցման, բրաուզերում։",
    answer: "SmartFileTools-ը և {c}-ը երկուսն էլ առցանց գործիքներ են PDF ֆայլերի հետ աշխատելու համար. SmartFileTools-ն անվճար է, գրանցում չի պահանջում, ֆայլերի մեծ մասը մշակում է բրաուզերում և կարդում է նաև հայերեն տեքստ։",
    lead: "Այս էջում նշված է այն, ինչ կարող ենք հաստատել SmartFileTools-ի մասին։ {c}-ի ընթացիկ փաթեթների, սահմանաչափերի և հնարավորությունների համար տես {site}։",
    tableH: "Մի հայացքով",
    faqs: [
      { q: "SmartFileTools-ն անվճա՞ր է՝ {c}-ի համեմատ։", a: "SmartFileTools-ն անվճար է՝ առանց գրանցման և ջրանշանի։ {c}-ի ընթացիկ գների և անվճար սահմանների համար տես {site}։" },
      { q: "SmartFileTools-ը վերբեռնո՞ւմ է իմ ֆայլերը։", a: "PDF գործիքները, փոխարկիչը, CV ստեղծողը աշխատում են ձեր բրաուզերում և ֆայլերը չեն վերբեռնում։ OCR-ն ունի AI ռեժիմ, որը նկարն ուղարկում է AI մատակարարին, և սարքի ռեժիմ, որը ոչինչ չի ուղարկում։ AI գործիքներն ուղարկում են ձեր ներկայացրածը։" },
      { q: "SmartFileTools-ը կարո՞ղ է կարդալ հայերեն տեքստ։", a: "Այո։ Հայերեն OCR-ը AI-ով կարդում է առավելագույն ճշգրտությամբ, կամ աշխատում է ձեր սարքում՝ բաց շարժիչով (բետա)։ Ստուգեք արդյունքը, հատկապես «և» տառը։" },
      { q: "Օգտագործե՞մ SmartFileTools, թե՞ {c}։", a: "Փորձեք SmartFileTools-ը սովորական խնդիրների համար՝ միավորում, բաժանում, փոխարկում, OCR։ Եթե պետք է մի հնարավորություն, որ չկա, տես վերևի սահմանները և ստուգեք {site}։" },
    ],
  },
  alt: {
    title: "{c}-ի անվճար այլընտրանք",
    meta: "{c}-ի անվճար այլընտրանք՝ SmartFileTools",
    metaDesc: "Փնտրո՞ւմ եք {c}-ի անվճար այլընտրանք։ SmartFileTools-ը միավորում, բաժանում, փոխարկում և կարդում է PDF-ները բրաուզերում՝ առանց գրանցման, հայերեն OCR-ով։",
    answer: "SmartFileTools-ը {c}-ի անվճար այլընտրանք է PDF-ի սովորական խնդիրների համար՝ միավորում, բաժանում, պտտում, վերադասավորում, էջերի առանձնացում, ջրանշան, նկարներից PDF, PDF-ից տեքստ և ֆայլերի փոխարկում՝ բրաուզերում, առանց գրանցման։",
    lead: "Այն ստեղծված է առօրյա խնդիրների և հայերեն, անգլերեն ու ռուսերեն խոսողների համար։",
    doH: "Ինչ կարող եք անել",
    do: ["Միավորել, բաժանել, պտտել, վերադասավորել և առանձնացնել PDF էջեր։", "Նկարներից ստանալ PDF, իսկ PDF-ից՝ նկարներ կամ տեքստ։", "Փոխարկել PDF, Word, Excel, PowerPoint, նկարներ, HTML և այլն։", "Կարդալ տեքստը լուսանկարներից և սկաններից՝ հայերեն ներառյալ։", "Ստեղծել CV, թարգմանել ֆայլեր և օգտվել AI օգնականներից։"],
    diffH: "Ինչով է տարբերվում",
    diff: ["Բրաուզերի գործիքների դեպքում ֆայլերը մնում են ձեր սարքում։", "Անվճար՝ առանց գրանցման և ջրանշանի։", "Ինտերֆեյս՝ հայերեն, անգլերեն և ռուսերեն։", "Անվճար API ծրագրավորողների համար և Chrome ընդլայնում։"],
    switchH: "Ինչպես անցնել",
    switchSteps: ["Բացեք ձեզ պետք գործիքը, օրինակ՝ Միացնել PDF։", "Քաշեք ֆայլը. այն բացվում է ձեր սարքում։", "Ներբեռնեք արդյունքը։ Հաշիվ պետք չէ։"],
    faqs: [
      { q: "SmartFileTools-ն իսկապե՞ս {c}-ի անվճար այլընտրանք է։", a: "Այս էջում թվարկված սովորական խնդիրների համար՝ այո. SmartFileTools-ն անվճար է՝ առանց գրանցման և ջրանշանի։ Եթե հնարավորություն չկա, տես սահմանները մեր համեմատության էջում։" },
      { q: "Պե՞տք է հաշիվ։", a: "Ոչ։ Գործիքները աշխատում են առանց հաշվի։" },
      { q: "Ֆայլերս վերբեռնվո՞ւմ են։", a: "Բրաուզերի գործիքների դեպքում՝ ոչ։ Դրանք աշխատում են ձեր սարքում։" },
      { q: "Որտե՞ղ տեսնել {c}-ի տվյալները։", a: "{site}-ում։" },
    ],
  },
  hub: {
    title: "SmartFileTools-ի համեմատությունները",
    meta: "SmartFileTools-ի համեմատությունները այլ գործիքների հետ",
    metaDesc: "SmartFileTools-ի արդար համեմատությունները այլ առցանց PDF գործիքների հետ, անվճար այլընտրանքներ և հայերեն OCR տարբերակների ուղեցույց։",
    answer: "Այս էջերը համեմատում են SmartFileTools-ը՝ PDF, OCR և ֆայլերի անվճար բրաուզերային գործիքների փաթեթը, այլ առցանց PDF ծառայությունների հետ և բացատրում, թե երբ որ ընտրությունն է իմաստալից։",
    lead: "Մենք նշում ենք միայն SmartFileTools-ի այն փաստերը, որոնք կարող ենք հաստատել, իսկ մյուսների մասին հղում ենք տալիս նրանց սեփական կայքերին։",
    cardsH: "Էջեր",
    vsLabel: "SmartFileTools և {c}",
    altLabel: "{c}-ի անվճար այլընտրանք",
    ocrLabel: "Հայերեն OCR-ի համեմատություն",
    ocrDesc: "Տարբերակներ՝ նկարներից և սկաններից հայերեն տեքստ կարդալու համար։",
    howH: "Ինչպես ենք գրում այս էջերը",
    how: ["SmartFileTools-ի փաստերը ստուգվում են արտադրանքի իրական աշխատանքի դեմ։", "Մենք այլ ծառայությունների տեքստեր կամ լոգոներ չենք պատճենում և ասում ենք, որտեղ ունենք սահմանափակումներ։", "Այլ ծառայությունների դեպքում հղում ենք տալիս նրանց կայքերին՝ գուշակելու փոխարեն։"],
  },
  ocr: {
    title: "Հայերեն OCR-ի համեմատություն",
    meta: "Հայերեն OCR-ի համեմատություն և խորհուրդներ",
    metaDesc: "Հայերեն OCR-ի տարբերակներ՝ սարքում աշխատող բրաուզերային OCR, բաց Tesseract շարժիչ և այլ ծառայություններ, լավ արդյունքի խորհուրդներով։",
    answer: "Հայերեն OCR-ը նկարները և հայերեն տեքստի սկանները վերածում է խմբագրելի տեքստի. SmartFileTools-ն առաջարկում է անվճար հայերեն OCR՝ AI ռեժիմով և սարքում աշխատող ռեժիմով, որն օգտագործում է բաց կոդով Tesseract շարժիչը (բետա)։",
    lead: "Որակը կախված է սկանից։ Ստորև՝ ինչ կարող ենք ասել մեր գործիքի մասին և ինչպես ստուգել մյուսները։",
    tableH: "Տարբերակներ",
    head: ["Տարբերակ", "Ինչպես է աշխատում", "Հայերենի աջակցություն", "Ուր է գնում նկարը"],
    rows: [
      ["SmartFileTools հայերեն OCR", "AI կամ բաց Tesseract շարժիչ ձեր բրաուզերում", "Այո", "AI ռեժիմում ուղարկվում է AI-ին, հակառակ դեպքում մնում է ձեր սարքում"],
      ["Tesseract (բաց կոդ, ձեր համակարգչում)", "Հրամանի տողի շարժիչ՝ հայերենի մոդելով", "Շարժիչն ունի հայերենի մոդել, որն օգտագործում է SmartFileTools-ը", "Մնում է ձեր համակարգչում"],
      ["Առցանց OCR ծառայություններ", "Նկարը վերբեռնվում է սերվեր", "Ստուգեք ծառայության լեզուների ցանկը", "Վերբեռնվում է. կարդացեք գաղտնիության քաղաքականությունը"],
      ["PDF խմբագրիչներ OCR-ով", "Համակարգչային կամ առցանց PDF ծրագիր", "Ստուգեք արտադրանքի OCR լեզուների ցանկը", "Կախված է արտադրանքից"],
    ],
    tipsH: "Խորհուրդներ հայերեն OCR-ի համար",
    tips: ["Օգտագործեք հստակ տպագիր տեքստ. ձեռագիրը և դեկորատիվ տառատեսակները դժվար են ցանկացած OCR-ի համար։", "Սկանավորեք կամ լուսանկարեք բարձր որակով, ուղիղ և հավասար լուսավորությամբ՝ մուգ տեքստ բաց ֆոնի վրա։", "Կտրեք տեքստի շուրջը և հեռացրեք ստվերներն ու ծալքերը։", "Կարդացեք արդյունքը. «և» ligature-ը բաց մոդելը հաճախ սխալ է կարդում, իսկ թվերը կարող են շփոթվել տառերի հետ։", "Երկար փաստաթղթերի դեպքում նախ ստուգեք մեկ էջ, հետո՝ մնացածը։"],
    whyH: "Ինչպես ընտրել",
    why: ["Եթե գաղտնիությունը կարևոր է, ընտրեք սարքում աշխատող ռեժիմը։", "Եթե պայմանագրի կամ պաշտոնական ձևի համար երաշխավորված որակ է պետք, համեմատեք ծառայությունները ձեր սեփական սկանի վրա։", "Կարևոր տեքստը միշտ սրբագրեք։"],
    faqs: [
      { q: "Կա՞ անվճար հայերեն OCR։", a: "Այո։ SmartFileTools հայերեն OCR-ն անվճար է, գրանցում չի պահանջում և աշխատում է բրաուզերում։ Այն բետա է, ուստի ստուգեք արդյունքը։" },
      { q: "Նկարս վերբեռնվո՞ւմ է։", a: "Միայն AI ռեժիմում, որտեղ այն ուղարկվում է AI մատակարարին՝ կարդալու համար, մենք այն չենք պահում։ «Այս սարքում» ռեժիմում բեռնվում են միայն լեզվային տվյալները։" },
      { q: "Ինչո՞ւ է «և» տառը երբեմն սխալ։", a: "Բաց Tesseract մոդելը հաճախ սխալ է կարդում այս ligature-ը։ Սրբագրելիս ստուգեք։" },
      { q: "Կարո՞ղ եմ օգտագործել Chrome-ում՝ առանց կայք բացելու։", a: "Այո՝ SmartFileTools Chrome ընդլայնումը կարդում է հայերեն տեքստը նկարներից և սքրինշոթներից ձեր սարքում։" },
    ],
    ctaText: "Ընտրեք նկարը և ռեժիմը՝ AI՝ ճշգրտության համար, կամ սարքը՝ ոչինչ չվերբեռնելու համար։",
    ctaExt: "Chrome ընդլայնում",
    extPath: "/chrome-extension",
  },
};

const ru: Strings = {
  checkOn: "Актуальные данные: {site}",
  feature: "Возможность",
  us: "SmartFileTools",
  features: { price: "Цена и регистрация", processing: "Где обрабатываются файлы", armenianOcr: "Распознавание армянского текста (OCR)", fileLimits: "Ограничения на файлы", api: "API для разработчиков", extension: "Расширение для браузера", languages: "Языки интерфейса" },
  ours: {
    price: "Бесплатно. Без регистрации и водяных знаков.",
    processing: "В вашем браузере: PDF-инструменты, конвертер, конструктор резюме не загружают файлы, а у OCR есть режим на устройстве. Инструменты ИИ и ИИ-распознавание отправляют переданное вами поставщику ИИ.",
    armenianOcr: "Да, с ИИ или на вашем устройстве (бета).",
    fileLimits: `В браузерных инструментах до ${ANON.maxFileMb} МБ на файл; OCR читает до ${ANON.ocrPagesPerJob} страниц за задание.`,
    api: `Бесплатный ключ API: ${API_LIMITS.perMinute} запросов в минуту, ${API_LIMITS.perDay} в день, до ${API_LIMITS.maxRequestBytes / 1024 / 1024} МБ на запрос.`,
    extension: "Расширение для Chrome: OCR изображений, OCR скриншотов, помощь ИИ с текстом, страница в PDF.",
    languages: "Английский, армянский, русский.",
  },
  chooseH: "Когда SmartFileTools подходит",
  choose: ["Нужен бесплатный инструмент без регистрации и водяных знаков.", "Не хочется загружать документы: файлы остаются на вашем устройстве.", "Нужно распознавание армянского текста или интерфейс на армянском или русском.", "Нужен API для разработчиков или MCP-сервер с бесплатным ключом."],
  limitsH: "Где у SmartFileTools сегодня есть ограничения",
  limits: [
    `В браузерных инструментах размер файла — до ${ANON.maxFileMb} МБ.`,
    "Оптимизация PDF работает без потерь: PDF из одних фото могут не уменьшиться, уменьшения качества изображений пока нет.",
    "PDF под паролем пока нельзя объединять: сначала снимите пароль.",
    "Шрифт водяного знака в PDF поддерживает только латиницу.",
    "Распознавание армянского в бета-версии, результат нужно проверять.",
    `У функций ИИ небольшие бесплатные дневные лимиты (${ANON.aiRequestsPerDay} запроса без аккаунта).`,
  ],
  limitsTail: "Если что-то из этого важно для вашей задачи, перед выбором проверьте, что предлагают другие сервисы.",
  howH: "Как сравнивать любой PDF-инструмент",
  howIntro: "Для любого сервиса задайте одни и те же вопросы:",
  how: ["Действительно ли он бесплатный и что меняется после бесплатного лимита?", "Куда попадает мой файл: обрабатывается на моём устройстве или загружается?", "Нужен ли аккаунт и есть ли водяные знаки?", "Каковы ограничения на размер файла и на дневное использование?", "Работает ли он с моим языком и типом документа (например, армянские сканы)?"],
  noteCompetitors: "Сведения о других сервисах могут меняться. Мы называем их только для сравнения; актуальные данные смотрите на их сайтах.",
  faqTitle: "Вопросы",
  ctaTitle: "Попробуйте сами",
  ctaText: "Каждый инструмент открывается сразу, без регистрации.",
  ctaPdf: "Открыть PDF-инструменты",
  ctaAll: "Все инструменты",
  vs: {
    title: "SmartFileTools и {c}",
    meta: "SmartFileTools и {c}: сравнение",
    metaDesc: "Честное сравнение SmartFileTools и {c}: цена, приватность, лимиты, армянский OCR. Бесплатно, без регистрации, в браузере.",
    answer: "SmartFileTools и {c} — онлайн-инструменты для работы с PDF; SmartFileTools бесплатен, не требует регистрации, обрабатывает большинство файлов в браузере и умеет читать армянский текст.",
    lead: "На этой странице только то, что мы можем подтвердить о SmartFileTools. Актуальные тарифы, лимиты и функции {c} смотрите на {site}.",
    tableH: "Коротко",
    faqs: [
      { q: "SmartFileTools бесплатен по сравнению с {c}?", a: "SmartFileTools бесплатен, без регистрации и водяных знаков. Актуальные цены и бесплатные лимиты {c} смотрите на {site}." },
      { q: "SmartFileTools загружает мои файлы?", a: "PDF-инструменты, конвертер, конструктор резюме работают в браузере и не загружают файлы. У OCR есть режим ИИ, который отправляет изображение поставщику ИИ, и режим на устройстве, который ничего не отправляет. Инструменты ИИ отправляют переданное вами." },
      { q: "SmartFileTools умеет читать армянский текст?", a: "Да. Армянский OCR читает с ИИ для максимальной точности или работает на вашем устройстве на открытом движке (бета). Проверьте результат, особенно букву «և»." },
      { q: "Что выбрать: SmartFileTools или {c}?", a: "Попробуйте SmartFileTools для обычных задач: объединение, разделение, конвертация, OCR. Если нужна функция, которой у нас нет, посмотрите ограничения выше и проверьте {site}." },
    ],
  },
  alt: {
    title: "Бесплатная альтернатива {c}",
    meta: "Бесплатная альтернатива {c}: SmartFileTools",
    metaDesc: "Ищете бесплатную альтернативу {c}? SmartFileTools объединяет, делит, конвертирует и читает PDF в браузере без регистрации, с армянским OCR.",
    answer: "SmartFileTools — бесплатная альтернатива {c} для обычных задач с PDF: объединение, разделение, поворот, перестановка и извлечение страниц, водяной знак, изображения в PDF, PDF в текст и конвертация файлов прямо в браузере и без регистрации.",
    lead: "Он создан для повседневных задач и для тех, кто говорит по-армянски, по-русски и по-английски.",
    doH: "Что можно делать",
    do: ["Объединять, делить, поворачивать, переставлять и извлекать страницы PDF.", "Превращать изображения в PDF, а PDF — в изображения или текст.", "Конвертировать PDF, Word, Excel, PowerPoint, изображения, HTML и другое.", "Читать текст с фото и сканов, включая армянский.", "Создавать резюме, переводить файлы и пользоваться помощниками на базе ИИ."],
    diffH: "Чем отличается",
    diff: ["Файлы браузерных инструментов остаются на вашем устройстве.", "Бесплатно, без регистрации и водяных знаков.", "Интерфейс на английском, армянском и русском.", "Бесплатный API для разработчиков и расширение для Chrome."],
    switchH: "Как перейти",
    switchSteps: ["Откройте нужный инструмент, например «Объединить PDF».", "Перетащите файл: он открывается на вашем устройстве.", "Скачайте результат. Аккаунт не нужен."],
    faqs: [
      { q: "SmartFileTools правда бесплатная альтернатива {c}?", a: "Для обычных задач, перечисленных на странице, да: SmartFileTools бесплатен, без регистрации и водяных знаков. О функциях, которых у нас нет, смотрите ограничения на странице сравнения." },
      { q: "Нужен ли аккаунт?", a: "Нет. Инструменты работают без аккаунта." },
      { q: "Мои файлы загружаются?", a: "Для браузерных инструментов — нет. Они работают на вашем устройстве." },
      { q: "Где посмотреть данные {c}?", a: "На {site}." },
    ],
  },
  hub: {
    title: "Сравнения SmartFileTools",
    meta: "Сравнение SmartFileTools с другими PDF-инструментами",
    metaDesc: "Честные сравнения SmartFileTools с другими онлайн-инструментами для PDF, бесплатные альтернативы и обзор вариантов армянского OCR.",
    answer: "Эти страницы сравнивают SmartFileTools — бесплатный набор браузерных инструментов для PDF, OCR и файлов — с другими онлайн-сервисами для PDF и объясняют, когда какой выбор уместен.",
    lead: "Мы называем только те факты о SmartFileTools, которые можем подтвердить, а о других сервисах отправляем вас на их собственные сайты.",
    cardsH: "Страницы",
    vsLabel: "SmartFileTools и {c}",
    altLabel: "Бесплатная альтернатива {c}",
    ocrLabel: "Сравнение армянского OCR",
    ocrDesc: "Варианты чтения армянского текста с изображений и сканов.",
    howH: "Как мы пишем эти страницы",
    how: ["Факты о SmartFileTools проверяются по тому, как продукт работает на самом деле.", "Мы не копируем тексты и логотипы других сервисов и честно говорим о своих ограничениях.", "О других сервисах мы даём ссылку на их сайты, а не гадаем."],
  },
  ocr: {
    title: "Сравнение армянского OCR",
    meta: "Армянский OCR: как прочитать армянский текст с изображения",
    metaDesc: "Варианты армянского (Հայերեն) OCR: браузерный OCR на устройстве, открытый движок Tesseract и другие сервисы, плюс советы для лучшего результата.",
    answer: "Армянский OCR превращает изображения и сканы армянского текста в редактируемый текст; SmartFileTools предлагает бесплатный армянский OCR с режимом ИИ и режимом на устройстве на открытом движке Tesseract (бета).",
    lead: "Качество зависит от скана. Ниже — что мы можем сказать о нашем инструменте и как проверить остальные.",
    tableH: "Варианты",
    head: ["Вариант", "Как работает", "Поддержка армянского", "Куда уходит изображение"],
    rows: [
      ["SmartFileTools, армянский OCR", "ИИ или открытый движок Tesseract в браузере", "Да", "В режиме ИИ отправляется ИИ, иначе остаётся на устройстве"],
      ["Tesseract (открытый код, на вашем компьютере)", "Консольный движок с армянской языковой моделью", "У движка есть армянская модель, её и использует SmartFileTools", "Остаётся на вашем компьютере"],
      ["Онлайн-сервисы OCR", "Изображение загружается на сервер", "Проверьте список языков сервиса", "Загружается; прочитайте политику приватности"],
      ["PDF-редакторы с OCR", "Настольная или онлайн-программа для PDF", "Проверьте список языков OCR в продукте", "Зависит от продукта"],
    ],
    tipsH: "Советы для лучшего армянского OCR",
    tips: ["Берите чёткий печатный текст: рукописный и декоративные шрифты сложны для любого OCR.", "Сканируйте или фотографируйте в высоком разрешении, ровно и при равномерном свете, тёмный текст на светлом фоне.", "Обрежьте изображение по тексту и уберите тени и сгибы.", "Проверяйте результат: лигатуру «և» открытая модель часто читает неверно, а цифры можно перепутать с буквами.", "Для длинных документов сначала проверьте одну страницу, затем запускайте остальное."],
    whyH: "Как выбрать",
    why: ["Если важна приватность, выбирайте режим на устройстве.", "Если для договора или официальной формы нужно гарантированное качество, сравните сервисы на собственном скане.", "Важный текст всегда вычитывайте."],
    faqs: [
      { q: "Есть ли бесплатный армянский OCR?", a: "Да. Армянский OCR SmartFileTools бесплатен, не требует регистрации и работает с ИИ или прямо в браузере. Проверяйте результат." },
      { q: "Моё изображение загружается?", a: "Нет. Распознавание идёт на вашем устройстве. Загружаются только языковые данные, а не ваше изображение." },
      { q: "Почему буква «և» иногда неверна?", a: "Открытая модель Tesseract часто неверно читает эту лигатуру. Проверьте её при вычитке." },
      { q: "Можно ли пользоваться в Chrome, не открывая сайт?", a: "Да: расширение SmartFileTools для Chrome читает армянский текст с изображений и скриншотов на вашем устройстве." },
    ],
    ctaText: "Выберите изображение и режим: ИИ для точности или устройство, чтобы ничего не загружать.",
    ctaExt: "Расширение для Chrome",
    extPath: "/chrome-extension",
  },
};

export const COMPARE_STRINGS: Record<Locale, Strings> = { en, hy, ru };

export const fill = (s: string, v: Record<string, string>) => s.replace(/\{(\w+)\}/g, (m, k: string) => v[k] ?? m);

const FEATURES: FeatureId[] = ["price", "processing", "armenianOcr", "fileLimits", "api", "extension", "languages"];

/** The comparison table: our column is verified; a competitor cell is shown only once its fact is filled in above. */
export function comparisonTable(locale: Locale, c: Competitor): ContentSection {
  const S = COMPARE_STRINGS[locale];
  const v = { c: c.name, site: c.site };
  return {
    h: fill(S.vs.tableH, v),
    table: {
      head: [S.feature, S.us, c.name],
      rows: FEATURES.map((f) => [S.features[f], S.ours[f], COMPETITOR_FACTS[c.id]?.[f]?.[locale] ?? fill(S.checkOn, v)]),
    },
    note: S.noteCompetitors,
  };
}
