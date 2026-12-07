import type { Metadata } from "next";
import { WorkspaceBrowser } from "@/components/workspace/workspace-browser";

export const metadata: Metadata = {
  title: "My files",
  robots: { index: false, follow: false },
};

export default function WorkspacePage() {
  return <WorkspaceBrowser />;
}
