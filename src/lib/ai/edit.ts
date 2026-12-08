/**
 * The "tell the AI what to change" protocol shared by the server prompt and the editors.
 * Text-like files come back as find/replace blocks (or a full rewrite); sheets, slides and PDFs as JSON operations.
 */
import { hasMixedScript } from "@/lib/translate/prompt";

export const EDIT_KINDS = ["document", "website", "text", "sheet", "slides", "pdf"] as const;
export type EditKindAi = (typeof EDIT_KINDS)[number];

export class AiAnswerError extends Error {}

const CUT_OFF = "The AI answer was incomplete. Nothing was changed. Try a smaller request or select part of the file.";

/** Applies the model's answer to the original text. Either every change applies or none does. */
export function applyTextAnswer(answer: string, original: string): { text: string; note: string } {
  const note = answer.match(/@@NOTE\r?\n([\s\S]*?)\r?\n?@@END/)?.[1]?.trim() ?? "";
  const full = answer.match(/@@FULL\r?\n([\s\S]*?)\r?\n?@@END/);
  if (full) return { text: full[1]!, note };
  const blocks = [...answer.matchAll(/@@FIND\r?\n([\s\S]*?)\r?\n@@WITH\r?\n([\s\S]*?)@@END/g)];
  if (!blocks.length) {
    if (/@@(FIND|FULL)/.test(answer)) throw new AiAnswerError(CUT_OFF);
    if (note) return { text: original, note };
    throw new AiAnswerError("The AI didn't return a change. Try saying it differently.");
  }
  let text = original;
  for (const [, find, replacement] of blocks) {
    const next = replacement!.replace(/\r?\n$/, "");
    const at = text.indexOf(find!);
    if (at >= 0) text = text.slice(0, at) + next + text.slice(at + find!.length);
    else {
      // Models often change indentation; match again ignoring whitespace differences.
      const loose = new RegExp(find!.trim().split(/\s+/).map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("\\s*"));
      if (!find!.trim() || !loose.test(text)) throw new AiAnswerError("The AI referred to text that isn't in the file. Nothing was changed; try again.");
      text = text.replace(loose, () => next);
    }
  }
  return { text, note };
}

export type Op = { op: string; [key: string]: unknown };

export function parseOps(answer: string): { ops: Op[]; note: string } {
  const body = answer.slice(answer.indexOf("{"), answer.lastIndexOf("}") + 1);
  try {
    const data = JSON.parse(body) as { ops?: unknown; note?: unknown };
    const ops = Array.isArray(data.ops) ? data.ops.filter((o): o is Op => Boolean(o) && typeof (o as Op).op === "string") : [];
    return { ops: ops.slice(0, 500), note: typeof data.note === "string" ? data.note : "" };
  } catch {
    throw new AiAnswerError(CUT_OFF);
  }
}

/** Embedded pictures are swapped for short names so they don't use up the request. */
export function hideDataUrls(text: string): { text: string; restore: (s: string) => string } {
  const kept: string[] = [];
  const short = text.replace(/data:[\w/+.-]+;base64,[A-Za-z0-9+/=]{200,}/g, (url) => `sft-asset-${kept.push(url)}`);
  return { text: short, restore: (s) => s.replace(/sft-asset-(\d+)/g, (m, n) => kept[Number(n) - 1] ?? m) };
}

/** Whether the editor will be able to apply this answer, and it isn't visibly garbled. */
export function isUsableAnswer(kind: EditKindAi, answer: string, content: string): boolean {
  // Weaker models glue foreign letters into Armenian words.
  if (hasMixedScript(answer.replace(/\\[nrt]/g, " "), "Armenian") && !hasMixedScript(content, "Armenian")) return false;
  try {
    if (kind === "sheet" || kind === "slides" || kind === "pdf") parseOps(answer);
    else applyTextAnswer(answer, content);
    return true;
  } catch {
    return false;
  }
}
