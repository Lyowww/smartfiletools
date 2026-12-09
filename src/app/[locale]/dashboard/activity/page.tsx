import type { Metadata } from "next";
import { ActivityList } from "@/components/tools/dashboard/activity-list";

export const metadata: Metadata = { title: "Activity", robots: { index: false } };

export default function Page() {
  return <ActivityList />;
}
