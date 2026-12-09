import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import test from "node:test";
import { accessFromEvent, verifyWebhook } from "../src/lib/billing/webhook";

const NOW = Date.parse("2026-12-10T12:00:00Z");
const USER = "0bf61301-d4e6-41d3-babd-18ef9a76090e";
const sign = (key: Buffer, id: string, ts: string, body: string) => `v1,${createHmac("sha256", key).update(`${id}.${ts}.${body}`).digest("base64")}`;

test("a correctly signed webhook is accepted, with either key style", () => {
  const body = '{"type":"subscription.active"}';
  const ts = String(Math.floor(NOW / 1000));
  const secretB64 = Buffer.from("super-secret-bytes").toString("base64");
  const secret = `whsec_${secretB64}`;
  const h = (signature: string) => ({ id: "evt_1", timestamp: ts, signature });
  assert.ok(verifyWebhook(body, h(sign(Buffer.from("super-secret-bytes"), "evt_1", ts, body)), secret, NOW / 1000));
  assert.ok(verifyWebhook(body, h(sign(Buffer.from(secret), "evt_1", ts, body)), secret, NOW / 1000), "legacy: whole string as key");
  assert.ok(verifyWebhook(body, h(`v1,bogus ${sign(Buffer.from("super-secret-bytes"), "evt_1", ts, body)}`), secret, NOW / 1000), "several signatures");
});

test("forged, altered, stale or unsigned webhooks are refused", () => {
  const body = '{"type":"subscription.active"}';
  const ts = String(Math.floor(NOW / 1000));
  const secret = `whsec_${Buffer.from("k").toString("base64")}`;
  const good = sign(Buffer.from("k"), "evt_1", ts, body);
  assert.ok(!verifyWebhook(body + " ", { id: "evt_1", timestamp: ts, signature: good }, secret, NOW / 1000), "body changed");
  assert.ok(!verifyWebhook(body, { id: "evt_2", timestamp: ts, signature: good }, secret, NOW / 1000), "id changed");
  assert.ok(!verifyWebhook(body, { id: "evt_1", timestamp: ts, signature: sign(Buffer.from("other"), "evt_1", ts, body) }, secret, NOW / 1000), "wrong key");
  assert.ok(!verifyWebhook(body, { id: "evt_1", timestamp: ts, signature: good }, secret, NOW / 1000 + 3600), "replayed an hour later");
  assert.ok(!verifyWebhook(body, { id: null, timestamp: ts, signature: good }, secret, NOW / 1000), "missing id");
  assert.ok(!verifyWebhook(body, { id: "evt_1", timestamp: ts, signature: good }, "", NOW / 1000), "no secret configured");
});

const ev = (type: string, data: object) => ({ type, timestamp: "2026-12-10T11:59:00Z", data: { customer: { external_id: USER }, ...data } });

test("an active subscription gives Pro until the end of the paid period, plus a day of grace", () => {
  const a = accessFromEvent(ev("subscription.active", { status: "active", current_period_end: "2027-01-10T00:00:00Z" }), NOW);
  assert.equal(a?.pro, true);
  assert.equal(a?.userId, USER);
  assert.equal(a?.expiresAt, "2027-01-11T00:00:00.000Z");
});

test("cancelling keeps Pro until the paid period ends, and revoking ends it", () => {
  const cancelled = accessFromEvent(ev("subscription.canceled", { status: "active", cancel_at_period_end: true, current_period_end: "2027-01-10T00:00:00Z" }), NOW);
  assert.equal(cancelled?.pro, true);
  assert.equal(cancelled?.cancelAtPeriodEnd, true);
  const stillPaid = accessFromEvent(ev("subscription.updated", { status: "canceled", current_period_end: "2027-01-10T00:00:00Z" }), NOW);
  assert.equal(stillPaid?.pro, true, "canceled status inside the paid period");
  assert.equal(stillPaid?.expiresAt, "2027-01-10T00:00:00.000Z");
  const revoked = accessFromEvent(ev("subscription.revoked", { status: "canceled", current_period_end: "2027-01-10T00:00:00Z" }), NOW);
  assert.equal(revoked?.pro, false);
  assert.equal(revoked?.expiresAt, null);
});

test("a failed payment keeps access for now, an unpaid one removes it", () => {
  assert.equal(accessFromEvent(ev("subscription.past_due", { status: "past_due", current_period_end: "2026-12-10T00:00:00Z" }), NOW)?.pro, true);
  assert.equal(accessFromEvent(ev("subscription.updated", { status: "unpaid" }), NOW)?.pro, false);
});

test("events that name no valid account, or aren't about subscriptions, change nothing", () => {
  assert.equal(accessFromEvent({ type: "order.created", data: {} }, NOW), null);
  assert.equal(accessFromEvent({ type: "subscription.active", data: { status: "active", customer: { external_id: "not-a-uuid" } } }, NOW), null);
  assert.equal(accessFromEvent({ type: "subscription.active", data: { status: "active", customer: null, metadata: { user_id: USER } } }, NOW)?.userId, USER, "falls back to checkout metadata");
});
