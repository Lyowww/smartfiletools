/**
 * CV data model, localisation and helpers. Framework-free.
 */
export type CvLocale = "en" | "hy" | "ru";
export type CvFont = "sans" | "serif" | "mono";

export const CV_TEMPLATE_IDS = ["classic", "modern", "compact", "minimal", "elegant", "executive", "aurora", "sidebar", "midnight", "paper", "timeline", "split", "nordic", "bold", "mono", "ribbon", "prime", "pastel", "metro", "studio", "journal", "slate", "coral", "ocean", "graphite", "mint", "corporate", "spotlight", "roadmap", "sunrise", "scholar", "starter", "blocks"] as const;
export type CvTemplate = (typeof CV_TEMPLATE_IDS)[number];
export const CV_ACCENTS = ["#4f46e5", "#0ea5e9", "#14b8a6", "#16a34a", "#f59e0b", "#ef4444", "#ec4899", "#7c3aed", "#334155", "#0f766e", "#be123c", "#1e3a8a"] as const;

export interface CvExperience {
  id: string;
  role: string;
  company: string;
  location: string;
  start: string;
  end: string;
  bullets: string;
}

export interface CvEducation {
  id: string;
  degree: string;
  school: string;
  start: string;
  end: string;
  details: string;
}

/** Anything else a CV has: projects, certificates, volunteering… One point per line. */
export interface CvSection {
  id: string;
  title: string;
  items: string;
}

export interface CvData {
  version: 1;
  locale: CvLocale;
  template: CvTemplate;
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  links: string;
  summary: string;
  experience: CvExperience[];
  education: CvEducation[];
  skills: string;
  languages: string;
  sections: CvSection[];
  /** Accent colour (hex from CV_ACCENTS). */
  accent: string;
  font: CvFont;
  /** Optional profile photo as a small JPEG data URL (stays on this device). */
  photo: string;
  /** Small "Made with SmartFileTools" line at the bottom of the CV. On by default; the owner can turn it off. */
  credit: boolean;
}

export const CV_LABELS: Record<CvLocale, Record<"summary" | "experience" | "education" | "skills" | "languages" | "present", string>> = {
  en: { summary: "Profile", experience: "Experience", education: "Education", skills: "Skills", languages: "Languages", present: "Present" },
  hy: { summary: "Ամփոփում", experience: "Աշխատանքային փորձ", education: "Կրթություն", skills: "Հմտություններ", languages: "Լեզուներ", present: "Մինչ այժմ" },
  ru: { summary: "О себе", experience: "Опыт работы", education: "Образование", skills: "Навыки", languages: "Языки", present: "по настоящее время" },
};

let counter = 0;
export const newId = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}`;

export function emptyCv(locale: CvLocale = "en"): CvData {
  return {
    version: 1,
    locale,
    template: "classic",
    name: "",
    title: "",
    email: "",
    phone: "",
    location: "",
    links: "",
    summary: "",
    experience: [{ id: newId("exp"), role: "", company: "", location: "", start: "", end: "", bullets: "" }],
    education: [{ id: newId("edu"), degree: "", school: "", start: "", end: "", details: "" }],
    skills: "",
    languages: "",
    sections: [],
    accent: CV_ACCENTS[0],
    font: "sans",
    photo: "",
    credit: true,
  };
}

/** Bullets are stored one per line; leading "-", "•", "*" are stripped. */
export function bulletLines(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*[-•*–]\s*/, "").trim())
    .filter(Boolean);
}

export function listItems(text: string): string[] {
  return text
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

/** "English (C1)", "English - C1" and "English: C1" all mean the same thing. */
export function parseLanguage(text: string): { name: string; level: string } {
  const m = text.match(/^(.*?)\s*\(([^()]*)\)\s*$/) ?? text.match(/^(.*?)(?:\s+[-–—]\s+|\s*:\s*)(.+)$/);
  return m ? { name: m[1]!, level: m[2]!.trim() } : { name: text, level: "" };
}

export const formatLanguage = (name: string, level: string) => (level ? `${name} (${level})` : name);

/** Degree choices written onto the CV, in its own language. */
export const DEGREES: Record<CvLocale, string[]> = {
  en: ["High school diploma", "Vocational diploma", "Associate degree", "Bachelor's degree", "Specialist degree", "Master's degree", "MBA", "PhD", "Doctor of Medicine", "Juris Doctor", "Professional certificate", "Course", "Exchange programme"],
  ru: ["Среднее образование", "Среднее профессиональное образование", "Неполное высшее образование", "Бакалавр", "Специалист", "Магистр", "MBA", "Кандидат наук (PhD)", "Доктор медицины", "Доктор права", "Профессиональный сертификат", "Курс", "Программа обмена"],
  hy: ["Միջնակարգ կրթություն", "Միջին մասնագիտական կրթություն", "Թերի բարձրագույն կրթություն", "Բակալավր", "Դիպլոմավորված մասնագետ", "Մագիստրոս", "MBA", "Գիտությունների թեկնածու (PhD)", "Բժշկության դոկտոր", "Իրավունքի դոկտոր", "Մասնագիտական վկայական", "Դասընթաց", "Փոխանակման ծրագիր"],
};

/** Splits "Bachelor's degree, Design" into a listed degree and the field of study; null for the user's own wording. */
export function splitDegree(text: string, locale: CvLocale): { degree: string; field: string } | null {
  const degree = DEGREES[locale].find((d) => text === d || text.startsWith(`${d}, `));
  return degree ? { degree, field: text.slice(degree.length + 2) } : null;
}

export const filledSections = (cv: CvData) => cv.sections.filter((s) => s.title.trim() && bulletLines(s.items).length > 0);

export function dateRange(start: string, end: string, locale: CvLocale): string {
  const s = start.trim();
  const e = end.trim() || (s ? CV_LABELS[locale].present : "");
  return s && e ? `${s} – ${e}` : s || e;
}

export interface CvIssue {
  field: string;
  message: string;
}

/** ATS-oriented checks shown as hints (never blocking). */
export function reviewCv(cv: CvData): CvIssue[] {
  const issues: CvIssue[] = [];
  if (!cv.name.trim()) issues.push({ field: "name", message: "Add your full name." });
  if (!cv.email.trim() && !cv.phone.trim()) issues.push({ field: "email", message: "Add at least one way to contact you." });
  if (cv.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv.email.trim())) issues.push({ field: "email", message: "Email looks invalid." });
  if (cv.summary.trim().length > 0 && cv.summary.trim().length < 60) issues.push({ field: "summary", message: "A 2–3 sentence profile works best." });
  const filledExp = cv.experience.filter((e) => e.role.trim() || e.company.trim());
  if (filledExp.length === 0) issues.push({ field: "experience", message: "Add at least one role (internships and projects count)." });
  for (const e of filledExp) {
    if (bulletLines(e.bullets).length === 0) issues.push({ field: `experience.${e.id}`, message: `Add achievements for “${e.role || e.company}”.` });
  }
  if (listItems(cv.skills).length < 3) issues.push({ field: "skills", message: "List at least 3 relevant skills." });
  return issues;
}

/** Plain-text rendering (used for copy, .txt export and AI improvement). */
export function cvToPlainText(cv: CvData): string {
  const L = CV_LABELS[cv.locale];
  const lines: string[] = [];
  lines.push(cv.name, cv.title, [cv.email, cv.phone, cv.location].filter(Boolean).join(" | "), cv.links);
  if (cv.summary.trim()) lines.push("", L.summary.toUpperCase(), cv.summary.trim());
  const exp = cv.experience.filter((e) => e.role.trim() || e.company.trim());
  if (exp.length) {
    lines.push("", L.experience.toUpperCase());
    for (const e of exp) {
      lines.push(`${[e.role, e.company].filter(Boolean).join(" | ")}${e.location ? `, ${e.location}` : ""}`, dateRange(e.start, e.end, cv.locale));
      bulletLines(e.bullets).forEach((b) => lines.push(`• ${b}`));
    }
  }
  const edu = cv.education.filter((e) => e.degree.trim() || e.school.trim());
  if (edu.length) {
    lines.push("", L.education.toUpperCase());
    for (const e of edu) {
      lines.push([e.degree, e.school].filter(Boolean).join(" | "), dateRange(e.start, e.end, cv.locale));
      if (e.details.trim()) lines.push(e.details.trim());
    }
  }
  if (listItems(cv.skills).length) lines.push("", L.skills.toUpperCase(), listItems(cv.skills).join(", "));
  if (listItems(cv.languages).length) lines.push("", L.languages.toUpperCase(), listItems(cv.languages).join(", "));
  for (const s of filledSections(cv)) lines.push("", s.title.trim().toUpperCase(), ...bulletLines(s.items).map((b) => `• ${b}`));
  return lines
    .filter((l, i, arr) => !(l === "" && arr[i - 1] === ""))
    .join("\n")
    .replace(/^\n+/, "")
    .trim();
}

/** Validate untrusted JSON (e.g. an imported file or localStorage) into CvData. */
export function parseCvJson(raw: string): CvData | null {
  try {
    const v = JSON.parse(raw) as Partial<CvData>;
    if (!v || v.version !== 1 || typeof v.name !== "string" || !Array.isArray(v.experience) || !Array.isArray(v.education)) return null;
    const base = emptyCv(v.locale === "hy" || v.locale === "ru" ? v.locale : "en");
    const str = (x: unknown, max = 4000) => (typeof x === "string" ? x.slice(0, max) : "");
    return {
      ...base,
      template: CV_TEMPLATE_IDS.includes(v.template as CvTemplate) ? (v.template as CvTemplate) : "classic",
      accent: typeof v.accent === "string" && /^#[0-9a-fA-F]{6}$/.test(v.accent) ? v.accent : CV_ACCENTS[0],
      font: v.font === "serif" || v.font === "mono" ? v.font : "sans",
      credit: v.credit !== false,
      photo: typeof v.photo === "string" && v.photo.startsWith("data:image/jpeg;base64,") && v.photo.length < 200_000 ? v.photo : "",
      name: str(v.name, 200),
      title: str(v.title, 200),
      email: str(v.email, 200),
      phone: str(v.phone, 100),
      location: str(v.location, 200),
      links: str(v.links, 500),
      summary: str(v.summary),
      skills: str(v.skills),
      languages: str(v.languages, 1000),
      sections: (Array.isArray(v.sections) ? v.sections : []).slice(0, 12).map((x) => ({ id: str(x?.id, 60) || newId("sec"), title: str(x?.title, 100), items: str(x?.items) })),
      experience: v.experience.slice(0, 30).map((e) => ({
        id: str(e?.id, 60) || newId("exp"),
        role: str(e?.role, 200),
        company: str(e?.company, 200),
        location: str(e?.location, 200),
        start: str(e?.start, 40),
        end: str(e?.end, 40),
        bullets: str(e?.bullets),
      })),
      education: v.education.slice(0, 20).map((e) => ({
        id: str(e?.id, 60) || newId("edu"),
        degree: str(e?.degree, 200),
        school: str(e?.school, 200),
        start: str(e?.start, 40),
        end: str(e?.end, 40),
        details: str(e?.details, 2000),
      })),
    };
  } catch {
    return null;
  }
}

/** Realistic sample content used for template thumbnails and previews. */
export function sampleCv(locale: CvLocale, template: CvTemplate, accent: string, font: CvFont): CvData {
  const base = emptyCv(locale);
  const text = {
    en: { name: "Alex Morgan", title: "Product Designer", loc: "London, UK", sum: "Designer with 6 years of experience creating clear, human-centred products. I turn complex problems into simple, beautiful interfaces.", role: "Senior Product Designer", co: "Northwind", b: "Led the redesign of the onboarding flow, lifting activation by 24%\nBuilt and maintained a design system used by 12 teams", role2: "Product Designer", co2: "Brightly", b2: "Shipped 20+ features across web and mobile", deg: "BA Design", sch: "University of the Arts", skills: "Figma, UX research, Prototyping, Design systems, HTML/CSS", langs: "English (native), Spanish (B2)" },
    hy: { name: "Աննա Պետրոսյան", title: "Արտադրանքի դիզայներ", loc: "Երևան, Հայաստան", sum: "Դիզայներ՝ 6 տարվա փորձով։ Ստեղծում եմ հստակ և մարդակենտրոն արտադրանք՝ բարդ խնդիրները դարձնելով պարզ և գեղեցիկ ինտերֆեյսներ։", role: "Ավագ դիզայներ", co: "Նորթվինդ", b: "Գլխավորել եմ ինտեգրման հոսքի վերադիզայնը՝ ակտիվացումը բարձրացնելով 24%-ով\nԿառուցել եմ դիզայն համակարգ, որն օգտագործում են 12 թիմ", role2: "Դիզայներ", co2: "Բրայթլի", b2: "Թողարկել եմ 20+ գործառույթ վեբի և բջջայինի համար", deg: "Դիզայնի բակալավր", sch: "Երևանի պետական համալսարան", skills: "Figma, UX հետազոտություն, Նախատիպավորում, Դիզայն համակարգեր", langs: "Հայերեն (մայրենի), Անգլերեն (B2)" },
    ru: { name: "Анна Петрова", title: "Продуктовый дизайнер", loc: "Москва, Россия", sum: "Дизайнер с 6-летним опытом создания понятных, человечных продуктов. Превращаю сложные задачи в простые и красивые интерфейсы.", role: "Старший продуктовый дизайнер", co: "Нордвинд", b: "Возглавила редизайн онбординга, увеличив активацию на 24%\nСоздала дизайн-систему, которой пользуются 12 команд", role2: "Продуктовый дизайнер", co2: "Брайтли", b2: "Выпустила более 20 функций для веба и мобильных приложений", deg: "Бакалавр дизайна", sch: "Московский университет", skills: "Figma, UX-исследования, Прототипирование, Дизайн-системы", langs: "Русский (родной), Английский (B2)" },
  }[locale];
  return {
    ...base,
    credit: false,
    template,
    accent,
    font,
    name: text.name,
    title: text.title,
    email: "name@email.com",
    phone: "+1 555 0123",
    location: text.loc,
    links: "linkedin.com/in/name, portfolio.com",
    summary: text.sum,
    experience: [
      { id: "s1", role: text.role, company: text.co, location: "", start: "2022", end: "", bullets: text.b },
      { id: "s2", role: text.role2, company: text.co2, location: "", start: "2019", end: "2022", bullets: text.b2 },
    ],
    education: [{ id: "e1", degree: text.deg, school: text.sch, start: "2015", end: "2019", details: "" }],
    skills: text.skills,
    languages: text.langs,
  };
}
