import assert from "node:assert/strict";
import test from "node:test";
import { classifyHost, cleanDomain, domainProblem, isApex, siteUrl, slugify, slugProblem } from "../src/lib/sites/config";

const ROOT = "smartfiletools.app";

test("slugify always produces a valid, allowed address", () => {
  assert.equal(slugify("My Café Shop.html"), "my-cafe-shop");
  assert.equal(slugify("  ---  "), "my-site");
  assert.equal(slugify("Ա"), "my-site");
  assert.equal(slugProblem(slugify("x".repeat(80))), null);
});

test("addresses are checked for length, characters and reserved words", () => {
  assert.equal(slugProblem("ab"), "short");
  assert.equal(slugProblem("a".repeat(41)), "long");
  assert.equal(slugProblem("-bad"), "chars");
  assert.equal(slugProblem("Bad"), "chars");
  assert.equal(slugProblem("www"), "reserved");
  assert.equal(slugProblem("my-shop"), null);
});

test("pasted domains are cleaned to a bare host", () => {
  assert.equal(cleanDomain(" https://WWW.Example.com:8080/path?x=1 "), "www.example.com");
  assert.equal(cleanDomain("example.com."), "example.com");
});

test("custom domains must be real names and not ours", () => {
  assert.equal(domainProblem("mybrand.com", ROOT), null);
  assert.equal(domainProblem("www.mybrand.co.uk", ROOT), null);
  assert.equal(domainProblem("localhost", ROOT), "ours");
  assert.equal(domainProblem("shop.smartfiletools.app", ROOT), "ours");
  assert.equal(domainProblem("smartfiletools.app", ROOT), "ours");
  assert.equal(domainProblem("foo.vercel.app", ROOT), "ours");
  assert.equal(domainProblem("10.0.0.1", ROOT), "ip");
  assert.equal(domainProblem("not a domain", ROOT), "invalid");
  assert.equal(domainProblem("-bad.com", ROOT), "invalid");
  assert.equal(domainProblem("single", ROOT), "invalid");
});

test("apex domains need A records, subdomains need a CNAME", () => {
  assert.ok(isApex("mybrand.com"));
  assert.ok(isApex("mybrand.co.uk"));
  assert.ok(!isApex("www.mybrand.com"));
  assert.ok(!isApex("shop.mybrand.co.uk"));
});

test("each request is routed to the app, a subdomain site or a custom domain", () => {
  assert.deepEqual(classifyHost("smartfiletools.app", ROOT), { type: "main" });
  assert.deepEqual(classifyHost("www.smartfiletools.app", ROOT), { type: "main" });
  assert.deepEqual(classifyHost("localhost:3000", ROOT), { type: "main" });
  assert.deepEqual(classifyHost("smartfiletools-git-x.vercel.app", ROOT), { type: "main" });
  assert.deepEqual(classifyHost("my-shop.smartfiletools.app", ROOT), { type: "subdomain", slug: "my-shop" });
  assert.deepEqual(classifyHost("a.b.smartfiletools.app", ROOT), { type: "main" });
  assert.deepEqual(classifyHost("my-shop.localhost:3000", ROOT), { type: "subdomain", slug: "my-shop" });
  assert.deepEqual(classifyHost("www.mybrand.com", ROOT), { type: "custom", host: "www.mybrand.com" });
  assert.deepEqual(classifyHost("app.example.org", ROOT, ["app.example.org"]), { type: "main" });
  assert.deepEqual(classifyHost(null, ROOT), { type: "main" });
});

test("site addresses use the sites domain, or localhost while developing", () => {
  assert.equal(siteUrl("my-shop", ROOT, "https://x.com"), "https://my-shop.smartfiletools.app");
  assert.equal(siteUrl("my-shop", "", "http://localhost:3000"), "http://my-shop.localhost:3000");
});
