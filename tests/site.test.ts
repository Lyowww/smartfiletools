import test from "node:test";
import assert from "node:assert/strict";
import { BLOCKS, SITE_TEMPLATES } from "../src/lib/workspace/site-templates";
import { themeCss } from "../src/lib/workspace/site-theme";

test("templates are complete, self-contained and responsive", () => {
  assert.ok(SITE_TEMPLATES.length >= 12);
  assert.equal(new Set(SITE_TEMPLATES.map((t) => t.id)).size, SITE_TEMPLATES.length);
  for (const t of SITE_TEMPLATES) {
    assert.match(t.html, /<meta name="viewport"/, t.id);
    assert.match(t.html, /--accent:/, t.id);
    assert.doesNotMatch(t.html, /(src|href)="https?:|url\(https?:/, t.id);
    assert.doesNotMatch(t.html, /undefined|\[object/, t.id);
  }
});

test("blocks are well formed", () => {
  for (const b of BLOCKS) {
    assert.doesNotMatch(b.html, /undefined|\[object/, b.id);
    const root = b.html.match(/^<(\w+)/)?.[1];
    assert.ok(root, b.id);
    if (!["img", "hr"].includes(root)) assert.ok(b.html.endsWith(`</${root}>`), b.id);
  }
});

test("theme values are validated before they reach the page", () => {
  assert.equal(themeCss({ accent: "red;}body{display:none", font: "x;}" }), "");
  assert.match(themeCss({ accent: "#112233" }), /^:root\{--accent:#112233\}$/);
});
