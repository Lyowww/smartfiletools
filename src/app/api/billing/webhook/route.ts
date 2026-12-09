import { NextResponse } from "next/server";
import { hostOf, polarFor } from "@/lib/billing/polar";
import { accessFromEvent, verifyWebhook } from "@/lib/billing/webhook";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Polar tells us here when someone pays, renews or cancels. Only a correctly signed request is believed. */
export async function POST(req: Request) {
  const cfg = polarFor(hostOf(req));
  if (!cfg) return new NextResponse("payments are off here", { status: 404 });
  const raw = await req.text();
  const ok = verifyWebhook(raw, { id: req.headers.get("webhook-id"), timestamp: req.headers.get("webhook-timestamp"), signature: req.headers.get("webhook-signature") }, cfg.webhookSecret);
  if (!ok) return new NextResponse("bad signature", { status: 403 });

  const admin = getSupabaseAdmin();
  if (!admin) return new NextResponse("not ready", { status: 503 });
  let event: { type?: string; timestamp?: string; data?: never };
  try {
    event = JSON.parse(raw);
  } catch {
    return new NextResponse("bad body", { status: 400 });
  }

  // Each delivery is handled once, even though Polar may send it several times.
  const id = req.headers.get("webhook-id") ?? "";
  const seen = await admin.from("billing_events").insert({ id, type: String(event.type ?? "").slice(0, 80) });
  if (seen.error) return seen.error.code === "23505" ? NextResponse.json({ ok: true, duplicate: true }) : new NextResponse("db", { status: 500 });

  const access = accessFromEvent(event);
  if (!access) return NextResponse.json({ ok: true, ignored: true });

  // A late, older event must not undo a newer one.
  const cur = await admin.from("subscriptions").select("event_at").eq("user_id", access.userId).maybeSingle();
  if (cur.data && new Date(cur.data.event_at).getTime() > new Date(access.eventAt).getTime()) return NextResponse.json({ ok: true, stale: true });

  const sub = await admin.from("subscriptions").upsert({
    user_id: access.userId,
    status: access.status,
    current_period_end: access.expiresAt,
    cancel_at_period_end: access.cancelAtPeriodEnd,
    event_at: access.eventAt,
    updated_at: new Date().toISOString(),
  });
  const prof = await admin.from("profiles").update({ plan: access.pro ? "pro" : "free", plan_expires_at: access.expiresAt }).eq("id", access.userId);
  if (sub.error || prof.error) {
    // Let Polar retry, and allow this event id to be processed again.
    await admin.from("billing_events").delete().eq("id", id);
    return new NextResponse("db", { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
