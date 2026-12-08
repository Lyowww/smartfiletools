/**
 * On-device reading of an existing CV: finds contacts, section headings, dated entries and bullet points
 * in plain text (English, Russian and Armenian headings). The result uses the same shape as the AI.
 */
const HEADINGS: [string, RegExp][] = [
  ["summary", /^(profile|summary|professional summary|about( me)?|objective|о себе|профиль|цель|ամփոփում|իմ մասին|նպատակ)$/iu],
  ["experience", /^((work |professional )?experience|employment( history)?|work history|опыт( работы)?|աշխատանքային փորձ|փորձ)$/iu],
  ["education", /^(education( and training)?|academic background|образование|կրթություն)$/iu],
  ["skills", /^((technical |key |core |hard |soft )?skills|competencies|technologies|tech stack|навыки|ключевые навыки|հմտություններ|կարողություններ)$/iu],
  ["languages", /^(languages?( skills)?|языки|знание языков|լեզուներ|լեզուների իմացություն)$/iu],
  ["links", /^(links|contacts?( information)?|контакты|կոնտակտներ|կապ)$/iu],
  ["section", /^(projects?|certificat(es|ions?)|courses|awards|achievements|publications|volunteer(ing)?( experience)?|interests|hobbies|references|проекты|сертификаты|курсы|награды|интересы|նախագծեր|վկայականներ|դասընթացներ|հետաքրքրություններ)$/iu],
];

const MONTH = "(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|янв|фев|мар|апр|ма[йя]|июн|июл|авг|сен|окт|ноя|дек|հուն|փետ|մարտ|ապր|մայ|հուլ|օգ|սեպ|հոկ|նոյ|դեկ)\\p{L}*\\.?";
const DATE = `(?:(?:${MONTH}\\s+|\\d{1,2}[./])?(?:19|20)\\d{2})`;
const RANGE = new RegExp(`(${DATE})\\s*(?:[-–—]|to|по|до)\\s*(${DATE}|present|current|now|today|настоящее время|по н\\.?в\\.?|н\\.в\\.|մինչ օրս|մինչ այժմ|ներկա)`, "iu");
const SINGLE = new RegExp(DATE, "iu");
const BULLET = /^\s*(?:[•●▪◦‣∙·*]|[-–—]\s)\s*/;
const EMAIL = /[^\s@|,;]+@[^\s@|,;]+\.[a-z]{2,}/i;
const LINK = /(?:https?:\/\/|www\.|(?:linkedin|github|behance|dribbble|t)\.(?:com|me|net)\/)[^\s|,;]+/gi;
const PHONE = /\+?\d[\d\s().-]{6,}\d/;

const headingOf = (line: string) => {
  const t = line.replace(/[:：]\s*$/, "").trim();
  return t.length <= 40 ? HEADINGS.find(([, re]) => re.test(t))?.[0] : undefined;
};

interface Entry {
  head: string[];
  start: string;
  end: string;
  points: string[];
}

function entries(lines: string[]): Entry[] {
  const out: Entry[] = [];
  let pending: string[] = [];
  let cur: Entry | null = null;
  for (const raw of lines) {
    const bullet = BULLET.test(raw);
    const line = raw.replace(BULLET, "").trim();
    const range = !bullet && (line.match(RANGE) ?? (line.length < 80 && new RegExp(`^${DATE}$`, "iu").test(line) ? line.match(SINGLE) : null));
    if (range) {
      const rest = line.replace(range[0], "").replace(/^[\s|,()–—-]+|[\s|,()–—-]+$/g, "");
      const head = [...pending, ...(rest ? [rest] : [])];
      cur = { head, start: range[1] ?? "", end: range[2] ?? range[0], points: [] };
      out.push(cur);
      pending = [];
    } else if (bullet && cur) cur.points.push(line);
    // A wrapped bullet point continues in lower case.
    else if (cur?.points.length && /^\p{Ll}/u.test(line)) cur.points[cur.points.length - 1] += ` ${line}`;
    else if (cur && !cur.head.length) cur.head.push(line);
    else if (cur && cur.head.length < 2 && !cur.points.length && line.length < 70 && !/[.!;]$/.test(line)) cur.head.push(line);
    // A short line without a full stop may be the title of the next entry.
    else if (line.length < 70 && !/[.!;]$/.test(line)) pending.push(line);
    else if (cur) cur.points.push(...pending.splice(0), line);
    else pending.push(line);
  }
  if (cur) cur.points.push(...pending);
  else if (pending.length) out.push({ head: pending.slice(0, 2), start: "", end: "", points: pending.slice(2) });
  return out;
}

const splitHead = (head: string[]) => {
  const parts = head.join(" | ").split(/\s*(?:\||\s[-–—]\s|\sat\s|,\s)\s*/).filter(Boolean);
  return [parts[0] ?? "", parts[1] ?? "", parts.slice(2).join(", ")] as const;
};

const items = (lines: string[]) => lines.flatMap((l) => l.replace(BULLET, "").split(/[,;•|]\s*(?![^()]*\))/)).map((x) => x.trim()).filter(Boolean);

export function parseCvText(text: string): Record<string, unknown> {
  const lines = text.replace(/\r/g, "").split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean);
  const blocks: { kind: string; title: string; lines: string[] }[] = [{ kind: "top", title: "", lines: [] }];
  for (const line of lines) {
    const kind = headingOf(line);
    if (kind) blocks.push({ kind, title: line.replace(/[:：]\s*$/, ""), lines: [] });
    else blocks[blocks.length - 1]!.lines.push(line);
  }
  const of = (kind: string) => blocks.filter((b) => b.kind === kind).flatMap((b) => b.lines);

  const email = text.match(EMAIL)?.[0] ?? "";
  const links = [...new Set(text.match(LINK) ?? [])];
  const phone = [...of("top"), ...of("links"), ...lines].map((l) => (RANGE.test(l) ? undefined : l.match(PHONE)?.[0])).find((p) => p && p.replace(/\D/g, "").length >= 8) ?? "";

  const top = of("top");
  const contact = (l: string) => EMAIL.test(l) || /https?:|www\.|linkedin|github/i.test(l) || (PHONE.test(l) && l.replace(/\D/g, "").length >= 8);
  const plain = top.filter((l) => !contact(l) && !/^(curriculum vitae|cv|resume|résumé|резюме|ինքնակենսագրություն)$/iu.test(l));
  const name = plain[0] && plain[0].length <= 60 ? plain[0] : "";
  const title = plain[1] && plain[1].length <= 70 && !/[.]$/.test(plain[1]) ? plain[1] : "";
  // "City, Country" is usually on a contact line.
  const location = top.flatMap((l) => l.split(/\s*[|·•]\s*/)).find((p) => p !== name && p !== title && !contact(p) && /^[\p{L} .'-]+,\s*[\p{L} .'-]+$/u.test(p)) ?? "";
  const rest = plain.slice(title ? 2 : name ? 1 : 0).filter((l) => !l.includes(location) || !location);

  return {
    name,
    title,
    email,
    phone: phone.trim(),
    location,
    links,
    summary: (of("summary").join(" ") || rest.filter((l) => l.length > 60).join(" ")).trim(),
    skills: items(of("skills")),
    languages: items(of("languages")),
    experience: entries(of("experience")).map((e) => {
      const [role, company, where] = splitHead(e.head);
      return { role, company, location: where, start: e.start, end: e.end, bullets: e.points };
    }),
    education: entries(of("education")).map((e) => {
      const [degree, school, more] = splitHead(e.head);
      return { degree, school, start: e.start, end: e.end, details: [...(more ? [more] : []), ...e.points] };
    }),
    sections: blocks.filter((b) => b.kind === "section" && b.lines.length).map((b) => ({ title: b.title, items: b.lines.map((l) => l.replace(BULLET, "")) })),
  };
}
