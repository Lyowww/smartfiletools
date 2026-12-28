import assert from "node:assert/strict";
import { test } from "node:test";
import { cleanAnswer, parseSolution } from "../src/lib/exam/solution";

test("a solution is split into the detected type and one block per question", () => {
  const { type, blocks } = parseSolution("TYPE: Maths, 2 questions\n---\n1. Integral\nAnswer: B) 1\nWhy: by parts.\n---\n2. Matching\nAnswer:\n1 - C\n2 - A\nWhy: names.");
  assert.equal(type, "Maths, 2 questions");
  assert.deepEqual(blocks.map((b) => [b.title, b.answer]), [["1. Integral", "B) 1"], ["2. Matching", "1 - C\n2 - A"]]);
  assert.equal(blocks[0]!.rest, "Why: by parts.");
});

test("an answer in no particular format is shown whole", () => {
  assert.deepEqual(parseSolution("Just some text.").blocks, [{ title: null, answer: null, rest: "Just some text." }]);
});

test("maths symbols and braces survive cleaning", () => {
  assert.equal(cleanAnswer("A = {1, 2}, ∫₀^1 x dx, 3 * 4 * 5, x_1"), "A = {1, 2}, ∫₀^1 x dx, 3 * 4 * 5, x_1");
  assert.equal(cleanAnswer("\\(\\frac{1}{2} \\cdot \\pi\\)"), "(1)/(2) · π");
});
