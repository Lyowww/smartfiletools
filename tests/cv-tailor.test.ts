import test from "node:test";
import assert from "node:assert/strict";
import { emptyCv, CV_TEMPLATE_IDS } from "../src/lib/cv/model";
import { TEMPLATES } from "../src/lib/cv/templates";
import { applySuggestion, buildSuggestions, cvForTailor, isApplied, parseTailorAnswer, revertSuggestion } from "../src/lib/cv/tailor";

const cv = {
  ...emptyCv("en"),
  title: "Developer",
  summary: "Developer with 5 years of experience building web apps.",
  skills: "React, TypeScript",
  experience: [
    { id: "a", role: "Developer", company: "Acme", location: "", start: "2020", end: "", bullets: "Built the checkout in React\nCut load time by 40%" },
    { id: "b", role: "Intern", company: "Beta", location: "", start: "2019", end: "2020", bullets: "Wrote tests" },
  ],
};

const raw = (list: unknown[]) => parseTailorAnswer(JSON.stringify({ suggestions: list }))!;

test("template list matches ids and has copy in every language", () => {
  assert.ok(TEMPLATES.length >= 30);
  assert.deepEqual(TEMPLATES.map((t) => t.id).sort(), [...CV_TEMPLATE_IDS].sort());
  for (const t of TEMPLATES) {
    assert.ok(t.name.length <= 10, t.id);
    for (const l of ["en", "hy", "ru"] as const) {
      assert.ok(t.desc[l].length > 30, `${t.id} ${l}`);
      assert.ok(!/—/.test(t.desc[l]), `${t.id} ${l} long dash`);
    }
  }
});

test("parseTailorAnswer reads JSON and rejects junk", () => {
  assert.equal(parseTailorAnswer("sorry"), null);
  assert.equal(parseTailorAnswer('{"suggestions":"x"}'), null);
  assert.equal(raw([{ kind: "summary", after: "x" }]).length, 1);
  assert.equal(parseTailorAnswer('```json\n{"suggestions":[]}\n```')?.length, 0);
});

test("cvForTailor leaves out contact details", () => {
  const out = cvForTailor({ ...cv, email: "me@example.com", phone: "+1 555 000 0000" });
  assert.ok(!out.includes("me@example.com") && !out.includes("555"));
  assert.ok(out.includes("Built the checkout"));
});

test("suggestions are checked against the CV", () => {
  const list = buildSuggestions(cv, raw([
    { kind: "summary", after: "Developer with 5 years of experience building React web apps." },
    { kind: "summary", after: "A second summary" },
    { kind: "bullet", exp: 0, line: 1, after: "Cut load time by 40% across the checkout" },
    { kind: "bullet", exp: 0, line: 0, after: "Led a team of 12 engineers" },
    { kind: "bullet", exp: 7, line: 0, after: "Does not exist" },
    { kind: "bullet", exp: 1, line: 0, after: "Wrote tests" },
    { kind: "skills", items: ["react", "Node.js", "Node.js", "SQL"] },
    { kind: "title", after: "Developer" },
  ]));
  assert.deepEqual(list.map((s) => s.id), ["summary", "bullet-0-1", "skills"]);
  assert.equal(list[1]!.before, "Cut load time by 40%");
  assert.deepEqual(list[2]!.items, ["Node.js", "SQL"]);
});

test("numbers the CV does not contain are rejected", () => {
  assert.equal(buildSuggestions(cv, raw([{ kind: "summary", after: "Developer with 9 years of experience." }])).length, 0);
});

test("apply and undo one suggestion at a time", () => {
  const list = buildSuggestions(cv, raw([
    { kind: "summary", after: "Web developer with 5 years of experience." },
    { kind: "bullet", exp: 0, line: 0, after: "Built the React checkout used by every customer" },
    { kind: "skills", items: ["Node.js"] },
  ]));
  const [summary, bullet, skills] = list as [typeof list[0], typeof list[0], typeof list[0]];
  let next = applySuggestion(cv, bullet);
  assert.equal(next.experience[0]!.bullets, "Built the React checkout used by every customer\nCut load time by 40%");
  assert.equal(next.summary, cv.summary);
  assert.ok(isApplied(next, bullet) && !isApplied(next, summary));
  next = applySuggestion(applySuggestion(next, summary), skills);
  assert.equal(next.skills, "React, TypeScript, Node.js");
  assert.equal(next.experience[1], cv.experience[1]);
  // The user edits something else in between; undoing leaves that alone.
  next = { ...next, title: "Senior Developer" };
  const undone = revertSuggestion(revertSuggestion(revertSuggestion(next, skills), summary), bullet);
  assert.deepEqual({ ...undone, title: cv.title }, cv);
  assert.equal(undone.title, "Senior Developer");
});

test("a change whose text was edited away is not applied twice or over the user's edit", () => {
  const [bullet] = buildSuggestions(cv, raw([{ kind: "bullet", exp: 0, line: 0, after: "Built the React checkout" }]));
  const edited = { ...cv, experience: [{ ...cv.experience[0]!, bullets: "Something the user wrote\nCut load time by 40%" }, cv.experience[1]!] };
  assert.equal(applySuggestion(edited, bullet!), edited);
  assert.equal(revertSuggestion(edited, bullet!), edited);
  const once = applySuggestion(cv, bullet!);
  assert.equal(applySuggestion(once, bullet!), once);
});

test("ATS layout fixes: safe design and no photo, each undoable", async () => {
  const { atsLayoutFixes } = await import("../src/lib/cv/tailor");
  assert.deepEqual(atsLayoutFixes({ ...cv, template: "classic" }), []);
  const risky = { ...cv, template: "spotlight" as const, photo: "data:image/jpeg;base64,AAA" };
  const [layout, photo] = atsLayoutFixes(risky) as [ReturnType<typeof atsLayoutFixes>[0], ReturnType<typeof atsLayoutFixes>[0]];
  const fixed = applySuggestion(applySuggestion(risky, layout), photo);
  assert.equal(fixed.template, "classic");
  assert.equal(fixed.photo, "");
  assert.ok(isApplied(fixed, layout) && isApplied(fixed, photo));
  assert.deepEqual(revertSuggestion(revertSuggestion(fixed, photo), layout), risky);
});
