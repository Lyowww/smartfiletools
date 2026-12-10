import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PAIR_COPY, pairContent } from "../src/content/pairs";
import { LOCALES } from "../src/i18n/config";
import { ALL_PAIRS, pairSlug } from "../src/lib/convert/pairs";

describe("conversion page copy", () => {
  const slugs = ALL_PAIRS.map((p) => pairSlug(p.from, p.to)).sort();

  it("has a use case for every conversion and no leftovers, in every language", () => {
    for (const locale of LOCALES) assert.deepEqual(Object.keys(PAIR_COPY[locale].use).sort(), slugs, locale);
  });

  it("gives every page its own text with no unfilled placeholders", () => {
    for (const locale of LOCALES) {
      const seen = new Map<string, string>();
      for (const { from, to } of ALL_PAIRS) {
        const id = `${locale}/${pairSlug(from, to)}`;
        const c = pairContent(locale, from, to);
        assert.ok(c.kept.length > 0 && c.lost.length > 0, `${id}: empty list`);
        assert.equal(new Set(c.kept.concat(c.lost)).size, c.kept.length + c.lost.length, `${id}: repeated fact`);
        const body = [c.use, ...c.kept, ...c.lost, ...c.faq.flatMap((f) => [f.q, f.a])].join("\n");
        assert.doesNotMatch(body, /\{(a|b|mb|n)\}|—|undefined/, id);
        assert.ok(!seen.has(c.use), `${id}: same use case as ${seen.get(c.use)}`);
        seen.set(c.use, id);
      }
    }
  });
});
