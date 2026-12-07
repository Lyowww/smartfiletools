import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { applyTheme, deckToPptx, makeShape, makeTable, newDeck, THEMES } from "../src/lib/workspace/deck";

test("new deck exports a valid PPTX with one slide part per slide", async () => {
  const deck = newDeck("Quarterly review");
  deck.slides[0]!.els.push(makeShape(deck.theme, "star", 100, 100, 120, 120), makeTable(deck.theme, 3, 2));
  deck.slides[0]!.notes = "Speaker note";
  const blob = await deckToPptx(deck);
  const zip = await JSZip.loadAsync(await blob.arrayBuffer());
  const slides = Object.keys(zip.files).filter((n) => /^ppt\/slides\/slide\d+\.xml$/.test(n));
  assert.equal(slides.length, deck.slides.length);
  const xml = await zip.file("ppt/slides/slide1.xml")!.async("string");
  assert.match(xml, /Quarterly review/);
  assert.match(xml, /star5/);
  assert.ok(Object.keys(zip.files).some((n) => n.startsWith("ppt/notesSlides/")));
});

test("changing the theme recolours slide backgrounds and text that used the old theme", () => {
  const deck = newDeck("T");
  const dark = THEMES.find((t) => t.name === "Dark")!;
  const next = applyTheme(deck, dark);
  assert.equal(next.slides[0]!.bg, dark.bg);
  const t = next.slides[0]!.els[0]!;
  assert.ok(t.type === "text" && t.style.color === dark.fg);
});
