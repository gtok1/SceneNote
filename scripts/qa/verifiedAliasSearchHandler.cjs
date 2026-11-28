// Actual search-content handler/adapters in a Node VM; providers, auth and cache are synthetic.
// No Deno runtime, live provider, Supabase Auth/JWT/PostgREST or SQL/RLS claim is made here.
const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const { createSearchHarness } = require("./verifiedAliasSearchHarness.cjs");

const artifacts = process.env.SCENENOTE_ALIAS_HANDLER_ARTIFACTS || fs.mkdtempSync(path.join(os.tmpdir(), "scenenote-alias118-handler-"));
const reports = [];
const target = body => body.results?.find(row => row.external_source === "anilist" && row.external_id === "209499");
const aliasRows = harness => [...harness.cache.values()].filter(row => row.query_text?.startsWith("verified-title:"));
const lookups = harness => harness.fetchCalls.filter(call => call.lookup);

function scenario(name, run, options = {}) {
  test("118 handler " + name, { timeout: 20000 }, async () => {
    const harness = await createSearchHarness(options);
    const report = { name, passed: false, operatingRequests: 0, realAuthOrRls: false };
    try {
      await run(harness, report);
      assert.deepEqual(harness.unexpectedRequests, []);
      report.passed = true;
    } catch (error) {
      report.failure = { message: error.message, name: error.name };
      throw error;
    } finally {
      report.fetchCalls = harness.fetchCalls;
      report.cacheReads = harness.cacheReads;
      report.cacheWrites = harness.cacheWrites;
      report.unexpectedRequests = harness.unexpectedRequests;
      reports.push(report);
      harness.close();
    }
  });
}

after(() => {
  fs.mkdirSync(artifacts, { recursive: true });
  fs.writeFileSync(path.join(artifacts, "handler-cases.json"), JSON.stringify(reports, null, 2));
  fs.writeFileSync(path.join(artifacts, "handler-summary.json"), JSON.stringify({
    cases: reports.length, passed: reports.filter(item => item.passed).length, failed: reports.filter(item => !item.passed).length,
    providerRequests: reports.reduce((sum, item) => sum + item.fetchCalls.length, 0),
    directIdentityLookups: reports.reduce((sum, item) => sum + item.fetchCalls.filter(call => call.lookup).length, 0),
    unexpectedRequests: reports.reduce((sum, item) => sum + item.unexpectedRequests.length, 0),
    scope: "Actual handler/adapters in isolated Node VM; synthetic public-provider responses, authenticated-user stub and cache Map. No real network, Deno runtime, Supabase Auth/JWT/PostgREST or SQL/RLS verification."
  }, null, 2));
});

scenario("cold Korean query supplements exact TV anime beside unrelated cards", async (h, report) => {
  const { status, body } = await h.search("탱크체어");
  assert.equal(status, 200); assert.equal(body.partial, false);
  const anime = target(body); assert.ok(anime); assert.equal(anime.anime_format, "TV");
  assert.equal(anime.air_year, 2026); assert.equal(anime.title_primary, "TANK CHAIR");
  assert.ok(anime.match_titles.includes("탱크체어"));
  assert.equal(body.results.filter(row => row.external_source === "tmdb").length, 2);
  assert.deepEqual(lookups(h).map(call => [call.source, call.body.variables.id]), [["anilist", 209499]]);
  assert.equal(aliasRows(h).length, 1); assert.equal(body.normalizedQuery, "탱크체어");
  report.resultIds = body.results.map(row => [row.external_source, row.external_id, row.air_year]);
});

scenario("warm same-query cache makes no provider request", async (h, report) => {
  await h.search("탱크체어"); h.resetLogs();
  const { status, body } = await h.search("탱크체어");
  assert.equal(status, 200); assert.ok(target(body)); assert.equal(body.cached, true);
  assert.equal(h.fetchCalls.length, 0); assert.equal(lookups(h).length, 0);
  report.cached = body.cached;
});

scenario("spaced Korean shares the reviewed identity cache", async h => {
  await h.search("탱크체어"); h.resetLogs();
  const { status, body } = await h.search("탱크 체어");
  assert.equal(status, 200); assert.ok(target(body)); assert.equal(lookups(h).length, 0);
});

scenario("punctuation-normalized Korean still uses only exact reviewed mapping", async h => {
  const { status, body } = await h.search("탱크·체어");
  assert.equal(status, 200); assert.ok(target(body)); assert.equal(lookups(h).length, 1);
});

for (const query of ["Tank Chair", "TANK CHAIR-戦車椅子-"]) {
  scenario("provider indexed title needs no extra identity lookup: " + query, async h => {
    const { status, body } = await h.search(query);
    assert.equal(status, 200); assert.ok(target(body)); assert.equal(lookups(h).length, 0);
  });
}

scenario("unknown Korean does not invent transliteration or identity", async h => {
  const { status, body } = await h.search("확인되지 않은 한국어 제목");
  assert.equal(status, 200); assert.equal(target(body), undefined); assert.equal(lookups(h).length, 0);
});

scenario("alias lookup failure remains partial and can be explicitly retried", async (h, report) => {
  h.setLookupMode("anilist:209499", "503");
  const failed = await h.search("탱크체어");
  assert.equal(failed.status, 200); assert.equal(failed.body.partial, true);
  assert.ok(failed.body.failedSources.includes("anilist")); assert.equal(target(failed.body), undefined);
  assert.equal(failed.body.results.filter(row => row.external_source === "tmdb").length, 2);
  assert.equal(aliasRows(h).length, 0);
  h.setLookupMode("anilist:209499", "normal"); h.resetLogs();
  const recovered = await h.search("탱크체어");
  assert.equal(recovered.status, 200); assert.ok(target(recovered.body)); assert.equal(recovered.body.partial, false);
  assert.equal(lookups(h).length, 1); report.recovered = true;
});

for (const mode of ["manga", "movie", "wrong-year", "wrong-title", "wrong-id"]) {
  scenario("contradictory provider identity cannot expose or cache: " + mode, async h => {
    h.setLookupMode("anilist:209499", mode);
    const { status, body } = await h.search("탱크체어");
    assert.equal(status, 200); assert.equal(target(body), undefined);
    assert.equal(body.results.some(row => row.external_id === "157808" || row.external_id === "999999"), false);
    assert.equal(aliasRows(h).length, 0); assert.equal(lookups(h).length, 1);
  });
}

scenario("invalid positive alias cache is revalidated before reuse", async h => {
  await h.search("탱크체어");
  const row = aliasRows(h)[0]; row.response_json.result.external_id = "157808";
  h.resetLogs(); const { status, body } = await h.search("탱크체어");
  assert.equal(status, 200); assert.ok(target(body)); assert.equal(lookups(h).length, 1);
  assert.equal(body.results.some(item => item.external_id === "157808"), false);
});

scenario("expired alias cache does not pin an old response", async h => {
  await h.search("탱크체어"); aliasRows(h)[0].expires_at = "2000-01-01T00:00:00.000Z";
  h.resetLogs(); const { status, body } = await h.search("탱크체어");
  assert.equal(status, 200); assert.ok(target(body)); assert.equal(lookups(h).length, 1);
});

scenario("phase2-disabled Korean drama never enables TVmaze", async h => {
  const { status, body } = await h.search("100일의거짓말");
  assert.equal(status, 200); assert.equal(body.results.some(row => row.external_source === "tvmaze"), false);
  assert.equal(h.fetchCalls.some(call => call.source === "tvmaze"), false);
});

scenario("phase2-enabled joined Korean drama uses exact reviewed ID", async h => {
  // Existing spacing variants can already discover the show in ordinary TVmaze search.
  // Exercise the supplemental path when that primary provider search misses it entirely.
  h.setSearchMode("tvmaze", "empty");
  const { status, body } = await h.search("100일의거짓말");
  assert.equal(status, 200);
  const drama = body.results.find(row => row.external_source === "tvmaze" && row.external_id === "90249");
  assert.ok(drama); assert.equal(drama.title_primary, "100 Days of Deception");
  assert.ok(drama.match_titles.includes("100일의 거짓말"));
  assert.deepEqual(drama.origin_country, ["KR"]);
  assert.equal(lookups(h).filter(call => call.source === "tvmaze").length, 1);
}, { phase2: true });

scenario("official Japanese drama title preserves existing primary identity", async h => {
  const { status, body } = await h.search("kiDnap GAME");
  assert.equal(status, 200);
  const drama = body.results.find(row => row.external_source === "tvmaze" && row.external_id === "93090");
  assert.ok(drama); assert.equal(drama.title_primary, "kiDnap GAME");
  assert.equal(lookups(h).length, 0); assert.deepEqual(drama.origin_country, []);
}, { phase2: true });

scenario("localized new Rayearth does not copy localization onto old adaptation", async h => {
  const { status, body } = await h.search("마법기사 레이어스");
  assert.equal(status, 200);
  const rows = body.results.filter(row => row.external_source === "anilist");
  assert.deepEqual(rows.map(row => [row.external_id, row.air_year]), [["178868", 2026]]);
  assert.equal(lookups(h).length, 1);
});

scenario("ambiguous English title retains separate old and new releases", async h => {
  const { status, body } = await h.search("Magic Knight Rayearth");
  assert.equal(status, 200);
  const rows = body.results.filter(row => row.external_source === "anilist");
  assert.equal(rows.length, 2);
  assert.deepEqual(new Set(rows.map(row => row.external_id + ":" + row.air_year)), new Set(["435:1994", "178868:2026"]));
  assert.equal(lookups(h).length, 0);
});

scenario("anime filter marks unrelated dramas hidden without weakening category", async h => {
  const { status, body } = await h.search("탱크체어", { media_type: "anime" });
  assert.equal(status, 200); assert.equal(target(body).filter_match, true);
  assert.ok(body.results.filter(row => row.external_source === "tmdb").every(row => row.filter_match === false));
});

scenario("country mismatch never makes the verified anime satisfy a Korean filter", async h => {
  const { status, body } = await h.search("탱크체어", { media_type: "anime", countries: ["KR"] });
  assert.equal(status, 200); assert.equal(target(body).filter_match, false);
});

scenario("page two does not repeat the supplemental alias lookup", async h => {
  const { status, body } = await h.search("탱크체어", { page: 2 });
  assert.equal(status, 200); assert.equal(target(body), undefined); assert.equal(lookups(h).length, 0);
});

scenario("all providers failing returns the existing error contract", async h => {
  h.setProviderMode("tmdb", "503"); h.setProviderMode("anilist", "503");
  const { status, body } = await h.search("탱크체어");
  assert.equal(status, 503); assert.equal(body.error, "ALL_APIS_FAILED"); assert.equal(aliasRows(h).length, 0);
});

scenario("cache-write failure never suppresses a valid fresh identity", async h => {
  h.setCacheMode("write-fail");
  const { status, body } = await h.search("탱크체어");
  assert.equal(status, 200); assert.ok(target(body)); assert.equal(body.cached, false); assert.equal(aliasRows(h).length, 0);
});

if (process.env.SCENENOTE_ALIAS_BASELINE_ENTRY) {
  scenario("old cached unrelated results cannot pin the new alias correction", async (h, report) => {
    const baseline = await createSearchHarness({ entryPath: process.env.SCENENOTE_ALIAS_BASELINE_ENTRY });
    try {
      const old = await baseline.search("탱크체어");
      assert.equal(old.status, 200); assert.equal(target(old.body), undefined);
      assert.equal(old.body.results.length, 2);
      const fresh = await h.search("탱크체어");
      assert.equal(fresh.status, 200); assert.ok(target(fresh.body));
      const oldColdCalls = baseline.fetchCalls.length, newColdCalls = h.fetchCalls.length;
      h.clearCache(); h.resetLogs();
      for (const [key, value] of baseline.cache) h.cache.set(key, structuredClone(value));
      const corrected = await h.search("탱크체어");
      assert.equal(corrected.status, 200); assert.ok(target(corrected.body));
      assert.equal(corrected.body.results.length, 3);
      assert.equal(lookups(h).length, 1); assert.equal(h.fetchCalls.length, 1);
      h.resetLogs(); const warm = await h.search("탱크체어");
      assert.equal(warm.status, 200); assert.ok(target(warm.body)); assert.equal(warm.body.cached, true);
      assert.equal(h.fetchCalls.length, 0);
      report.syntheticComparison = {
        oldColdCalls, newColdCalls, difference: newColdCalls - oldColdCalls,
        oldResultCount: old.body.results.length, correctedResultCount: corrected.body.results.length,
        oldCacheUpgradeCalls: 1, oldCacheUpgradeIdentityLookups: 1, nextWarmCalls: 0,
        requestCountsAreSynthetic: true
      };
    } finally { baseline.close(); }
  });
}
