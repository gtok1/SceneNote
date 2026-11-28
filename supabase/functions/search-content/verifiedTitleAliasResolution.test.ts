import assert from "node:assert/strict";
import test from "node:test";
import { resolveVerifiedTitleAliases } from "./verifiedTitleAliasResolution.ts";
import type { SearchResult } from "./adapters/types.ts";
import { VERIFIED_TITLE_ALIAS_RECORDS } from "./verifiedTitleAliasData.ts";

const reference = VERIFIED_TITLE_ALIAS_RECORDS.find(row => row.externalId === "209499")!;
const result = (): SearchResult => ({
  external_source: "anilist", external_id: reference.externalId, content_type: "anime",
  title_primary: reference.providerTitles[0]!, title_original: null, poster_url: null, overview: null,
  air_year: reference.year, has_seasons: true, episode_count: null, anime_format: "TV"
});
const request = (primaryResults: SearchResult[] = []) => ({ query: "탱크체어", page: 1, sources: ["anilist" as const], primaryResults });
function fixture(options: { cached?: unknown; fresh?: SearchResult | null; fail?: boolean; writeFails?: boolean } = {}) {
  const reads: string[] = [], writes: SearchResult[] = [], calls: string[] = [];
  return { reads, writes, calls, io: {
    deadlineMs: Date.now() + 10_000,
    read: async () => { reads.push("read"); return options.cached ?? null; },
    write: async (_: unknown, value: SearchResult) => { if (options.writeFails) throw new Error("cache offline"); writes.push(value); },
    lookup: async () => { calls.push("lookup"); if (options.fail) throw new Error("provider failed"); return options.fresh === undefined ? result() : options.fresh; }
  } };
}
test("unrelated primary cards cannot prevent an exact identity lookup", async () => {
  const f = fixture(); const unrelated = { ...result(), external_id: "991171", title_primary: "무관한 작품" };
  const value = await resolveVerifiedTitleAliases(request([unrelated]), f.io);
  assert.deepEqual(value.results.map(row => row.external_id), ["991171", "209499"]);
  assert.equal(value.lookupCount, 1); assert.equal(f.writes.length, 1);
  assert.ok(value.results[1]?.match_titles?.includes("탱크체어"));
});
test("existing verified primary identities need no extra cache or provider call", async () => {
  const f = fixture(); const original = result(); const value = await resolveVerifiedTitleAliases(request([original]), f.io);
  assert.equal(value.lookupCount, 0); assert.deepEqual(f.reads, []); assert.deepEqual(f.calls, []);
  assert.ok(value.results[0]?.match_titles?.includes("탱크체어"));
  assert.equal(value.results[0]?.title_primary, original.title_primary); assert.equal(original.match_titles, undefined);
});
test("positive identity cache works across whitespace aliases without a fresh lookup", async () => {
  const f = fixture({ cached: result() }); const value = await resolveVerifiedTitleAliases({ ...request(), query: "탱크 체어" }, f.io);
  assert.equal(value.cacheHits, 1); assert.equal(value.lookupCount, 0); assert.equal(value.results[0]?.external_id, "209499");
  assert.deepEqual(f.writes, []);
});
test("stale contradictory cache never substitutes a different media or year", async () => {
  for (const cached of [null, {}, "poison", { ...result(), external_id: "157808" }, { ...result(), anime_format: "MOVIE" }, { ...result(), air_year: 1994 }]) {
    const f = fixture({ cached }); const value = await resolveVerifiedTitleAliases(request(), f.io);
    assert.equal(value.lookupCount, 1); assert.equal(value.results[0]?.external_id, "209499");
  }
});
test("failed or absent identity lookups do not replace primary cards or enter a negative cache", async () => {
  for (const options of [{ fail: true }, { fresh: null }, { fresh: { ...result(), external_id: "157808" } }]) {
    const f = fixture(options); const primary = { ...result(), external_id: "999" };
    const value = await resolveVerifiedTitleAliases(request([primary]), f.io);
    assert.deepEqual(value.results, [primary]); assert.deepEqual(value.failedSources, ["anilist"]); assert.deepEqual(f.writes, []);
    await resolveVerifiedTitleAliases(request([primary]), f.io); assert.equal(f.calls.length, 2);
  }
});
test("optional cache errors preserve validated fresh results", async () => {
  const f = fixture({ writeFails: true }); f.io.read = async () => { throw new Error("cache offline"); };
  const value = await resolveVerifiedTitleAliases(request(), f.io);
  assert.equal(value.results[0]?.external_id, "209499"); assert.deepEqual(value.failedSources, []);
});
test("unknown aliases, inactive sources and later pages never create extra upstream calls", async () => {
  for (const input of [{ ...request(), query: "공식 별칭 미확인 합성 작품" }, { ...request(), page: 2 }, { ...request(), sources: [] }]) {
    const f = fixture(); const value = await resolveVerifiedTitleAliases(input, f.io);
    assert.equal(value.lookupCount, 0); assert.deepEqual(f.reads, []); assert.deepEqual(value.results, []);
  }
});
test("exhausted budget and an already-aborted request never start an upstream request", async () => {
  const controller = new AbortController(); controller.abort();
  for (const override of [{ now: () => 0, deadlineMs: 1 }, { signal: controller.signal }]) {
    const f = fixture(); const value = await resolveVerifiedTitleAliases(request(), { ...f.io, ...override });
    assert.equal(value.lookupCount, 0); assert.deepEqual(value.failedSources, ["anilist"]); assert.deepEqual(f.writes, []);
  }
});
test("abort settles even a non-cooperating provider without caching a late response", async () => {
  const f = fixture(); const controller = new AbortController();
  const pending = resolveVerifiedTitleAliases(request(), { ...f.io, signal: controller.signal,
    lookup: async () => new Promise<SearchResult>(() => { controller.abort(); }) });
  const value = await pending; assert.deepEqual(value.failedSources, ["anilist"]); assert.deepEqual(f.writes, []);
});

test("the request budget settles a provider that never responds or cooperates with abort", { timeout: 2000 }, async () => {
  const f = fixture();
  const value = await resolveVerifiedTitleAliases(request(), { ...f.io, deadlineMs: Date.now() + 550,
    lookup: async () => new Promise<SearchResult>(() => {}) });
  assert.equal(value.lookupCount, 1); assert.deepEqual(value.failedSources, ["anilist"]); assert.deepEqual(f.writes, []);
});
