import test from "node:test";
import assert from "node:assert/strict";
import { checkAts, jobVerdict, matchJob } from "../src/lib/cv/ats";
import { applyCvChanges, parseCvAnswer } from "../src/lib/cv/ai-changes";
import { formatCvDate, parseCvDate } from "../src/lib/cv/dates";
import { pageCuts } from "../src/lib/cv/export";
import { emptyCv, listItems, parseCvJson, parseLanguage, splitDegree } from "../src/lib/cv/model";
import { parseCvText } from "../src/lib/cv/parse-text";
import { readingOrder } from "../src/lib/cv/reading-order";

const sample = `Aram Sargsyan
Frontend Developer
Yerevan, Armenia | aram@example.com | +374 91 123456 | github.com/aram

SUMMARY
Developer with five years of experience building fast and accessible web applications for banks.

EXPERIENCE
Senior Developer | Acme Bank
Mar 2022 - Present
• Rebuilt the online bank in React
• Cut load time by 40%
across all pages
Developer, Beta Studio
2019 – 2022
• Shipped 12 websites

EDUCATION
Bachelor of Computer Science - Yerevan State University
2015 - 2019

SKILLS
React, TypeScript, Node.js

LANGUAGES
Armenian (Native), English (C1)

PROJECTS
• Open-source date picker`;

test("an ordinary CV is read into the right fields on the device", () => {
  const cv = applyCvChanges(emptyCv(), parseCvText(sample)).cv;
  assert.equal(cv.name, "Aram Sargsyan");
  assert.equal(cv.title, "Frontend Developer");
  assert.equal(cv.email, "aram@example.com");
  assert.equal(cv.phone, "+374 91 123456");
  assert.equal(cv.location, "Yerevan, Armenia");
  assert.deepEqual(cv.experience.map((e) => [e.role, e.company, e.start, e.end]), [["Senior Developer", "Acme Bank", "Mar 2022", ""], ["Developer", "Beta Studio", "2019", "2022"]]);
  assert.equal(cv.experience[0]!.bullets, "Rebuilt the online bank in React\nCut load time by 40% across all pages");
  assert.equal(cv.education[0]!.school, "Yerevan State University");
  assert.deepEqual(listItems(cv.skills), ["React", "TypeScript", "Node.js"]);
  assert.deepEqual(listItems(cv.languages).map(parseLanguage), [{ name: "Armenian", level: "Native" }, { name: "English", level: "C1" }]);
  assert.equal(cv.sections[0]!.title, "PROJECTS");
});

test("an AI change touches only what it names and rejects bad values", () => {
  const cv = { ...emptyCv(), name: "A", summary: "Old", skills: "One" };
  const parsed = parseCvAnswer('```json\n{"changes":{"skills":["One","Photoshop"],"design":{"accent":"red","template":"modern"}},"note":"Added."}\n```')!;
  const out = applyCvChanges(cv, parsed.changes);
  assert.deepEqual(out.changed, ["skills", "template"]);
  assert.equal(out.cv.summary, "Old");
  assert.equal(out.cv.accent, cv.accent);
  assert.equal(parseCvAnswer("sorry, I can't"), null);
});

test("saved CVs from before extra sections still open", () => {
  const old: Record<string, unknown> = { ...emptyCv(), name: "Old" };
  delete old.sections;
  assert.deepEqual(parseCvJson(JSON.stringify(old))!.sections, []);
});

test("dates and degrees round-trip through the pickers", () => {
  assert.deepEqual(parseCvDate("Mar 2022"), { year: 2022, month: 2 });
  assert.deepEqual(parseCvDate("03/2022"), { year: 2022, month: 2 });
  assert.deepEqual(parseCvDate("2019"), { year: 2019, month: null });
  for (const locale of ["en", "ru", "hy"] as const) for (let m = 0; m < 12; m++) assert.equal(parseCvDate(formatCvDate(2020, m, locale)).month, m, `${locale} ${m}`);
  assert.deepEqual(splitDegree("Bachelor's degree, Design", "en"), { degree: "Bachelor's degree", field: "Design" });
  assert.equal(splitDegree("BA Design", "en"), null);
});

test("two columns are read one after the other, and pages never cut a line", () => {
  const line = (text: string, x: number, y: number) => ({ text, x, y, w: 0.2, h: 0.02 });
  const page = [0, 1, 2, 3, 4, 5].flatMap((i) => [line(`left${i}`, 0.3, 0.2 + i * 0.05), line(`right${i}`, 0.55, 0.21 + i * 0.05)]);
  const text = readingOrder([page, [line("page two", 0.3, 0.1)]]);
  assert.ok(text.indexOf("left5") < text.indexOf("right0"));
  const cuts = pageCuts([{ y: 1060, h: 40 }], 1500);
  assert.equal(cuts[1], 1060);
  assert.equal(cuts.at(-1), 1500);
});

test("the ATS check rewards a complete CV and matches advert keywords", () => {
  const full = applyCvChanges(emptyCv(), parseCvText(sample)).cv;
  const good = checkAts(full, { atsTemplate: true });
  const bad = checkAts(emptyCv(), { atsTemplate: true });
  assert.ok(good.score > 55 && good.score > bad.score + 40, `${good.score} vs ${bad.score}`);
  assert.equal(good.checks.find((c) => c.id === "contact")!.ok, true);
  const match = matchJob(full, "We need React and TypeScript. Kubernetes is a plus. React developers welcome.");
  assert.ok(match.found.includes("react") && match.found.includes("typescript"));
  assert.ok(match.missing.includes("kubernetes"));
});

test("a job description gives a pass, maybe or fail estimate", () => {
  assert.equal(jobVerdict(90, 75), "pass");
  assert.equal(jobVerdict(90, 45), "maybe");
  assert.equal(jobVerdict(60, 80), "maybe");
  assert.equal(jobVerdict(90, 20), "fail");
  assert.equal(jobVerdict(40, 80), "fail");
});
