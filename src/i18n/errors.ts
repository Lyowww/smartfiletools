import { fmt } from "./dictionaries";
import type { Dict } from "./dictionaries";

type ErrKey = keyof Dict["app"]["err"];
type Rule = [RegExp, ErrKey, ((m: RegExpMatchArray) => Record<string, string | number>)?];

/**
 * Library code throws plain English messages (kept stable for tests and logs). The UI maps the known ones
 * to the visitor's language here and falls back to the original text for anything unrecognised.
 */
const RULES: Rule[] = [
  [/password-protected/, "encrypted"],
  [/couldn't be read as a PDF/, "invalidPdf"],
  [/at least two PDFs/, "mergeMin"],
  [/^Select at least one page/, "selectPage"],
  [/selected pages don't exist/, "pagesMissing"],
  [/every page exactly once/, "orderEvery"],
  [/^Nothing to split/, "nothingSplit"],
  [/^Enter watermark text/, "wmEmpty"],
  [/under 80 characters/, "wmLong"],
  [/Latin characters only/, "wmLatin"],
  [/^Add at least one image/, "noImage"],
  [/^One of the images couldn't/, "imgUnreadable"],
  [/^Enter at least one page or range/, "rangeEnter"],
  [/^The document has no pages/, "noPages"],
  [/^"(.*)" is not a valid range\.$/, "rangeBad", (m) => ({ p: m[1]! })],
  [/^"(.*)" is not a page number or range\.$/, "notPageNum", (m) => ({ p: m[1]! })],
  [/^"(.*)" is outside 1–(\d+)\.$/, "outside", (m) => ({ p: m[1]!, n: m[2]! })],
  [/^This file is empty/, "fileEmpty"],
  [/^File is (.+); the limit on your plan is (.+)\.$/, "fileTooLarge", (m) => ({ a: m[1]!, b: m[2]! })],
  [/^This file type isn't supported by this tool/, "unsupported"],
  [/doesn't look like plain text/, "notText"],
  [/content doesn't match its extension/, "extMismatch"],
  [/part of SmartFileTools Pro/, "planRequired"],
  [/^Your text is (.+) characters; your plan allows (.+) per request\.$/, "tooLong", (m) => ({ a: m[1]!, b: m[2]! })],
  [/^AI is at capacity/, "capacity"],
  [/^You've used today's free translation allowance/, "transDaily"],
  [/^Translation is at capacity/, "transCap"],
  [/^AI (isn't|is not) configured/, "aiNotConfigured"],
  [/^You're going a bit fast/, "rateLimited"],
  [/^Usage tracking is unavailable/, "usageUnavailable"],
  [/^Expected JSON/, "expectedJson"],
  [/^Request is too large/, "reqTooLarge"],
  [/^Invalid JSON/, "invalidJson"],
  [/^Invalid request/, "invalidRequest"],
  [/^Type a question about the text/, "askQuestion"],
  [/^The request was cancelled/, "cancelled"],
  [/^AI is temporarily unavailable/, "aiUnavailable"],
  [/^Today's free AI limit/, "aiDaily"],
  [/^AI models are busy/, "aiBusy"],
  [/^Couldn't reach the server/, "network"],
  [/^This doesn't look like an RTF/, "rtf"],
  [/^This file isn't valid JSON/, "jsonInvalid"],
  [/^JSON to CSV needs an array/, "jsonArray"],
  [/^This SVG couldn't be rendered/, "svgRender"],
  [/^This image couldn't be decoded/, "imgDecode"],
  [/^Your browser can't encode (.+) images\.$/, "cantEncode", (m) => ({ f: m[1]! })],
  [/^Canvas is not available/, "canvas"],
  [/^Could not read the image/, "readImage"],
  [/^This PDF has no selectable text/, "pdfScanned"],
  [/^Converting (.+) to (.+) isn't available\.$/, "notAvailable", (m) => ({ a: m[1]!, b: m[2]! })],
  [/^This JSON isn't a table .* can't become (.+)\.$/, "jsonTable", (m) => ({ f: m[1]! })],
  [/^Conversion not implemented/, "notImpl"],
  [/^This file is damaged or isn't a valid Office/, "officeDamaged"],
  [/^No worksheet found/, "noSheet"],
  [/^No slides found/, "noSlides"],
  [/^PDF rendering is only available/, "renderBrowser"],
  [/^Could not encode image/, "encodeImg"],
  [/^Something went wrong/, "generic"],
  [/^Add your full name/, "cvName"],
  [/^Add at least one way to contact/, "cvContact"],
  [/^Email looks invalid/, "cvEmail"],
  [/^A 2–3 sentence profile/, "cvSummary"],
  [/^Add at least one role/, "cvRole"],
  [/^Add achievements for “(.*)”\.$/, "cvAch", (m) => ({ x: m[1]! })],
  [/^List at least 3 relevant skills/, "cvSkills"],
];

export function localizeMessage(message: string, t: Dict): string {
  for (const [re, key, vars] of RULES) {
    const m = re.exec(message);
    if (m) return fmt(t.app.err[key], vars ? vars(m) : {});
  }
  return message;
}
