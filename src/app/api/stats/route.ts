import { NextResponse } from "next/server";
import { MemoryRateLimiter } from "@/lib/security/rate-limit";
import { anonymousKey } from "@/lib/security/request";
import { isStatEvent } from "@/lib/stats/events";
import { applyBaseline, getStatsStore } from "@/lib/stats/store";

export const dynamic = "force-dynamic";

// Light abuse guard so the public counters can't be inflated from a single visitor.
const limiter = new MemoryRateLimiter(20, 60_000);

export async function GET() {
  try {
    return NextResponse.json(applyBaseline(await getStatsStore().snapshot()), { headers: { "Cache-Control": "public, max-age=60" } });
  } catch {
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}

export async function POST(req: Request) {
  const key = anonymousKey(req.headers, process.env.ANON_KEY_SALT);
  if (!(await limiter.hit(key)).allowed) return NextResponse.json({ ok: false }, { status: 429 });
  const body = (await req.json().catch(() => null)) as { event?: unknown } | null;
  if (!body || !isStatEvent(body.event)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    await getStatsStore().increment(body.event);
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
