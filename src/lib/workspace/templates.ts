import { NEW_FILE_TYPES } from "./registry";

export type NewType = (typeof NEW_FILE_TYPES)[number];

/** Creates the initial content of a new, valid file of the given type. */
export async function makeNew(type: NewType, title: string): Promise<Blob> {
  switch (type) {
    case "txt":
      return new Blob([""], { type: "text/plain" });
    case "md":
      return new Blob([`# ${title}\n\n`], { type: "text/markdown" });
    case "json":
      return new Blob(["{\n  \n}\n"], { type: "application/json" });
    case "csv":
      return new Blob(["A,B,C\n,,\n,,\n"], { type: "text/csv" });
    case "html":
      return new Blob(
        [
          `<!doctype html>\n<html><head><meta charset="utf-8"><title>${title}</title></head><body>\n<h1>${title}</h1>\n<p></p>\n</body></html>\n`,
        ],
        { type: "text/html" },
      );
    case "docx":
      return (await import("@/lib/convert/html-tools")).htmlToDocx(
        `<h1>${title}</h1><p></p>`,
      );
    case "xlsx":
      return (await import("@/lib/convert/office-lite")).writeXlsx(
        Array.from({ length: 12 }, () => Array<string>(6).fill("")),
      );
    case "pptx":
      return (await import("@/lib/convert/browser")).pptxFromSlides([
        { title, lines: ["Click Edit to add content"] },
      ]);
  }
}
