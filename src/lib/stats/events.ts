/** Counter names + helpers. Kept free of Node APIs so client code can import it. */
export const STAT_EVENTS = ["conversion", "pdf", "cv", "ocr", "ai", "translate"] as const;
export type StatEvent = (typeof STAT_EVENTS)[number];

export const isStatEvent = (v: unknown): v is StatEvent => typeof v === "string" && (STAT_EVENTS as readonly string[]).includes(v);

/** Map the tool ids used by recordActivity to a counter. */
export function eventForTool(tool: string): StatEvent | null {
  if (tool === "convert") return "conversion";
  if (tool.startsWith("pdf")) return "pdf";
  if (tool === "cv") return "cv";
  if (tool === "ocr") return "ocr";
  if (tool === "translate") return "translate";
  if (tool === "ai" || tool === "exam") return "ai";
  return null;
}
