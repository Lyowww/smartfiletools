import type { Metadata } from "next";
import { FilesPanel } from "@/components/tools/dashboard/files-panel";

export const metadata: Metadata = { title: "Cloud files", robots: { index: false } };

export default function Page() {
  return <FilesPanel />;
}
