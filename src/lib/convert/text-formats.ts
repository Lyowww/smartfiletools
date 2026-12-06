/**
 * Pure text-format converters (no DOM): RTF→TXT, CSV↔JSON.
 */

/** Minimal RTF to plain-text conversion: handles groups, control words, \'hh and \uN escapes. */
export function rtfToText(rtf: string): string {
  if (!rtf.trimStart().startsWith("{\\rtf")) throw new Error("This doesn't look like an RTF file.");
  const SKIP_DESTINATIONS = new Set(["fonttbl", "colortbl", "stylesheet", "info", "pict", "header", "footer", "listtable", "listoverridetable", "generator", "themedata", "colorschememapping", "datastore", "latentstyles", "xmlnstbl", "rsidtbl"]);
  const out: string[] = [];
  const stack: { skip: boolean; uc: number }[] = [];
  let skip = false;
  let uc = 1;
  let pendingSkip = 0;
  let i = 0;
  while (i < rtf.length) {
    const ch = rtf[i]!;
    if (ch === "{") {
      stack.push({ skip, uc });
      i++;
      if (rtf.startsWith("\\*", i)) skip = true;
      continue;
    }
    if (ch === "}") {
      const prev = stack.pop();
      skip = prev?.skip ?? false;
      uc = prev?.uc ?? 1;
      i++;
      continue;
    }
    if (ch === "\\") {
      const next = rtf[i + 1];
      if (next === "\\" || next === "{" || next === "}") {
        if (!skip) out.push(next);
        i += 2;
        continue;
      }
      if (next === "'") {
        const hex = rtf.slice(i + 2, i + 4);
        if (pendingSkip > 0) pendingSkip--;
        else if (!skip) out.push(String.fromCharCode(parseInt(hex, 16)));
        i += 4;
        continue;
      }
      const m = /^\\([a-z]+)(-?\d+)? ?/i.exec(rtf.slice(i, i + 40));
      if (!m) {
        i += 2;
        continue;
      }
      const word = m[1]!;
      const param = m[2] !== undefined ? Number(m[2]) : undefined;
      i += m[0].length;
      if (SKIP_DESTINATIONS.has(word)) skip = true;
      else if (skip) continue;
      else if (word === "par" || word === "line" || word === "row") out.push("\n");
      else if (word === "tab" || word === "cell") out.push("\t");
      else if (word === "uc" && param !== undefined) uc = param;
      else if (word === "u" && param !== undefined) {
        out.push(String.fromCharCode(param < 0 ? param + 65536 : param));
        pendingSkip = uc;
      } else if (word === "emdash") out.push("—");
      else if (word === "endash") out.push("–");
      else if (word === "bullet") out.push("•");
      continue;
    }
    if (ch === "\r" || ch === "\n") {
      i++;
      continue;
    }
    if (pendingSkip > 0) {
      pendingSkip--;
      i++;
      continue;
    }
    if (!skip) out.push(ch);
    i++;
  }
  return out
    .join("")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** RFC 4180-style CSV parser (quotes, escaped quotes, CRLF, custom delimiter). */
export function parseCsv(input: string, delimiter = detectDelimiter(input)): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const text = input.replace(/^﻿/, "");
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]!;
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else quoted = false;
      } else field += ch;
      continue;
    }
    if (ch === '"' && field === "") quoted = true;
    else if (ch === delimiter) {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export function detectDelimiter(input: string): string {
  const firstLine = input.split(/\r?\n/, 1)[0] ?? "";
  const candidates = [",", ";", "\t", "|"];
  return candidates.map((d) => ({ d, n: firstLine.split(d).length })).sort((a, b) => b.n - a.n)[0]!.d;
}

export function csvToJson(input: string): string {
  const rows = parseCsv(input);
  if (rows.length === 0) return "[]";
  const header = rows[0]!.map((h, i) => h.trim() || `column_${i + 1}`);
  const objects = rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ""])));
  return JSON.stringify(objects, null, 2);
}

function csvCell(value: unknown): string {
  const s = value === null || value === undefined ? "" : typeof value === "object" ? JSON.stringify(value) : String(value);
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function jsonToCsv(input: string): string {
  let data: unknown;
  try {
    data = JSON.parse(input);
  } catch {
    throw new Error("This file isn't valid JSON.");
  }
  if (!Array.isArray(data) || data.some((r) => typeof r !== "object" || r === null || Array.isArray(r))) {
    throw new Error("JSON to CSV needs an array of objects, e.g. [{\"name\": \"…\"}].");
  }
  const rows = data as Record<string, unknown>[];
  const headers = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return [headers.map(csvCell).join(","), ...rows.map((r) => headers.map((h) => csvCell(r[h])).join(","))].join("\r\n");
}
