"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { PdfToolId } from "@/lib/seo/tools";

// Each page loads only the code of its own tool; the page is still rendered on the server, so the tool is visible at once.
const TOOLS: Record<PdfToolId, ComponentType> = {
  merge: dynamic(() => import("./merge-tool").then((m) => m.MergeTool)),
  split: dynamic(() => import("./page-tools").then((m) => m.SplitTool)),
  compress: dynamic(() => import("./page-tools").then((m) => m.CompressTool)),
  rotate: dynamic(() => import("./page-tools").then((m) => m.RotateTool)),
  reorder: dynamic(() => import("./render-tools").then((m) => m.ReorderTool)),
  watermark: dynamic(() => import("./page-tools").then((m) => m.WatermarkTool)),
  extract: dynamic(() => import("./page-tools").then((m) => m.ExtractTool)),
  "images-to-pdf": dynamic(() => import("./render-tools").then((m) => m.ImagesToPdfTool)),
  "pdf-to-images": dynamic(() => import("./render-tools").then((m) => m.PdfToImagesTool)),
  "pdf-to-text": dynamic(() => import("./render-tools").then((m) => m.PdfToTextTool)),
  metadata: dynamic(() => import("./page-tools").then((m) => m.MetadataTool)),
};

export function PdfTool({ id }: { id: PdfToolId }) {
  const Tool = TOOLS[id];
  return <Tool />;
}
