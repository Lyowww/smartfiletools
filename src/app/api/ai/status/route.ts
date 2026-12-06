import { NextResponse } from "next/server";
import { aiStatus } from "@/lib/ai/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  return NextResponse.json(await aiStatus(req.headers), { headers: { "Cache-Control": "no-store" } });
}
