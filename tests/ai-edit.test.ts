import test from "node:test";
import assert from "node:assert/strict";
import { applyTextAnswer, hideDataUrls, isUsableAnswer, parseOps } from "../src/lib/ai/edit";
import { DEFAULT_MODELS, DEFAULT_TRANSLATE_MODELS, freeChain } from "../src/lib/ai/models";
import { OpenRouterProvider } from "../src/lib/ai/openrouter";
import { applyDeckOps } from "../src/lib/ai/edit-deck";
import { maxInputChars } from "../src/lib/plans/entitlements";
import { hasMixedScript } from "../src/lib/translate/prompt";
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
    { op: "add", slide: 1, element: { type: "text", text: "• one\n- two", style: { bullets: true } } },
  ]);
  assert.equal(changed, 3);
  assert.equal((out.slides[0]!.els[0] as { text: string }).text, "one\ntwo");
  assert.deepEqual(out.slides.map((s) => s.bg), ["#ffffff", "#ffffff", "#112233"]);
  assert.equal(out.slides[1]!.els[0]!.x, 960);
  assert.equal(deck.slides.length, 2);
});

test("editing gets a larger input allowance than questions", () => {
  assert.equal(maxInputChars("anonymous", "edit"), 24_000);
  assert.equal(maxInputChars("anonymous", "assistant"), 6_000);
  assert.equal(maxInputChars("pro", "edit"), 60_000);
});

test("only free models are used, in the preferred order", () => {
  assert.deepEqual(freeChain(["a:free"], ["paid/model", "b:free", "a:free"]), ["a:free", "b:free"]);
  assert.ok([...DEFAULT_MODELS, ...DEFAULT_TRANSLATE_MODELS].every((m) => m.endsWith(":free")));
});

test("a busy model or an unusable answer moves on to the next model", async () => {
  const tried: string[] = [];
  const answers: Record<string, Response> = {
    "busy:free": new Response("", { status: 429 }),
    "sloppy:free": Response.json({ choices: [{ message: { content: '{"ops":[' } }] }),
    "good:free": Response.json({ choices: [{ message: { content: '{"ops":[]}' } }] }),
  };
  const fetchImpl = (async (_: unknown, init: RequestInit) => {
    const { model } = JSON.parse(String(init.body)) as { model: string };
    tried.push(model);
    return answers[model]!;
  }) as typeof fetch;
  const provider = new OpenRouterProvider({ apiKey: "k", models: Object.keys(answers), fetchImpl });
  const result = await provider.complete({ messages: [], maxTokens: 10, accept: (t) => isUsableAnswer("sheet", t, "") });
  assert.equal(result.text, '{"ops":[]}');
  assert.deepEqual(tried, ["busy:free", "sloppy:free", "good:free"]);
});

test("garbled Armenian is rejected", () => {
  assert.equal(isUsableAnswer("text", "@@FULL\n\u054F\u01B0\u01A1\u0580 \u0570\u0561\u0581\n@@END", "bread"), false);
  assert.equal(isUsableAnswer("text", "@@FULL\n\u0539\u0561\u0580\u0574 \u0570\u0561\u0581\n@@END", "bread"), true);
  assert.equal(hasMixedScript("\u054F\u01B0\u01A1\u0580", "Armenian"), true);
});
