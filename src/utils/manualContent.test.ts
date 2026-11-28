import assert from "node:assert/strict";
import test from "node:test";
import { filterManualContents, isManualContentId, parseManualEpisodeCount, validateManualContentInput, type ManualContent } from "./manualContent";

test("manual titles require explicit classification, bounded nonblank title and optional edition", () => {
  const input = { title: "직접 입력 작품", category: "anime" as const, edition: "" };
  assert.equal(validateManualContentInput(input), null);
  for (const title of ["", " \t\n ", "가".repeat(201)]) assert.ok(validateManualContentInput({ ...input, title }));
  assert.equal(validateManualContentInput({ ...input, title: "가".repeat(200) }), null);
  assert.equal(validateManualContentInput({ ...input, category: "drama", edition: "2026년판" }), null);
  assert.ok(validateManualContentInput({ ...input, category: "kdrama" as never }));
  assert.ok(validateManualContentInput({ ...input, edition: "가".repeat(81) }));
});

test("unknown manual progress differs from zero, and never accepts fractional, signed or overflowing counts", () => {
  assert.deepEqual(parseManualEpisodeCount("  "), { value: null, error: null });
  for (const [raw, value] of [["0", 0], [" 3 ", 3], ["9999", 9999]] as const) {
    assert.deepEqual(parseManualEpisodeCount(raw), { value, error: null });
  }
  for (const raw of ["-1", "1.5", "10000", "1e3", "+3", "3화", "NaN"]) assert.ok(parseManualEpisodeCount(raw).error);
});

test("manual direct routes accept only internal UUIDs, never paths or foreign URLs", () => {
  assert.equal(isManualContentId("11111111-1111-4111-8111-111111111111"), true);
  for (const input of [undefined, [], "", "../new", "https://outside.invalid", "not-a-uuid"]) assert.equal(isManualContentId(input), false);
});

test("manual library searches all supplied rows by title and explicit edition without merging same-title works", () => {
  const rows = ["1994", "2026"].map(edition => ({ title: "Sample 작품", edition } as ManualContent));
  assert.deepEqual(filterManualContents(rows, " SAMPLE "), rows);
  assert.deepEqual(filterManualContents(rows, "2026"), [rows[1]]);
  assert.deepEqual(filterManualContents(rows, ""), rows);
  assert.deepEqual(filterManualContents(rows, "없음"), []);
});

test("124: progress snapshots preserve unknown zero and recorded integer counts without changing the row", async () => {
  const { createManualProgressSnapshot } = await import("./manualContent");
  for (const [count, expected] of [[null, ""], [0, "0"], [3, "3"], [9999, "9999"]] as const) {
    const row = Object.freeze({ status: "watching" as const, watched_episode_count: count });
    assert.deepEqual(createManualProgressSnapshot(row), { status: "watching", count: expected });
    assert.equal(row.watched_episode_count, count);
  }
});

test("124: refreshed progress updates clean fields and preserves either independently edited field", async () => {
  const { createManualProgressSnapshot, rebaseManualProgressDraft } = await import("./manualContent");
  const previous = Object.freeze(createManualProgressSnapshot({ status: "wishlist", watched_episode_count: 3 }));
  const next = Object.freeze(createManualProgressSnapshot({ status: "completed", watched_episode_count: 7 }));
  assert.deepEqual(rebaseManualProgressDraft({ ...previous }, previous, next), next);
  assert.deepEqual(rebaseManualProgressDraft({ ...previous, status: "watching" }, previous, next), {
    status: "watching", count: "7"
  });
  assert.deepEqual(rebaseManualProgressDraft({ ...previous, count: "9" }, previous, next), {
    status: "completed", count: "9"
  });
  assert.deepEqual(previous, { status: "wishlist", count: "3" });
  assert.deepEqual(next, { status: "completed", count: "7" });
});

test("124: raw leading zeros whitespace and invalid count edits survive refetch until an explicit save", async () => {
  const { createManualProgressSnapshot, rebaseManualProgressDraft } = await import("./manualContent");
  const previous = createManualProgressSnapshot({ status: "wishlist", watched_episode_count: 3 });
  const next = createManualProgressSnapshot({ status: "watching", watched_episode_count: 7 });
  for (const count of ["003", " 3 ", "3a", "10000", ""]) {
    const current = Object.freeze({ ...previous, count });
    assert.deepEqual(rebaseManualProgressDraft(current, previous, next), { status: "watching", count });
    assert.equal(current.count, count);
  }
});

test("124: null and zero refetches remain distinct and do not erase a user-cleared count", async () => {
  const { createManualProgressSnapshot, rebaseManualProgressDraft } = await import("./manualContent");
  const unknown = createManualProgressSnapshot({ status: "watching", watched_episode_count: null });
  const zero = createManualProgressSnapshot({ status: "watching", watched_episode_count: 0 });
  assert.deepEqual(rebaseManualProgressDraft({ ...unknown }, unknown, zero), zero);
  assert.deepEqual(rebaseManualProgressDraft({ ...zero }, zero, unknown), unknown);
  const next = createManualProgressSnapshot({ status: "completed", watched_episode_count: 7 });
  assert.deepEqual(rebaseManualProgressDraft({ ...zero, count: "" }, zero, next), {
    status: "completed", count: ""
  });
});

test("124: two-step rebasing retains an acknowledged save over unchanged lagging source then accepts fresh clean fields", async () => {
  const { createManualProgressSnapshot, rebaseManualProgressDraft } = await import("./manualContent");
  const previousSource = createManualProgressSnapshot({ status: "wishlist", watched_episode_count: 3 });
  const acknowledged = createManualProgressSnapshot({ status: "watching", watched_episode_count: 9 });
  const laggingSource = { ...previousSource };
  const baselineAfterAck = rebaseManualProgressDraft(laggingSource, previousSource, acknowledged);
  assert.deepEqual(baselineAfterAck, acknowledged);
  assert.deepEqual(rebaseManualProgressDraft({ ...acknowledged }, acknowledged, baselineAfterAck), acknowledged);
  const freshSource = createManualProgressSnapshot({ status: "completed", watched_episode_count: 10 });
  const freshBaseline = rebaseManualProgressDraft(freshSource, laggingSource, baselineAfterAck);
  assert.deepEqual(freshBaseline, freshSource);
  assert.deepEqual(rebaseManualProgressDraft({ ...acknowledged, count: "11" }, baselineAfterAck, freshBaseline), {
    status: "completed", count: "11"
  });
  assert.deepEqual(previousSource, { status: "wishlist", count: "3" });
  assert.deepEqual(acknowledged, { status: "watching", count: "9" });
});
