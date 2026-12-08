import test from "node:test";
import assert from "node:assert/strict";
import { moveItems } from "../src/lib/core/reorder";

const pages = [1, 2, 3, 4, 5];

test("one item moves to the drop position, forwards and backwards", () => {
  assert.deepEqual(moveItems(pages, [0], 3), [2, 3, 4, 1, 5]);
  assert.deepEqual(moveItems(pages, [4], 1), [1, 5, 2, 3, 4]);
});

test("several selected items move together and keep their order", () => {
  assert.deepEqual(moveItems(pages, [0, 2], 4), [2, 4, 5, 1, 3]);
  assert.deepEqual(moveItems(pages, [4, 3], 0), [4, 5, 1, 2, 3]);
});

test("dropping onto itself or outside changes nothing", () => {
  assert.deepEqual(moveItems(pages, [1, 2], 2), pages);
  assert.deepEqual(moveItems(pages, [1], 9), pages);
});
