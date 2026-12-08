/**
 * What the AI may change in a CV. The same JSON shape is used to fill the form from an uploaded CV and
 * to apply "tell the AI what to change" requests. Everything coming back is validated here.
 */
import { CV_ACCENTS, CV_TEMPLATE_IDS, formatLanguage, listItems, newId, parseLanguage, bulletLines, type CvData, type CvTemplate } from "./model";

export const CV_JSON_SHAPE = `{"name":"","title":"","email":"","phone":"","location":"","links":["..."],"summary":"","skills":["..."],"languages":[{"name":"","level":""}],"experience":[{"role":"","company":"","location":"","start":"Mar 2022","end":"","bullets":["..."]}],"education":[{"degree":"","school":"","start":"","end":"","details":["..."]}],"sections":[{"title":"Projects","items":["..."]}]}`;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 4000) => (typeof v === "string" || typeof v === "number" ? String(v).trim().slice(0, max) : "");
const strings = (v: unknown, max = 60): string[] => (Array.isArray(v) ? v : typeof v === "string" ? v.split("\n") : []).map((x) => str(x, 600).replace(/\n+/g, " ")).filter(Boolean).slice(0, max);
const objects = (v: unknown, max: number): Obj[] => (Array.isArray(v) ? v.filter(isObj).slice(0, max) : []);
// "Present" is stored as an empty end date.
const endDate = (v: unknown) => (/^(present|current|now|today|настоящее|по н|мինչ|մինչ)/iu.test(str(v)) ? "" : str(v, 40));

/** The CV as sent to the model: no photo, ids or empty entries. */
export function cvForAi(cv: CvData): string {
  return JSON.stringify({
    name: cv.name,
    title: cv.title,
    email: cv.email,
    phone: cv.phone,
    location: cv.location,
    links: listItems(cv.links),
    summary: cv.summary,
    skills: listItems(cv.skills),
    languages: listItems(cv.languages).map(parseLanguage),
    experience: cv.experience.filter((e) => e.role || e.company || e.bullets).map(({ role, company, location, start, end, bullets }) => ({ role, company, location, start, end, bullets: bulletLines(bullets) })),
    education: cv.education.filter((e) => e.degree || e.school).map(({ degree, school, start, end, details }) => ({ degree, school, start, end, details: bulletLines(details) })),
    sections: cv.sections.map((s) => ({ title: s.title, items: bulletLines(s.items) })),
    design: { template: cv.template, accent: cv.accent, font: cv.font },
  });
}

/** Applies the fields present in `changes`; lists are replaced as a whole. */
export function applyCvChanges(cv: CvData, changes: unknown): { cv: CvData; changed: string[] } {
  if (!isObj(changes)) return { cv, changed: [] };
  const next: CvData = { ...cv };
  const changed: string[] = [];
  const put = <K extends keyof CvData>(key: K, value: CvData[K]) => {
    if (JSON.stringify(value) === JSON.stringify(cv[key])) return;
    next[key] = value;
    changed.push(key);
  };
  for (const key of ["name", "title", "email", "phone", "location", "summary"] as const) if (typeof changes[key] === "string") put(key, str(changes[key]));
  for (const key of ["links", "skills"] as const) if (Array.isArray(changes[key])) put(key, strings(changes[key]).join("\n"));
  if (Array.isArray(changes.languages)) {
    const rows = changes.languages.map((l) => (isObj(l) ? formatLanguage(str(l.name, 60), str(l.level, 40)) : str(l, 100))).filter(Boolean);
    put("languages", rows.slice(0, 20).join("\n"));
  }
  // Ids are kept by position so the form doesn't jump, and unchanged entries stay equal.
  if (Array.isArray(changes.experience))
    put("experience", objects(changes.experience, 30).map((e, i) => ({ id: cv.experience[i]?.id ?? newId("exp"), role: str(e.role, 200), company: str(e.company, 200), location: str(e.location, 200), start: str(e.start, 40), end: endDate(e.end), bullets: strings(e.bullets).join("\n") })));
  if (Array.isArray(changes.education))
    put("education", objects(changes.education, 20).map((e, i) => ({ id: cv.education[i]?.id ?? newId("edu"), degree: str(e.degree, 200), school: str(e.school, 200), start: str(e.start, 40), end: str(e.end, 40), details: strings(e.details).join("\n") })));
  if (Array.isArray(changes.sections))
    put("sections", objects(changes.sections, 12).map((s, i) => ({ id: cv.sections[i]?.id ?? newId("sec"), title: str(s.title, 100), items: strings(s.items).join("\n") })).filter((s) => s.title || s.items));
  const design = isObj(changes.design) ? changes.design : {};
  if (CV_TEMPLATE_IDS.includes(design.template as CvTemplate)) put("template", design.template as CvTemplate);
  if (typeof design.accent === "string" && /^#[0-9a-f]{6}$/i.test(design.accent)) put("accent", design.accent || CV_ACCENTS[0]);
  if (design.font === "sans" || design.font === "serif" || design.font === "mono") put("font", design.font);
  return { cv: next, changed };
}

/** Reads `{"changes":{…},"note":"…"}` from a model answer; null when it isn't usable. */
export function parseCvAnswer(answer: string): { changes: Obj; note: string } | null {
  try {
    const data = JSON.parse(answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1)) as unknown;
    if (!isObj(data)) return null;
    const changes = isObj(data.changes) ? data.changes : "name" in data || "experience" in data ? data : null;
    const note = str(data.note, 500);
    return changes ? { changes, note } : note ? { changes: {}, note } : null;
  } catch {
    return null;
  }
}
