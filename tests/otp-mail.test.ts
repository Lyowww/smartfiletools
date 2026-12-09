import assert from "node:assert/strict";
import test from "node:test";
import { EMAIL_SHAPE, otpAllowed, otpMail } from "../src/lib/auth/otp-mail";

test("the email carries just the code, in the visitor's language", () => {
  for (const l of ["en", "ru", "hy"] as const) {
    const m = otpMail("123456", l);
    assert.match(m.subject, /123456/);
    assert.ok(m.html.includes("123 456") && m.text.includes("123 456"), l);
    assert.doesNotMatch(m.html, /https?:\/\/|supabase/i, "no links and no provider branding");
  }
  assert.notEqual(otpMail("123456", "ru").subject, otpMail("123456", "en").subject);
});

test("addresses are shape-checked before anything is sent", () => {
  assert.ok(EMAIL_SHAPE.test("me@example.com"));
  assert.ok(!EMAIL_SHAPE.test("me@example"));
  assert.ok(!EMAIL_SHAPE.test("a b@example.com"));
});

test("code requests are limited per address and per visitor", () => {
  assert.equal(otpAllowed({ lastForEmailAgeSeconds: null, emailInHour: 0, ipInHour: 0 }), "ok");
  assert.equal(otpAllowed({ lastForEmailAgeSeconds: 5, emailInHour: 1, ipInHour: 1 }), "wait");
  assert.equal(otpAllowed({ lastForEmailAgeSeconds: 120, emailInHour: 6, ipInHour: 1 }), "limit");
  assert.equal(otpAllowed({ lastForEmailAgeSeconds: 120, emailInHour: 1, ipInHour: 25 }), "limit");
});
