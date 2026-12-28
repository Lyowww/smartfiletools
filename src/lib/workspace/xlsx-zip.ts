/** Direct access to the parts of an .xlsx package, for what the spreadsheet library drops. */
import type JSZip from "jszip";

export type Rel = { id: string; type: string; target: string; external: boolean };
export type SheetPart = { name: string; path: string; rels: Rel[] };

export const unxml = (s: string) =>
  s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&");
export const xml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export const attrs = (tag: string): Record<string, string> =>
  Object.fromEntries([...tag.matchAll(/([\w:]+)\s*=\s*"([^"]*)"/g)].map((m) => [m[1]!, unxml(m[2]!)]));

/** Path of a relationship target, relative to the part that declares it. */
export function resolvePart(from: string, target: string): string {
  const parts = target.startsWith("/") ? target.slice(1).split("/") : [...from.split("/").slice(0, -1), ...target.split("/")];
  const out: string[] = [];
  for (const p of parts) {
    if (p === "..") out.pop();
    else if (p !== ".") out.push(p);
  }
  return out.join("/");
}

export const relsPath = (part: string) => part.replace(/([^/]+)$/, "_rels/$1.rels");

export async function readRels(zip: JSZip, part: string): Promise<Rel[]> {
  const text = (await zip.file(relsPath(part))?.async("string")) ?? "";
  return [...text.matchAll(/<Relationship\b[^>]*>/g)].map((m) => {
    const a = attrs(m[0]);
    return { id: a.Id ?? "", type: a.Type ?? "", target: a.Target ?? "", external: a.TargetMode === "External" };
  });
}

/** Worksheets in workbook order. */
export async function sheetParts(zip: JSZip): Promise<SheetPart[]> {
  const workbook = (await zip.file("xl/workbook.xml")?.async("string")) ?? "";
  const rels = await readRels(zip, "xl/workbook.xml");
  const out: SheetPart[] = [];
  for (const m of workbook.matchAll(/<(?:\w+:)?sheet\b[^>]*>/g)) {
    const a = attrs(m[0]);
    const target = rels.find((r) => r.id === a["r:id"])?.target;
    if (!target) continue;
    const path = resolvePart("xl/workbook.xml", target);
    out.push({ name: a.name ?? "", path, rels: await readRels(zip, path) });
  }
  return out;
}

/** Comments of one sheet, including those on otherwise empty cells. */
export async function readComments(zip: JSZip, sheet: SheetPart): Promise<{ ref: string; text: string }[]> {
  const rel = sheet.rels.find((r) => r.type.endsWith("/comments"));
  const body = rel ? await zip.file(resolvePart(sheet.path, rel.target))?.async("string") : undefined;
  return [...(body ?? "").matchAll(/<(?:\w+:)?comment\b([^>]*)>([\s\S]*?)<\/(?:\w+:)?comment>/g)].map((m) => ({
    ref: attrs(m[1]!).ref ?? "",
    text: [...m[2]!.matchAll(/<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g)].map((t) => unxml(t[1]!)).join(""),
  }));
}
