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

import { CODE_LENGTH, hashCode, newCode, sameHash } from "../src/lib/auth/otp-code";

test("codes are 4 digits, keep leading zeros and are stored only as a hash", () => {
  for (let i = 0; i < 200; i++) assert.match(newCode(), new RegExp(`^\\d{${CODE_LENGTH}}$`));
  assert.equal(CODE_LENGTH, 4);
  const h = hashCode("Me@Example.com", "0482", "secret");
  assert.equal(h, hashCode("me@example.com", "0482", "secret"));
  assert.notEqual(h, hashCode("me@example.com", "0483", "secret"));
  assert.notEqual(h, hashCode("me@example.com", "0482", "other"));
  assert.ok(sameHash(h, h) && !sameHash(h, hashCode("x@y.zz", "0482", "secret")));
  assert.ok(!h.includes("0482") || h.length === 64);
  assert.ok(otpMail("0482", "en").html.includes("0482"));
});
