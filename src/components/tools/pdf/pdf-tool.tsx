"use client";

import type { ComponentType } from "react";
import type { PdfToolId } from "@/lib/seo/tools";
import { MergeTool } from "./merge-tool";
import { CompressTool, ExtractTool, MetadataTool, RotateTool, SplitTool, WatermarkTool } from "./page-tools";
import { ImagesToPdfTool, PdfToImagesTool, PdfToTextTool, ReorderTool } from "./render-tools";

const TOOLS: Record<PdfToolId, ComponentType> = {
  merge: MergeTool,
  split: SplitTool,
  compress: CompressTool,
  rotate: RotateTool,
  reorder: ReorderTool,
  watermark: WatermarkTool,
  extract: ExtractTool,
  "images-to-pdf": ImagesToPdfTool,
  "pdf-to-images": PdfToImagesTool,
  "pdf-to-text": PdfToTextTool,
  metadata: MetadataTool,
};

export function PdfTool({ id }: { id: PdfToolId }) {
  const Tool = TOOLS[id];
  return <Tool />;
}
