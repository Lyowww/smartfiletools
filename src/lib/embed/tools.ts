import { PDF_TOOLS, getTool, type ToolEntry } from "@/lib/seo/tools";

/**
 * Tools offered as embeddable widgets. All of them run in the visitor's browser; tools that call the AI are
 * left out, because its free daily allowance is shared with the website's own visitors.
 */
export const EMBED_TOOLS: readonly { slug: string; tool: ToolEntry }[] = [
  ...PDF_TOOLS.map((tool) => ({ slug: tool.pdfTool as string, tool })),
  { slug: "convert", tool: getTool("convert")! },
  { slug: "ocr", tool: getTool("image-to-text")! },
];
