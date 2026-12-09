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

import { resizeBox, snapTo } from "../src/components/tools/shared/editors/site-drag";
import { GL_SCRIPT } from "../src/lib/workspace/site-kit";

test("the template library is large, varied and well organised", () => {
  assert.ok(SITE_TEMPLATES.length >= 40);
  const by = (c: string) => SITE_TEMPLATES.filter((t) => t.category === c).length;
  assert.ok(by("3D") >= 10, "3D templates");
  for (const t of SITE_TEMPLATES) assert.ok(["3D", "Creative", "Business", "Personal"].includes(t.category ?? ""), t.id);
  assert.equal(SITE_TEMPLATES.at(-1)?.id, "blank");
});

test("3D templates ship the model renderer, with a fallback that works without scripts", () => {
  const gl = SITE_TEMPLATES.filter((t) => /<canvas data-model=/.test(t.html));
  assert.ok(gl.length >= 5);
  for (const t of gl) {
    assert.ok(t.html.includes("gl-fallback"), `${t.id} has a fallback`);
    assert.ok(t.html.includes("<script>"), `${t.id} has the script`);
  }
  assert.doesNotMatch(GL_SCRIPT, /undefined|\[object|https?:/);
  assert.match(GL_SCRIPT, /data-ready/);
});

test("blocks that need 3D are flagged and effects exist", () => {
  assert.ok(BLOCKS.filter((b) => b.group === "Effects").length >= 8);
  const model = BLOCKS.find((b) => b.id === "model3d");
  assert.equal(model?.needs, "gl");
  assert.equal(new Set(BLOCKS.map((b) => b.id)).size, BLOCKS.length);
});

test("snapping rounds to the grid only when it is on", () => {
  assert.equal(snapTo(13, true), 16);
  assert.equal(snapTo(13.4, false), 13);
});

test("resizing from the east or south edge grows the box", () => {
  const start = { left: 0, top: 0, width: 200, height: 100 };
  const r = resizeBox("se", start, 40, 24, false, false);
  assert.deepEqual(r, { left: 0, top: 0, width: 240, height: 124 });
});

test("resizing from the west or north edge keeps the opposite edge in place", () => {
  const start = { left: 50, top: 30, width: 200, height: 100 };
  const r = resizeBox("nw", start, 40, 20, false, false);
  assert.equal(r.width, 160);
  assert.equal(r.height, 80);
  assert.equal(r.left + r.width, 250);
  assert.equal(r.top + r.height, 130);
});

test("a box never shrinks below the minimum, and a corner drag with Shift keeps the shape", () => {
  const start = { left: 0, top: 0, width: 200, height: 100 };
  assert.equal(resizeBox("e", start, -500, 0, false, false).width, 16);
  const r = resizeBox("se", start, 100, 0, true, false);
  assert.equal(r.width / r.height, 2);
});
