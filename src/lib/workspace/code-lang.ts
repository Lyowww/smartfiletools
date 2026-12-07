/** Maps file extensions to CodeMirror language loaders (lazy, so only the needed grammar is downloaded). */
import type { Extension } from "@codemirror/state";

type Loader = () => Promise<Extension>;

const L: Record<string, Loader> = {
  json: async () => (await import("@codemirror/lang-json")).json(),
  jsonc: async () => (await import("@codemirror/lang-json")).json(),
  xml: async () => (await import("@codemirror/lang-xml")).xml(),
  svg: async () => (await import("@codemirror/lang-xml")).xml(),
  yaml: async () => (await import("@codemirror/lang-yaml")).yaml(),
  yml: async () => (await import("@codemirror/lang-yaml")).yaml(),
  md: async () => (await import("@codemirror/lang-markdown")).markdown(),
  html: async () => (await import("@codemirror/lang-html")).html(),
  htm: async () => (await import("@codemirror/lang-html")).html(),
  css: async () => (await import("@codemirror/lang-css")).css(),
  js: async () => (await import("@codemirror/lang-javascript")).javascript(),
  mjs: async () => (await import("@codemirror/lang-javascript")).javascript(),
  jsx: async () =>
    (await import("@codemirror/lang-javascript")).javascript({ jsx: true }),
  ts: async () =>
    (await import("@codemirror/lang-javascript")).javascript({
      typescript: true,
    }),
  tsx: async () =>
    (await import("@codemirror/lang-javascript")).javascript({
      typescript: true,
      jsx: true,
    }),
  py: async () => (await import("@codemirror/lang-python")).python(),
  sql: async () => (await import("@codemirror/lang-sql")).sql(),
  php: async () => (await import("@codemirror/lang-php")).php(),
  java: async () => (await import("@codemirror/lang-java")).java(),
  c: async () => (await import("@codemirror/lang-cpp")).cpp(),
  h: async () => (await import("@codemirror/lang-cpp")).cpp(),
  cpp: async () => (await import("@codemirror/lang-cpp")).cpp(),
  rs: async () => (await import("@codemirror/lang-rust")).rust(),
  go: async () => (await import("@codemirror/lang-go")).go(),
};

export const CODE_EXTS = [
  ...Object.keys(L),
  "txt",
  "log",
  "srt",
  "vtt",
  "sh",
  "bash",
  "env",
  "ini",
  "toml",
  "cs",
  "rb",
  "kt",
  "swift",
  "dart",
  "scss",
  "conf",
  "cfg",
];

export const languageFor = (ext: string): Loader | null => L[ext] ?? null;

/* ── validation / formatting helpers (pure, testable) ───────────────── */

export interface Problem {
  from: number;
  to: number;
  message: string;
}

/** Offset of a line/column (1-based) inside text. */
export function offsetOf(text: string, line: number, col: number): number {
  let off = 0;
  for (let i = 1; i < line; i++) {
    const n = text.indexOf("\n", off);
    if (n < 0) return text.length;
    off = n + 1;
  }
  return Math.min(text.length, off + Math.max(0, col - 1));
}

export function validateJson(text: string): Problem[] {
  if (!text.trim()) return [];
  try {
    JSON.parse(text);
    return [];
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Invalid JSON";
    const pos = /position (\d+)/.exec(msg);
    const lc = /line (\d+) column (\d+)/.exec(msg);
    const from = pos
      ? Number(pos[1])
      : lc
        ? offsetOf(text, Number(lc[1]), Number(lc[2]))
        : 0;
    return [
      {
        from: Math.min(from, text.length),
        to: Math.min(from + 1, text.length),
        message: msg,
      },
    ];
  }
}

export function validateXml(text: string): Problem[] {
  if (!text.trim()) return [];
  const doc = new DOMParser().parseFromString(text, "application/xml");
  const err = doc.getElementsByTagName("parsererror")[0];
  if (!err) return [];
  const msg = (err.textContent ?? "Invalid XML").replace(/\s+/g, " ").trim();
  const m = /line (?:number )?(\d+)(?:,? column (?:number )?(\d+))?/i.exec(msg);
  const from = m ? offsetOf(text, Number(m[1]), Number(m[2] ?? 1)) : 0;
  return [
    { from, to: Math.min(from + 1, text.length), message: msg.slice(0, 200) },
  ];
}

export async function validateYaml(text: string): Promise<Problem[]> {
  if (!text.trim()) return [];
  const { parseDocument } = await import("yaml");
  const doc = parseDocument(text);
  return doc.errors.map((e) => ({
    from: e.pos[0],
    to: Math.max(e.pos[0] + 1, e.pos[1]),
    message: e.message.split("\n")[0]!,
  }));
}

export function formatJson(text: string, minify = false): string {
  const v = JSON.parse(text);
  return minify ? JSON.stringify(v) : JSON.stringify(v, null, 2) + "\n";
}

/** Pretty-prints well-formed XML with two-space indentation. */
export function formatXml(text: string): string {
  const doc = new DOMParser().parseFromString(text, "application/xml");
  if (doc.getElementsByTagName("parsererror")[0])
    throw new Error("Fix the XML errors before formatting.");
  const out: string[] = [];
  const esc = (s: string) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const attrs = (el: Element) =>
    [...el.attributes]
      .map(
        (a) =>
          ` ${a.name}="${a.value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")}"`,
      )
      .join("");
  const walk = (n: Node, depth: number) => {
    const pad = "  ".repeat(depth);
    if (n.nodeType === 1) {
      const el = n as Element;
      const kids = [...el.childNodes].filter(
        (c) => !(c.nodeType === 3 && !c.textContent!.trim()),
      );
      if (!kids.length) out.push(`${pad}<${el.tagName}${attrs(el)}/>`);
      else if (kids.length === 1 && kids[0]!.nodeType === 3)
        out.push(
          `${pad}<${el.tagName}${attrs(el)}>${esc(kids[0]!.textContent!.trim())}</${el.tagName}>`,
        );
      else {
        out.push(`${pad}<${el.tagName}${attrs(el)}>`);
        kids.forEach((k) => walk(k, depth + 1));
        out.push(`${pad}</${el.tagName}>`);
      }
    } else if (n.nodeType === 3) out.push(pad + esc(n.textContent!.trim()));
    else if (n.nodeType === 8) out.push(`${pad}<!--${n.textContent}-->`);
    else if (n.nodeType === 4) out.push(`${pad}<![CDATA[${n.textContent}]]>`);
  };
  const decl = /^\s*<\?xml[^>]*\?>/.exec(text)?.[0];
  if (decl) out.push(decl.trim());
  [...doc.childNodes].forEach((c) => walk(c, 0));
  return out.join("\n") + "\n";
}

export async function formatYaml(text: string): Promise<string> {
  const { parse, stringify } = await import("yaml");
  return stringify(parse(text));
}

export async function yamlToJson(text: string): Promise<string> {
  const { parse } = await import("yaml");
  return JSON.stringify(parse(text), null, 2) + "\n";
}

export async function jsonToYaml(text: string): Promise<string> {
  const { stringify } = await import("yaml");
  return stringify(JSON.parse(text));
}
