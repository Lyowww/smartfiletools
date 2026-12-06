/**
 * Heuristic parser that turns OCR'd practice-test text into questions and answer choices.
 * Output is a draft: the UI requires the user to review and correct it.
 * Supports Latin (A–F), Armenian (Ա–Զ) and Cyrillic (А–Е) choice letters.
 */

export interface ParsedQuestion {
  id: string;
  number: number | null;
  text: string;
  choices: string[];
  /** Low when the parser had to guess (no choices found, very short text, etc.). */
  confidence: "ok" | "low";
}

const LATIN = "ABCDEF";
const ARMENIAN_UPPER = "ԱԲԳԴԵԶ";
const ARMENIAN_LOWER = "աբգդեզ";
const CYRILLIC = "АБВГДЕ";
const CYRILLIC_LOWER = "абвгде";

const CHOICE_LETTERS = `${LATIN}${LATIN.toLowerCase()}${ARMENIAN_UPPER}${ARMENIAN_LOWER}${CYRILLIC}${CYRILLIC_LOWER}`;

// "A)", "A.", "(A)", "A:" at a token boundary
const CHOICE_MARKER = new RegExp(`(?:^|\\s)\\(?([${CHOICE_LETTERS}])[\\).:](?=\\s|$)`, "gu");
const QUESTION_START = /^\s*(?:(?:Question|Q|Հարց|Вопрос)\s*)?(\d{1,3})\s*[.)]\s+(.*)$/iu;

function letterIndex(letter: string): number {
  for (const set of [LATIN, LATIN.toLowerCase(), ARMENIAN_UPPER, ARMENIAN_LOWER, CYRILLIC, CYRILLIC_LOWER]) {
    const i = set.indexOf(letter);
    if (i >= 0) return i;
  }
  return -1;
}

/** Split a line containing one or more choice markers into [prefix, choices[]]. */
export function splitChoices(line: string): { prefix: string; choices: { index: number; text: string }[] } {
  const marks: { index: number; start: number; end: number }[] = [];
  for (const m of line.matchAll(CHOICE_MARKER)) {
    const start = (m.index ?? 0) + (m[0].length - m[0].trimStart().length);
    marks.push({ index: letterIndex(m[1]!), start, end: (m.index ?? 0) + m[0].length });
  }
  // A sequence starts with "A)" anywhere, or with any letter at the start of the line (continuation such
  // as "C) … D) …"), and must then increase by one. This avoids matching "plan B." inside sentences.
  const seq: typeof marks = [];
  for (const mk of marks) {
    if (seq.length === 0) {
      if (mk.index === 0 || mk.start === 0) seq.push(mk);
    } else if (mk.index === seq[seq.length - 1]!.index + 1) {
      seq.push(mk);
    }
  }
  if (seq.length === 0) return { prefix: line, choices: [] };
  const choices = seq.map((mk, i) => ({
    index: mk.index,
    text: line.slice(mk.end, seq[i + 1]?.start ?? line.length).trim(),
  }));
  return { prefix: line.slice(0, seq[0]!.start).trim(), choices };
}

export function parseQuestions(raw: string): ParsedQuestion[] {
  const lines = raw
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const out: ParsedQuestion[] = [];
  let current: { number: number | null; text: string[]; choices: string[] } | null = null;

  const flush = () => {
    if (!current) return;
    const text = current.text.join(" ").trim();
    if (text || current.choices.length) {
      const choices = current.choices.map((c) => c.trim()).filter(Boolean);
      out.push({
        id: `q${out.length + 1}`,
        number: current.number,
        text,
        choices,
        confidence: choices.length >= 2 && text.length >= 8 ? "ok" : "low",
      });
    }
    current = null;
  };

  for (const line of lines) {
    const q = QUESTION_START.exec(line);
    if (q && !(current && current.choices.length === 0 && current.text.length === 0)) {
      flush();
      current = { number: Number(q[1]), text: [], choices: [] };
      const { prefix, choices } = splitChoices(q[2] ?? "");
      if (prefix) current.text.push(prefix);
      for (const c of choices) current.choices[c.index] = c.text;
      continue;
    }
    current ??= { number: null, text: [], choices: [] };
    const { prefix, choices } = splitChoices(line);
    if (choices.length > 0) {
      if (prefix) {
        if (current.choices.length === 0) current.text.push(prefix);
        else current.choices[current.choices.length - 1] += ` ${prefix}`;
      }
      for (const c of choices) current.choices[c.index] = c.text;
    } else if (current.choices.length > 0) {
      // Wrapped choice text continues on the next line.
      current.choices[current.choices.length - 1] += ` ${line}`;
    } else {
      current.text.push(line);
    }
  }
  flush();
  return out.map((q) => ({ ...q, choices: Array.from(q.choices, (c) => c ?? "") }));
}
