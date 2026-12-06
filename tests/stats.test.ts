import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, it } from "node:test";
import { eventForTool, isStatEvent } from "../src/lib/stats/events";
import { applyBaseline, FileStatsStore, MemoryStatsStore } from "../src/lib/stats/store";

describe("usage counters", () => {
  it("maps tools to counters and rejects unknown events", () => {
    assert.equal(eventForTool("convert"), "conversion");
    assert.equal(eventForTool("pdf-merge"), "pdf");
    assert.equal(eventForTool("cv"), "cv");
    assert.equal(eventForTool("exam"), "ai");
    assert.equal(eventForTool("something-else"), null);
    assert.equal(isStatEvent("pdf"), true);
    assert.equal(isStatEvent("__proto__"), false);
  });
  it("counts in memory", async () => {
    const s = new MemoryStatsStore();
    await s.increment("cv");
    await s.increment("cv");
    const snap = await s.snapshot();
    assert.equal(snap.counts.cv, 2);
    assert.equal(snap.total, 2);
  });
  it("persists to a file and survives concurrent increments", async () => {
    const dir = await mkdtemp(path.join(tmpdir(), "sft-stats-"));
    try {
      const file = path.join(dir, "nested", "stats.json");
      const a = new FileStatsStore(file);
      await Promise.all(Array.from({ length: 25 }, () => a.increment("conversion")));
      const b = new FileStatsStore(file);
      const snap = await b.snapshot();
      assert.equal(snap.counts.conversion, 25);
      assert.equal(snap.total, 25);
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});

describe("owner baseline", () => {
  it("adds supplied figures to live counts and daily series", async () => {
    const s = new MemoryStatsStore();
    await s.increment("pdf");
    const snap = applyBaseline(await s.snapshot(), { STATS_BASELINE: '{"pdf":99,"cv":10}', STATS_BASELINE_DAILY: "[5,6,7]", STATS_SINCE: "2025-01-01" });
    assert.equal(snap.counts.pdf, 100);
    assert.equal(snap.counts.cv, 10);
    assert.equal(snap.total, 110);
    assert.equal(snap.daily.at(-1)!.count, 8);
    assert.equal(snap.daily.at(-3)!.count, 5);
    assert.equal(snap.since.slice(0, 10), "2025-01-01");
  });
  it("supports one daily series per counter", async () => {
    const snap = applyBaseline(await new MemoryStatsStore().snapshot(), { STATS_BASELINE_DAILY: '{"pdf":[1,2],"cv":[3]}' });
    assert.deepEqual(snap.series.pdf.slice(-2), [1, 2]);
    assert.equal(snap.series.cv.at(-1), 3);
    assert.equal(snap.daily.at(-1)!.count, 5);
    assert.equal(snap.daily.at(-2)!.count, 1);
  });
  it("ignores malformed values", async () => {
    const snap = applyBaseline(await new MemoryStatsStore().snapshot(), { STATS_BASELINE: "nope", STATS_BASELINE_DAILY: "{" });
    assert.equal(snap.total, 0);
  });
});
