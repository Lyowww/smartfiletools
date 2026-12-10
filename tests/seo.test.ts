import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cvLanding } from "../src/content/cv/landing";
import { LOCALES } from "../src/i18n/config";
import { getDict } from "../src/i18n/dictionaries";
import { seoPages } from "../src/lib/seo/pages";

const TITLE_MAX = 60;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 155;
/** Wording agreed with the site owner, the only places a long dash is allowed. */
const AGREED = [...LOCALES.map((l) => getDict(l).site.oneLiner), cvLanding("en", "armenian").h1, cvLanding("ru", "armenian").h1];

describe("search result text", () => {
  const problems: string[] = [];
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  for (const page of seoPages()) {
    for (const locale of page.locales ?? LOCALES) {
      const { title, description, heading } = page.text(locale);
      const id = `${locale}${page.path}`;
      if (title.length > TITLE_MAX) problems.push(`${id}: title is ${title.length} characters: ${title}`);
      if (description.length < DESCRIPTION_MIN || description.length > DESCRIPTION_MAX) problems.push(`${id}: description is ${description.length} characters`);
      if (!heading.trim()) problems.push(`${id}: no heading`);
      if (/—/.test(AGREED.reduce((text, ok) => text.replaceAll(ok, ""), title + description + heading))) problems.push(`${id}: long dash`);
      if (titles.has(`${locale}|${title}`)) problems.push(`${id}: same title as ${titles.get(`${locale}|${title}`)}`);
      titles.set(`${locale}|${title}`, id);
      if (descriptions.has(`${locale}|${description}`)) problems.push(`${id}: same description as ${descriptions.get(`${locale}|${description}`)}`);
      descriptions.set(`${locale}|${description}`, id);
    }
  }
  it("keeps every title within 60 and every description within 70 to 155 characters, all different", () => {
    assert.deepEqual(problems, [], `${problems.length} problems:\n${problems.slice(0, 60).join("\n")}`);
  });
});
