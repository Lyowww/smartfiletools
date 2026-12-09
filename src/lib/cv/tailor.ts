/**
 * Fitting a CV to a job advert. The AI proposes small, separate changes; everything it says is checked here
 * against the real CV before the user sees it, and each change can be applied and undone on its own.
 */
import { bulletLines, cvToPlainText, listItems, type CvData, type CvTemplate } from "./model";
import { getTemplate } from "./templates";

export type TailorKind = "summary" | "title" | "bullet" | "skills" | "layout" | "photo";

export interface TailorSuggestion {
  id: string;
  kind: TailorKind;
  /** Position of the job in the CV's experience list (bullets only). */
  exp?: number;
  /** Position of the achievement inside that job (bullets only). */
  line?: number;
  /** The current text, read from the CV and never from the AI. */
  before: string;
  /** The proposed text. For skills, the new skills joined by commas. */
  after: string;
  /** New skills (skills only). */
  items?: string[];
  why: string;
}

const MAX_SUGGESTIONS = 8;

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => Boolean(v) && typeof v === "object" && !Array.isArray(v);
const text = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim().slice(0, max) : "");

/** The CV as sent for tailoring: only what can change, no contact details. */
export function cvForTailor(cv: CvData): string {
  return JSON.stringify({
    title: cv.title,
    summary: cv.summary,
    skills: listItems(cv.skills),
    experience: cv.experience.map((e, i) => ({ i, role: e.role, company: e.company, bullets: bulletLines(e.bullets) })).filter((e) => e.role || e.company || e.bullets.length),
  });
}

/** Reads `{"suggestions":[…]}` from a model answer; null when it isn't usable. */
export function parseTailorAnswer(answer: string): Obj[] | null {
  try {
    const data = JSON.parse(answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1)) as unknown;
    const list = isObj(data) ? data.suggestions : null;
    return Array.isArray(list) ? list.filter(isObj) : null;
  } catch {
    return null;
  }
}

/** Every number the new text states must already be in the CV: the AI may not make up figures. */
function numbersKnown(after: string, cvText: string): boolean {
  const known = new Set(cvText.match(/\d+(?:[.,]\d+)?/g) ?? []);
  return (after.match(/\d+(?:[.,]\d+)?/g) ?? []).every((n) => known.has(n));
}

export function buildSuggestions(cv: CvData, raw: Obj[]): TailorSuggestion[] {
  const cvText = cvToPlainText(cv);
  const out: TailorSuggestion[] = [];
  const used = new Set<string>();
  for (const r of raw) {
    if (out.length >= MAX_SUGGESTIONS) break;
    const why = text(r.why, 160);
    const after = text(r.after, 700);
    const kind = r.kind;
    if (kind === "summary" || kind === "title") {
      const before = kind === "summary" ? cv.summary.trim() : cv.title.trim();
      if (!after || after === before || used.has(kind) || !numbersKnown(after, cvText)) continue;
      if (kind === "title" && after.length > 80) continue;
      used.add(kind);
      out.push({ id: kind, kind, before, after, why });
    } else if (kind === "bullet") {
      const exp = Number(r.exp);
      const line = Number(r.line);
      const before = Number.isInteger(exp) && Number.isInteger(line) ? bulletLines(cv.experience[exp]?.bullets ?? "")[line] : undefined;
      const key = `bullet-${exp}-${line}`;
      if (before === undefined || !after || after === before || used.has(key) || after.length > 400 || !numbersKnown(after, cvText)) continue;
      used.add(key);
      out.push({ id: key, kind, exp, line, before, after, why });
    } else if (kind === "skills") {
      const have = new Set(listItems(cv.skills).map((s) => s.toLowerCase()));
      const items = [...new Set((Array.isArray(r.items) ? r.items : []).map((s) => text(s, 50)).filter((s) => s && !s.includes(",") && !have.has(s.toLowerCase())))].slice(0, 8);
      if (!items.length || used.has("skills")) continue;
      used.add("skills");
      out.push({ id: "skills", kind, before: "", after: items.join(", "), items, why });
    }
  }
  return out;
}

/** Fixes that need no AI: an ATS-safe design, and no photo. */
export function atsLayoutFixes(cv: CvData): TailorSuggestion[] {
  const out: TailorSuggestion[] = [];
  if (!getTemplate(cv.template)?.atsSafe) out.push({ id: "layout", kind: "layout", before: cv.template, after: "classic", why: "" });
  if (cv.photo) out.push({ id: "photo", kind: "photo", before: cv.photo, after: "", why: "" });
  return out;
}

const replaceLine = (bullets: string, from: string, to: string, at?: number): string | null => {
  const lines = bulletLines(bullets);
  const i = at !== undefined && lines[at] === from ? at : lines.indexOf(from);
  if (i < 0) return null;
  lines[i] = to;
  return lines.join("\n");
};

/** The CV with one suggestion applied; unchanged when the text it points at is no longer there. */
export function applySuggestion(cv: CvData, s: TailorSuggestion): CvData {
  if (s.kind === "summary") return { ...cv, summary: s.after };
  if (s.kind === "title") return { ...cv, title: s.after };
  if (s.kind === "layout") return { ...cv, template: s.after as CvTemplate };
  if (s.kind === "photo") return { ...cv, photo: "" };
  if (s.kind === "skills") {
    const have = new Set(listItems(cv.skills).map((x) => x.toLowerCase()));
    const add = (s.items ?? []).filter((x) => !have.has(x.toLowerCase()));
    return add.length ? { ...cv, skills: [...listItems(cv.skills), ...add].join(", ") } : cv;
  }
  const job = s.exp === undefined ? undefined : cv.experience[s.exp];
  const bullets = job ? replaceLine(job.bullets, s.before, s.after, s.line) : null;
  return job && bullets !== null ? { ...cv, experience: cv.experience.map((e) => (e === job ? { ...e, bullets } : e)) } : cv;
}

/** Undoes one applied suggestion without touching anything else the user did since. */
export function revertSuggestion(cv: CvData, s: TailorSuggestion): CvData {
  if (s.kind === "summary") return { ...cv, summary: s.before };
  if (s.kind === "title") return { ...cv, title: s.before };
  if (s.kind === "layout") return { ...cv, template: s.before as CvTemplate };
  if (s.kind === "photo") return { ...cv, photo: s.before };
  if (s.kind === "skills") {
    const drop = new Set((s.items ?? []).map((x) => x.toLowerCase()));
    return { ...cv, skills: listItems(cv.skills).filter((x) => !drop.has(x.toLowerCase())).join(", ") };
  }
  const job = s.exp === undefined ? undefined : cv.experience[s.exp];
  const bullets = job ? replaceLine(job.bullets, s.after, s.before, s.line) : null;
  return job && bullets !== null ? { ...cv, experience: cv.experience.map((e) => (e === job ? { ...e, bullets } : e)) } : cv;
}

/** Whether a suggestion's change is currently in the CV. */
export function isApplied(cv: CvData, s: TailorSuggestion): boolean {
  if (s.kind === "summary") return cv.summary.trim() === s.after;
  if (s.kind === "title") return cv.title.trim() === s.after;
  if (s.kind === "layout") return cv.template === s.after;
  if (s.kind === "photo") return !cv.photo;
  if (s.kind === "skills") {
    const have = new Set(listItems(cv.skills).map((x) => x.toLowerCase()));
    return (s.items ?? []).every((x) => have.has(x.toLowerCase()));
  }
  const job = s.exp === undefined ? undefined : cv.experience[s.exp];
  return Boolean(job && bulletLines(job.bullets).includes(s.after));
}
