/** Reads the model's solution ("TYPE: …", then one block per question after a "---" line) for display. */

export interface SolutionBlock {
  title: string | null;
  answer: string | null;
  rest: string;
}

/** Plain text only: drops tags, markdown marks and LaTeX, without touching braces or symbols that are maths. */
export function cleanAnswer(raw: string): string {
  const latex = /\\(\(|\[|frac|sqrt|int|sum|cdot|times|text)/.test(raw);
  let text = raw
    .replace(/<\/?(?:b|i|u|p|br|div|span|sup|sub|strong|em|answer|solution)\b[^>]*>/gi, "")
    .replace(/^#{1,6}\s*/gm, "")
    .replace(/\*\*(.*?)\*\*/g, "$1")
    .replace(/```[a-z]*\n?|`/gi, "")
    .replace(/^[ \t]*[-*]\s+(?=\S)/gm, "• ");
  if (latex) {
    text = text
      .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, "($1)/($2)")
      .replace(/\\(approx|times|cdot|div|leq|geq|neq|pi|int|sum|infty|sqrt|to)(?![a-z])/g, (_m, w: string) => ({ approx: "≈", times: "×", cdot: "·", div: "÷", leq: "≤", geq: "≥", neq: "≠", pi: "π", int: "∫", sum: "∑", infty: "∞", sqrt: "√", to: "→" })[w] ?? w)
      .replace(/\\([a-zA-Z]+)/g, "$1")
      .replace(/[{}]/g, "");
  }
  return text.replace(/[ \t]+$/gm, "").replace(/\n{3,}/g, "\n\n").trim();
}

const ANSWER_LINE = /^\s*(?:Answer|Պատասխան|Ответ)\s*:\s*/i;
const NEXT_SECTION = /^\s*(?:Why|Steps|Explanation)\s*:/i;

function parseBlock(chunk: string): SolutionBlock {
  const lines = chunk.split("\n");
  const at = lines.findIndex((l) => ANSWER_LINE.test(l));
  if (at < 0) return { title: null, answer: null, rest: chunk.trim() };
  // A long answer (an essay, a matching list) runs on until the explanation starts.
  let end = at + 1;
  while (end < lines.length && !NEXT_SECTION.test(lines[end]!)) end++;
  if (end === lines.length) end = at + 1;
  return {
    title: lines.slice(0, at).join("\n").trim() || null,
    answer: [lines[at]!.replace(ANSWER_LINE, ""), ...lines.slice(at + 1, end)].join("\n").trim() || null,
    rest: lines.slice(end).join("\n").trim(),
  };
}

export function parseSolution(raw: string): { type: string | null; blocks: SolutionBlock[] } {
  let text = cleanAnswer(raw);
  let type: string | null = null;
  const m = /^\s*TYPE\s*:\s*(.+)$/im.exec(text);
  if (m) {
    type = m[1]!.trim();
    text = text.slice(0, m.index) + text.slice(m.index + m[0].length);
  }
  const blocks = text
    .split(/^[ \t]*(?:-{3,}|—{3,})[ \t]*$/m)
    .map((c) => c.trim())
    .filter(Boolean)
    .map(parseBlock);
  return { type, blocks };
}
