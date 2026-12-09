import { createHmac, timingSafeEqual } from "node:crypto";

/** Standard Webhooks signature check, as Polar sends it. Pure (no I/O) so it can be tested. */
export function verifyWebhook(raw: string, headers: { id: string | null; timestamp: string | null; signature: string | null }, secret: string, nowSeconds = Math.floor(Date.now() / 1000)): boolean {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature || !secret) return false;
  const ts = Number(timestamp);
  if (!Number.isFinite(ts) || Math.abs(nowSeconds - ts) > 300) return false;

  // Newer endpoints use the base64 part of "whsec_…" as the key; older ones used the whole string as UTF-8.
  const keys: Buffer[] = [Buffer.from(secret, "utf8")];
  const b64 = secret.replace(/^whsec_/, "");
  if (/^[A-Za-z0-9+/=_-]+$/.test(b64)) keys.unshift(Buffer.from(b64, "base64"));

  const given = signature.split(" ").map((p) => p.split(",")[1] ?? "");
  const signed = `${id}.${timestamp}.${raw}`;
  return keys.some((key) => {
    const expected = createHmac("sha256", key).update(signed).digest("base64");
    return given.some((g) => g.length === expected.length && timingSafeEqual(Buffer.from(g), Buffer.from(expected)));
  });
}

export type Access = { userId: string; pro: boolean; expiresAt: string | null; status: string; cancelAtPeriodEnd: boolean; eventAt: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY = 86_400_000;

interface SubscriptionData {
  status?: string;
  current_period_end?: string | null;
  cancel_at_period_end?: boolean;
  ended_at?: string | null;
  modified_at?: string | null;
  customer?: { external_id?: string | null } | null;
  metadata?: Record<string, unknown> | null;
}

/**
 * What a subscription event means for the person's access. Returns null for events we don't act on.
 * Cancelling keeps Pro until the paid period ends (Polar sends "revoked" after that).
 */
export function accessFromEvent(event: { type?: string; timestamp?: string; data?: SubscriptionData }, now = Date.now()): Access | null {
  if (!event.type?.startsWith("subscription.") || !event.data) return null;
  const d = event.data;
  const userId = d.customer?.external_id ?? (typeof d.metadata?.user_id === "string" ? d.metadata.user_id : null);
  if (!userId || !UUID.test(userId)) return null;

  const status = d.status ?? "unknown";
  const eventAt = new Date(d.modified_at ?? event.timestamp ?? now).toISOString();
  const end = d.current_period_end ? new Date(d.current_period_end).getTime() : NaN;
  const live = status === "active" || status === "trialing" || status === "past_due";
  const revoked = event.type === "subscription.revoked" || status === "canceled" || status === "unpaid" || status === "incomplete_expired";

  // A day of grace so a renewal that is a few minutes late never switches Pro off in between.
  const paidUntil = Number.isFinite(end) ? end + DAY : now + 33 * DAY;
  if (live && !revoked) return { userId, pro: true, expiresAt: new Date(paidUntil).toISOString(), status, cancelAtPeriodEnd: Boolean(d.cancel_at_period_end), eventAt };
  // Cancelled but still inside the paid period: keep access until it ends.
  if (status === "canceled" && event.type !== "subscription.revoked" && Number.isFinite(end) && end > now) {
    return { userId, pro: true, expiresAt: new Date(end).toISOString(), status, cancelAtPeriodEnd: true, eventAt };
  }
  return { userId, pro: false, expiresAt: null, status, cancelAtPeriodEnd: Boolean(d.cancel_at_period_end), eventAt };
}
