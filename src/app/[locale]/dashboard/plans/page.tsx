import type { Metadata } from "next";
import { PlansPage } from "@/components/tools/dashboard/plans";

export const metadata: Metadata = { title: "Plans", robots: { index: false } };

export default function Page() {
  return <PlansPage />;
}
