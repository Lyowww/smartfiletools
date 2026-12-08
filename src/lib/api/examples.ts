/** Code samples and sample files for the docs, generated from each operation's example request. */
import { PDFDocument, StandardFonts } from "pdf-lib";
import { execute } from "./execute";
import { API_LIMITS } from "./limits";
import type { InputFile, Operation } from "./operations";

const shell = (s: string) => `'${s.replace(/'/g, `'\\''`)}'`;
const asField = (v: unknown) => (typeof v === "string" ? v : JSON.stringify(v));
const outputName = (op: Operation) => (op.id === "pdf/split" ? "parts.zip" : "result.pdf");

function python(value: unknown): string {
  if (value === true) return "True";
  if (value === false) return "False";
  if (value === null) return "None";
  if (Array.isArray(value)) return `[${value.map(python).join(", ")}]`;
  if (typeof value === "object") return `{${Object.entries(value as object).map(([k, v]) => `${JSON.stringify(k)}: ${python(v)}`).join(", ")}}`;
  return JSON.stringify(value);
}

export function codeSamples(op: Operation, siteUrl: string): { curl: string; javascript: string; python: string } {
  const url = `${siteUrl}/api/v1/${op.id}`;
  const files = op.example.files ?? [];
  const params = Object.entries(op.example.params ?? {});
  const binary = op.returns === "file";
  const out = outputName(op);
  const fail = "if (!res.ok) throw new Error((await res.json()).error.message);";
  const pyHead = `import os\nimport requests\n\nres = requests.post(\n    "${url}",\n    headers={"Authorization": f"Bearer {os.environ['SFT_KEY']}"},`;
  const pyTail = `)\nif not res.ok:\n    raise SystemExit(res.json()["error"]["message"])\n${binary ? `open("${out}", "wb").write(res.content)` : "print(res.json())"}`;
  const jsTail = binary ? `await writeFile("${out}", Buffer.from(await res.arrayBuffer()));` : "console.log(await res.json());";

  if (files.length) {
    const curl = [
      `curl ${url}`,
      `-H "Authorization: Bearer $SFT_KEY"`,
      ...files.map((f) => `-F "file=@${f}"`),
      ...params.map(([k, v]) => `--form-string ${shell(`${k}=${asField(v)}`)}`),
      ...(binary ? [`-o ${out}`] : []),
    ].join(" \\\n  ");
    const javascript = [
      `import { readFile${binary ? ", writeFile" : ""} } from "node:fs/promises";`,
      "",
      "const form = new FormData();",
      ...files.map((f) => `form.append("file", new Blob([await readFile("${f}")]), "${f}");`),
      ...params.map(([k, v]) => `form.append("${k}", ${JSON.stringify(asField(v))});`),
      "",
      `const res = await fetch("${url}", {\n  method: "POST",\n  headers: { Authorization: \`Bearer \${process.env.SFT_KEY}\` },\n  body: form,\n});`,
      fail,
      jsTail,
    ].join("\n");
    const data = params.length ? `\n    data={${params.map(([k, v]) => `"${k}": ${JSON.stringify(asField(v))}`).join(", ")}},` : "";
    const py = `${pyHead}\n    files=[${files.map((f) => `("file", open("${f}", "rb"))`).join(", ")}],${data}\n${pyTail}`;
    return { curl, javascript, python: py };
  }

  const body = Object.fromEntries(params);
  const curl = [`curl ${url}`, `-H "Authorization: Bearer $SFT_KEY"`, `-H "Content-Type: application/json"`, `--data-binary ${shell(JSON.stringify(body))}`].join(" \\\n  ");
  const javascript = [
    `const res = await fetch("${url}", {\n  method: "POST",\n  headers: { Authorization: \`Bearer \${process.env.SFT_KEY}\`, "Content-Type": "application/json" },\n  body: JSON.stringify(${JSON.stringify(body, null, 2).replace(/\n/g, "\n  ")}),\n});`,
    fail,
    jsTail,
  ].join("\n");
  return { curl, javascript, python: `${pyHead}\n    json=${python(body)},\n${pyTail}` };
}

export async function samplePdf(): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  for (const line of ["Annual report", "Second page"]) doc.addPage().drawText(line, { x: 60, y: 740, size: 18, font });
  doc.setTitle("Annual report");
  doc.setAuthor("Example LLC");
  doc.setProducer("Example");
  doc.setCreator("Example");
  doc.setCreationDate(new Date("2026-01-15T09:00:00Z"));
  doc.setModificationDate(new Date("2026-01-15T09:00:00Z"));
  return doc.save();
}

export async function sampleXlsx(): Promise<Uint8Array> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet("Sales");
  sheet.addRows([["Product", "Units", "Share"], ["Notebooks", 120, 0.6], ["Pens", 80, 0.4]]);
  sheet.getColumn(3).numFmt = "0%";
  return new Uint8Array(await wb.xlsx.writeBuffer());
}

/** The real answer to an operation's example request, so the docs can't show anything the API doesn't return. */
export async function sampleResponse(op: Operation): Promise<string | null> {
  if (op.returns !== "json") return null;
  const files: InputFile[] = [];
  for (const name of op.example.files ?? []) files.push({ name, bytes: name.endsWith(".xlsx") ? await sampleXlsx() : await samplePdf() });
  const result = await execute(op, files, op.example.params ?? {}, API_LIMITS.maxResultBytes);
  return result.type === "json" ? JSON.stringify(result.data, null, 2) : null;
}
