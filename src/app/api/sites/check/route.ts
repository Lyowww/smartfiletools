import { NextResponse } from "next/server";
import { slugProblem } from "@/lib/sites/config";
import { requireUser } from "@/lib/sites/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Is this address free? GET /api/sites/check?slug=my-shop → { status: "free" | "taken" | "mine" | "invalid" | "reserved" } */
export async function GET(req: Request) {
  const a = await requireUser();
  if (a instanceof NextResponse) return a;
  const slug = (new URL(req.url).searchParams.get("slug") ?? "").trim().toLowerCase();
  const problem = slugProblem(slug);
  if (problem === "reserved") return NextResponse.json({ status: "reserved" });
  if (problem) return NextResponse.json({ status: "invalid" });
  // The service role sees offline sites of other people too, which must still count as taken.
  const reader = getSupabaseAdmin() ?? a.sb;
  const { data } = await reader.from("sites").select("user_id").eq("slug", slug).maybeSingle();
  if (!data) return NextResponse.json({ status: "free" });
  return NextResponse.json({ status: data.user_id === a.user.id ? "mine" : "taken" });
}
