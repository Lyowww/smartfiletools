import type { Metadata } from "next";
import { MySites } from "@/components/tools/sites/my-sites";

export const metadata: Metadata = { title: "Websites", robots: { index: false } };

export default function Page() {
  return <MySites />;
}
