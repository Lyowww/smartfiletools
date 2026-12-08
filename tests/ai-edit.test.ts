import test from "node:test";
import assert from "node:assert/strict";
import { applyTextAnswer, hideDataUrls, parseOps } from "../src/lib/ai/edit";
import { applyDeckOps } from "../src/lib/ai/edit-deck";
import { maxInputChars } from "../src/lib/plans/entitlements";
import type { Deck } from "../src/lib/workspace/deck";

test("find/replace blocks change only what they name", () => {
  const answer = "@@FIND\n<h1>Old</h1>\n@@WITH\n<h1>New</h1>\n@@END\n@@NOTE\nRenamed the title.\n@@END";
  assert.deepEqual(applyTextAnswer(answer, "<h1>Old</h1>\n<p>Keep</p>"), { text: "<h1>New</h1>\n<p>Keep</p>", note: "Renamed the title." });
});

test("whitespace differences still match, full rewrites replace everything", () => {
  assert.equal(applyTextAnswer("@@FIND\na =  1\n@@WITH\na = 2\n@@END", "a =\n 1;").text, "a = 2;");
  assert.equal(applyTextAnswer("@@FULL\nhello\n@@END", "old").text, "hello");
});

test("a broken or invented answer changes nothing", () => {
  assert.throws(() => applyTextAnswer("@@FULL\nhalf of the fi", "old"), /incomplete/);
  assert.throws(() => applyTextAnswer("@@FIND\nmissing\n@@WITH\nx\n@@END", "old"), /isn't in the file/);
  assert.throws(() => parseOps('{"ops":[{"op":"set"'), /incomplete/);
});

test("embedded pictures are not sent and come back", () => {
  const url = `data:image/png;base64,${"A".repeat(400)}`;
  const hidden = hideDataUrls(`<img src="${url}">`);
  assert.equal(hidden.text, '<img src="sft-asset-1">');
  assert.equal(hidden.restore(hidden.text), `<img src="${url}">`);
});

test("slide operations are applied by original slide number and bad values are ignored", () => {
  const deck = { w: 960, h: 540, theme: { name: "t", bg: "#ffffff", fg: "#000000", accent: "#2563eb", accent2: "#f59e0b", font: "Arial" }, slides: [{ id: "a", bg: "#ffffff", notes: "", els: [] }, { id: "b", bg: "#ffffff", notes: "", els: [] }] } as Deck;
  const { deck: out, changed } = applyDeckOps(deck, [
    { op: "addSlide", after: 1, elements: [{ type: "text", text: "Hi", x: 1e9 }] },
    { op: "background", slide: 2, color: "#112233" },
    { op: "background", slide: 1, color: "url(evil)" },
  ]);
  assert.equal(changed, 2);
  assert.deepEqual(out.slides.map((s) => s.bg), ["#ffffff", "#ffffff", "#112233"]);
  assert.equal(out.slides[1]!.els[0]!.x, 960);
  assert.equal(deck.slides.length, 2);
});

test("editing gets a larger input allowance than questions", () => {
  assert.equal(maxInputChars("anonymous", "edit"), 24_000);
  assert.equal(maxInputChars("anonymous", "assistant"), 6_000);
  assert.equal(maxInputChars("pro", "edit"), 60_000);
});
