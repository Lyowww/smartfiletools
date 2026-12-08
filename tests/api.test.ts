import test from "node:test";
import assert from "node:assert/strict";
import JSZip from "jszip";
import { PDFDocument } from "pdf-lib";
import { codeSamples, samplePdf, sampleResponse, sampleXlsx } from "../src/lib/api/examples";
import { execute } from "../src/lib/api/execute";
import { authenticate, consume, createKey, MemoryKeyStore, NeonKeyStore } from "../src/lib/api/keys";
import { API_LIMITS } from "../src/lib/api/limits";
import { safeMarkdownToHtml } from "../src/lib/api/markdown";
import { handleMcpRequest } from "../src/lib/api/mcp";
import { openApi } from "../src/lib/api/openapi";
import { findOperation, OPERATIONS } from "../src/lib/api/operations";
import { handleApiRequest } from "../src/lib/api/rest";
import { devStrings } from "../src/i18n/developers";
import { paramsSchema } from "../src/lib/api/execute";

const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==", "base64");

async function keyed() {
  const store = new MemoryKeyStore();
  const key = await createKey(store, { name: "Test", email: "", address: "a" });
  return { store, key };
}

const fileFor = async (name: string) => ({ name, bytes: name.endsWith(".xlsx") ? await sampleXlsx() : name.match(/\.(png|jpg)$/) ? new Uint8Array(PNG) : await samplePdf() });

test("every operation's documented example runs", async () => {
  for (const op of OPERATIONS) {
    const files = await Promise.all((op.example.files ?? []).map(fileFor));
    const result = await execute(op, files, op.example.params ?? {}, API_LIMITS.maxResultBytes);
    assert.equal(result.type, op.returns, op.id);
    if (result.type === "file") assert.ok(result.bytes.byteLength > 100, op.id);
    assert.ok(codeSamples(op, "https://x.test").curl.includes(`/api/v1/${op.id}`));
    if (op.returns === "json") assert.ok(await sampleResponse(op), op.id);
  }
});

test("results are what the docs say", async () => {
  const pdf = await fileFor("a.pdf");
  const merged = await execute(findOperation("pdf/merge")!, [pdf, pdf], {}, API_LIMITS.maxResultBytes);
  assert.ok(merged.type === "file");
  assert.equal((await PDFDocument.load(merged.bytes)).getPageCount(), 4);

  const split = await execute(findOperation("pdf/split")!, [pdf], { ranges: "1,2" }, API_LIMITS.maxResultBytes);
  assert.ok(split.type === "file");
  assert.equal(Object.keys((await JSZip.loadAsync(split.bytes)).files).length, 2);

  const text = await execute(findOperation("pdf/text")!, [pdf], {}, API_LIMITS.maxResultBytes);
  assert.deepEqual(text.type === "json" && text.data.pages, ["Annual report", "Second page"]);

  const sheets = JSON.parse((await sampleResponse(findOperation("data/xlsx-to-json")!))!);
  assert.deepEqual(sheets.sheets[0].rows[1], ["Notebooks", "120", "60%"]);

  const cv = JSON.parse((await sampleResponse(findOperation("cv/parse")!))!);
  assert.equal(cv.cv.email, "anna@example.com");
  const match = JSON.parse((await sampleResponse(findOperation("cv/job-match")!))!);
  assert.ok(match.found.includes("react") && match.missing.includes("docker"));
});

test("bad input is refused with a code, not run", async () => {
  const pdf = await fileFor("a.pdf");
  const run = (id: string, files: Awaited<ReturnType<typeof fileFor>>[], params: Record<string, unknown>) => execute(findOperation(id)!, files, params, API_LIMITS.maxResultBytes);
  await assert.rejects(run("pdf/merge", [pdf], {}), { code: "bad_request" });
  await assert.rejects(run("pdf/rotate", [pdf], { angle: 45 }), { code: "bad_request" });
  await assert.rejects(run("pdf/rotate", [pdf], { angle: 90, extra: 1 }), { code: "bad_request" });
  await assert.rejects(run("pdf/extract", [pdf], { pages: "9" }), { code: "bad_request" });
  await assert.rejects(run("pdf/info", [{ name: "x.pdf", bytes: new TextEncoder().encode("hello") }], {}), { code: "invalid_file" });
  await assert.rejects(run("pdf/text", [{ name: "x.pdf", bytes: new TextEncoder().encode("hello") }], {}), { code: "invalid_file" });
  await assert.rejects(run("pdf/watermark", [pdf], { text: "Գաղտնի" }), { code: "unsupported_text" });
  await assert.rejects(run("data/xlsx-to-json", [pdf], {}), { code: "invalid_file" });
  await assert.rejects(run("data/csv-to-json", [], { text: `${",".repeat(2000)}\n1` }), { code: "payload_too_large" });
  await assert.rejects(run("cv/ats-check", [], {}), { code: "bad_request" });
});

test("Markdown from strangers can't carry scripts", () => {
  const html = safeMarkdownToHtml('<script>alert(1)</script>\n\n[a](javascript:alert(1)) [b](JaVa\tScript:x) ![c](data:text/html,x) <img src=x onerror=1>\n\n[ok](https://example.com "t\\"q")');
  assert.ok(!/<script|<img|href="javascript|data:text/i.test(html), html);
  assert.ok(html.includes('href="https://example.com"'));
});

test("keys are stored hashed, limited per minute and day, and can be revoked", async () => {
  const { store, key } = await keyed();
  assert.ok(!JSON.stringify(await store.list()).includes(key));
  const headers = new Headers({ authorization: `Bearer ${key}` });
  const hash = await authenticate(store, headers);
  const noon = Date.parse("2026-01-01T12:00:00Z");
  for (let i = 0; i < API_LIMITS.perMinute; i++) await consume(store, hash, noon);
  await assert.rejects(consume(store, hash, noon), { code: "rate_limited" });
  for (let i = 1; i < API_LIMITS.perDay / API_LIMITS.perMinute; i++) for (let j = 0; j < API_LIMITS.perMinute; j++) await consume(store, hash, noon + i * 60_000);
  await assert.rejects(consume(store, hash, noon + 3_600_000), { code: "daily_limit" });
  await consume(store, hash, noon + 86_400_000);
  await store.revoke(hash);
  await assert.rejects(authenticate(store, headers), { code: "invalid_key" });
  await assert.rejects(authenticate(store, new Headers()), { code: "missing_key" });
  for (let i = 1; i < API_LIMITS.keysPerAddressPerDay; i++) await createKey(store, { name: "More", email: "", address: "a" });
  await assert.rejects(createKey(store, { name: "More", email: "", address: "a" }), { code: "key_limit" });
});

test("the database store sends parameters, never keys, and reads its rows back", async () => {
  const seen: { text: string; params: unknown[] }[] = [];
  const store = new NeonKeyStore(async (text, params = []) => {
    seen.push({ text, params });
    if (text.startsWith("INSERT INTO sft_api_usage")) return [{ count: 3 }];
    if (text.startsWith("SELECT k.hash")) return [{ hash: "h", prefix: "sft_abc", name: "N", email: "", created: "2026-01-01", revoked: false, today: "7" }];
    return [];
  });
  const key = await createKey(store, { name: "N'); DROP TABLE x;--", email: "", address: "a" });
  assert.ok(seen.every((q) => !q.text.includes(key) && !q.params.includes(key) && !q.text.includes("DROP")));
  assert.equal((await store.list())[0]!.requestsToday, 7);
});

test("REST: multipart and JSON requests, rate limit headers, errors", async () => {
  const { store, key } = await keyed();
  const auth = { authorization: `Bearer ${key}` };
  const form = new FormData();
  form.append("file", new Blob([(await samplePdf()) as BlobPart]), "Հաշվետվություն.pdf");
  form.append("angle", "90");
  const res = await handleApiRequest(new Request("https://x.test", { method: "POST", headers: auth, body: form }), "pdf/rotate", store);
  assert.equal(res.status, 200);
  assert.equal(res.headers.get("content-type"), "application/pdf");
  assert.match(res.headers.get("content-disposition")!, /filename\*=UTF-8''%D5/);
  assert.equal(res.headers.get("x-ratelimit-remaining-minute"), String(API_LIMITS.perMinute - 1));
  assert.equal((await PDFDocument.load(await res.arrayBuffer())).getPage(0).getRotation().angle, 90);

  const post = (body: string, headers: Record<string, string> = auth, id = "data/csv-to-json") =>
    handleApiRequest(new Request("https://x.test", { method: "POST", headers: { "content-type": "application/json", ...headers }, body }), id, store);
  assert.deepEqual(await (await post('{"text":"a,b\\n1,2"}')).json(), { rows: [{ a: "1", b: "2" }] });
  assert.equal((await post("{}", {})).status, 401);
  assert.equal((await post("{")).status, 400);
  assert.equal((await post("{}", auth, "pdf/nope")).status, 404);
  const big = await post(JSON.stringify({ text: "a".repeat(API_LIMITS.maxRequestBytes) }));
  assert.equal(big.status, 413);
  assert.equal((await big.json()).error.code, "payload_too_large");
  assert.equal((await handleApiRequest(new Request("https://x.test", { method: "POST" }), "pdf/info", null)).status, 503);
});

test("MCP: handshake, tool list and tool calls", async () => {
  const { store, key } = await keyed();
  const call = (message: unknown, headers: Record<string, string> = {}) =>
    handleMcpRequest(new Request("https://x.test/api/mcp", { method: "POST", headers: { authorization: `Bearer ${key}`, "content-type": "application/json", ...headers }, body: JSON.stringify(message) }), "https://x.test", store);
  const rpc = async (method: string, params?: unknown) => (await (await call({ jsonrpc: "2.0", id: 1, method, params })).json()).result;

  assert.equal((await rpc("initialize", { protocolVersion: "2025-06-18" })).protocolVersion, "2025-06-18");
  assert.equal((await call({ jsonrpc: "2.0", method: "notifications/initialized" })).status, 202);
  const { tools } = await rpc("tools/list");
  assert.equal(tools.length, OPERATIONS.length);
  assert.ok(tools.find((t: { name: string }) => t.name === "pdf_merge").inputSchema.required.includes("files"));

  const data = Buffer.from(await samplePdf()).toString("base64");
  const rotated = await rpc("tools/call", { name: "pdf_rotate", arguments: { angle: 180, files: [{ name: "a.pdf", data }] } });
  assert.equal((await PDFDocument.load(Buffer.from(rotated.content[1].resource.blob, "base64"))).getPageCount(), 2);
  assert.equal((await rpc("tools/call", { name: "csv_to_json", arguments: { text: "a\n1" } })).structuredContent.rows[0].a, "1");
  const failed = await rpc("tools/call", { name: "pdf_rotate", arguments: {} });
  assert.ok(failed.isError && failed.content[0].text.startsWith("bad_request"));

  assert.equal((await call({ jsonrpc: "2.0", id: 1, method: "ping" }, { origin: "https://evil.test" })).status, 403);
  assert.equal((await call({ jsonrpc: "2.0", id: 1, method: "ping" }, { authorization: "Bearer nope" })).status, 401);
});

test("every operation and field is described in each language and in OpenAPI", () => {
  const spec = openApi("https://x.test");
  assert.equal(Object.keys(spec.paths).length, OPERATIONS.length);
  for (const locale of ["ru", "hy"] as const) {
    const { ops } = devStrings(locale);
    for (const op of OPERATIONS) {
      assert.ok(ops[op.id], `${locale} ${op.id}`);
      for (const field of Object.keys(paramsSchema(op).properties ?? {})) assert.ok(ops[`${op.id}.${field}`], `${locale} ${op.id}.${field}`);
    }
  }
});
