/**
 * Applicant-tracking-system check, done entirely on the device: whether a screening program can read the
 * CV and finds what it looks for, and how well it matches a pasted job advert. Messages are English keys.
 */
import { bulletLines, cvToPlainText, listItems, type CvData } from "./model";

export interface AtsCheck {
  id: string;
  ok: boolean;
  weight: number;
  message: string;
  vars?: Record<string, number>;
}

// Verbs that start strong achievements, as stems, in the three CV languages.
const ACTION = /^(achiev|automat|boost|built|build|buil|creat|cut|deliver|design|develop|doubl|drove|establish|grew|grow|implement|improv|increas|introduc|launch|led|lead|manag|migrat|negotiat|optimi[sz]|organi[sz]|own|plan|produc|rais|rebuil|reduc|resolv|redesign|run|ran|sav|ship|sold|streamlin|train|wrote|разработ|созда|внедр|увелич|сократ|руковод|запуст|организ|улучш|повыс|постро|обуч|провел|провёл|управл|ստեղծ|մշակ|ղեկավար|ներդր|ավելացր|կրճատ|բարելավ|կառուց|կազմակերպ|իրականաց)/iu;

export function checkAts(cv: CvData, options: { atsTemplate: boolean }): { score: number; checks: AtsCheck[] } {
  const roles = cv.experience.filter((e) => e.role.trim() || e.company.trim());
  const bullets = roles.flatMap((e) => bulletLines(e.bullets));
  const skills = listItems(cv.skills);
  const words = cvToPlainText(cv).split(/\s+/).filter(Boolean).length;
  const withNumbers = bullets.filter((b) => /\d/.test(b)).length;
  const strong = bullets.filter((b) => ACTION.test(b)).length;
  const summary = cv.summary.trim().length;
  const check = (id: string, ok: boolean, weight: number, message: string, vars?: Record<string, number>): AtsCheck => ({ id, ok, weight, message, vars });

  const checks = [
    check("name", Boolean(cv.name.trim()), 5, "Your full name is at the top."),
    check("contact", /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cv.email.trim()) && cv.phone.replace(/\D/g, "").length >= 7, 10, "A valid email and a phone number."),
    check("location", Boolean(cv.location.trim()), 3, "Your city and country."),
    check("title", Boolean(cv.title.trim()), 6, "A headline with the job title you want."),
    check("summary", summary >= 80 && summary <= 600, 8, "A profile of 2–4 sentences."),
    check("experience", roles.length > 0, 10, "At least one job, internship or project role."),
    check("dates", roles.length > 0 && roles.every((e) => /(19|20)\d{2}/.test(e.start)), 8, "Every role has a start date."),
    check("bullets", roles.length > 0 && roles.every((e) => bulletLines(e.bullets).length >= 2), 10, "Each role has at least 2 achievements."),
    check("numbers", bullets.length > 0 && withNumbers >= Math.ceil(bullets.length / 3), 10, "At least a third of achievements show numbers ({n} of {total} do).", { n: withNumbers, total: bullets.length }),
    check("verbs", bullets.length > 0 && strong >= Math.ceil(bullets.length / 2), 6, "Achievements start with action verbs ({n} of {total} do).", { n: strong, total: bullets.length }),
    check("skills", skills.length >= 5 && skills.length <= 25, 10, "Between 5 and 25 skills ({n} now).", { n: skills.length }),
    check("education", cv.education.some((e) => e.degree.trim() || e.school.trim()), 5, "Your education."),
    check("length", words >= 150 && words <= 900, 4, "Between 150 and 900 words ({n} now).", { n: words }),
    check("layout", options.atsTemplate, 3, "A one-column design marked ATS is selected."),
    check("photo", !cv.photo, 1, "No photo (many screening programs prefer none)."),
    check("emoji", !/\p{Extended_Pictographic}/u.test(cvToPlainText(cv)), 1, "No emoji or symbols that programs can't read."),
  ];
  const total = checks.reduce((n, c) => n + c.weight, 0);
  const score = Math.round((checks.reduce((n, c) => n + (c.ok ? c.weight : 0), 0) / total) * 100);
  return { score, checks };
}

const STOP = new Set(
  "a an and or the to of in on for with at by from as is are be will you your our we they their this that these those it its have has had not can may must should would experience work working job role team skills ability strong good excellent knowledge years year plus including required requirements responsibilities candidate company position looking join about what who how all any more other using use well new и в на с по для от из к о у не что как мы вы наш ваш опыт работы работа знание умение навыки требования обязанности будет быть или а также лет год команде компании և ու կամ է են ենք եք որ այս այդ մեր ձեր համար հետ մեջ վրա փորձ աշխատանք իմացություն հմտություններ պահանջներ ll re ve etc someone ideal preferred nice need needs want like help make within across offer offers apply salary benefits environment opportunity minimum least day time hiring hire wanted seeking".split(" "),
);

const tokens = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{N}+#.]*[\p{L}\p{N}+#]|[\p{L}]/gu) ?? [];

/** The advert's most repeated meaningful words, split into those the CV has and those it lacks. */
export function matchJob(cv: CvData, advert: string, limit = 24): { found: string[]; missing: string[]; score: number } {
  const counts = new Map<string, number>();
  for (const t of tokens(advert)) if (t.length > 1 && !STOP.has(t) && !/^\d+$/.test(t)) counts.set(t, (counts.get(t) ?? 0) + 1);
  const keywords = [...counts].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([w]) => w);
  const have = new Set(tokens(cvToPlainText(cv)));
  // Endings differ ("manage"/"management"), so a shared long beginning counts.
  const has = (k: string) => have.has(k) || (k.length >= 5 && [...have].some((w) => w.length >= 5 && w.slice(0, 5) === k.slice(0, 5)));
  const found = keywords.filter(has);
  return { found, missing: keywords.filter((k) => !has(k)), score: keywords.length ? Math.round((found.length / keywords.length) * 100) : 0 };
}

export type Verdict = "pass" | "maybe" | "fail";

/** The marks a CV should reach for one advert. Real employers' filters differ, so this stays an estimate. */
export const PASS_KEYWORDS = 60;
export const PASS_READABILITY = 75;

export function jobVerdict(readability: number, keywords: number): Verdict {
  if (keywords >= PASS_KEYWORDS && readability >= PASS_READABILITY) return "pass";
  return keywords < 35 || readability < 55 ? "fail" : "maybe";
}
