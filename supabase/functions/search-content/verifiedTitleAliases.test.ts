import assert from "node:assert/strict";
import { it } from "node:test";

import { compactSearchText } from "./adapters/normalize.ts";
import { normalizeAniListItem } from "./adapters/anilist.ts";
import { normalizeTvmazeItem } from "./adapters/tvmaze.ts";
import type { SearchResult } from "./adapters/types.ts";
import { VERIFIED_TITLE_ALIAS_RECORDS } from "./verifiedTitleAliasData.ts";
import {
  appendVerifiedTitleAliases, getVerifiedTitleAliasTargets, isVerifiedTitleResult,
  verifiedTitleAliasCacheScope, type VerifiedTitleAlias
} from "./verifiedTitleAliases.ts";

const tank = VERIFIED_TITLE_ALIAS_RECORDS.find(item => item.externalId === "209499")!;
const rayNew = VERIFIED_TITLE_ALIAS_RECORDS.find(item => item.externalId === "178868")!;
const rayOld = VERIFIED_TITLE_ALIAS_RECORDS.find(item => item.externalId === "435")!;
const koreanDrama = VERIFIED_TITLE_ALIAS_RECORDS.find(item => item.externalId === "90249")!;
const kidnap = VERIFIED_TITLE_ALIAS_RECORDS.find(item => item.externalId === "93090")!;
const primarySources = ["anilist", "tmdb"] as const;
const ids = (items: readonly VerifiedTitleAlias[]) => items.map(item => item.externalId);
const resultFor = (reference = tank, changes: Record<string, unknown> = {}): SearchResult => ({
  external_source: reference.source, external_id: reference.externalId,
  content_type: reference.media === "anime-tv" ? "anime" : "other",
  title_primary: reference.providerTitles[0]!, title_original: null,
  poster_url: null, overview: null, air_year: reference.year, air_date: null, end_date: null,
  has_seasons: true, episode_count: null, genres: ["Action", "Romance", "Thriller"],
  ...(reference.source === "anilist" ? { anime_format: "TV" } : {}), ...changes
} as SearchResult);

it("118 alias matches the reviewed Korean Tank Chair title", () => {
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("탱크체어", primarySources, 1)), ["209499"]);
});
it("118 alias handles Korean spacing as deterministic normalization", () => {
  for (const query of ["탱크 체어", "  탱크   체어  ", "탱크·체어"]) {
    assert.deepEqual(ids(getVerifiedTitleAliasTargets(query, primarySources, 1)), ["209499"]);
  }
});
it("118 alias matches the actual English title with NFKC and case normalization", () => {
  for (const query of ["TANK CHAIR", "tank chair", "ＴＡＮＫ　ＣＨＡＩＲ", "TANK-CHAIR"]) {
    assert.deepEqual(ids(getVerifiedTitleAliasTargets(query, primarySources, 1)), ["209499"]);
  }
});
it("118 alias matches the actual native provider title", () => {
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("TANK CHAIR-戦車椅子-", primarySources, 1)), ["209499"]);
});
it("118 alias does not infer prefixes suffixes translations or composing text", () => {
  for (const query of ["", "  ", "---", "탱크", "체어", "탱크체어 2기", "タンクチェア", "납치 게임", "탱크ㅊ"]) {
    assert.deepEqual(getVerifiedTitleAliasTargets(query, ["anilist", "tvmaze"], 1), [], query);
  }
});
it("118 alias keeps TVmaze disabled when it is absent from active sources", () => {
  assert.deepEqual(getVerifiedTitleAliasTargets("100일의거짓말", primarySources, 1), []);
  assert.deepEqual(getVerifiedTitleAliasTargets("kiDnap GAME", primarySources, 1), []);
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("100일의거짓말", ["tvmaze"], 1)), ["90249"]);
});
it("118 alias runs on page one only and does not bypass source policy", () => {
  for (const page of [0, 2, 3, 1.5, NaN]) assert.deepEqual(getVerifiedTitleAliasTargets("탱크체어", primarySources, page), []);
  assert.deepEqual(getVerifiedTitleAliasTargets("탱크체어", ["tmdb", "kitsu"], 1), []);
});
it("118 alias deduplicates identities and caps an ambiguous exact alias at two targets", () => {
  const synthetic = ["101", "102", "103"].map(externalId => ({ ...tank, externalId, aliases: ["합성 공통 제목"] }));
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("합성공통제목", ["anilist"], 1, [synthetic[0]!, ...synthetic])), ["101", "102"]);
});
it("118 alias gives the reviewed Korean Rayearth title only to the 2026 adaptation", () => {
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("마법기사레이어스", primarySources, 1)), ["178868"]);
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("Magic Knight Rayearth", primarySources, 1)), ["435"]);
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("Magic Knight Rayearth (2026)", primarySources, 1)), ["178868"]);
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("魔法騎士レイアース", primarySources, 1)), ["435"]);
});
it("118 alias keeps unverified Korean Kidnap titles out of the seed", () => {
  assert.deepEqual(ids(getVerifiedTitleAliasTargets("kidnap game", ["tvmaze"], 1)), ["93090"]);
  assert.ok(![...kidnap.providerTitles, ...kidnap.aliases].some(title => /[가-힣]/.test(title)));
});
it("118 alias data carries official and provider provenance for exactly five reviewed identities", () => {
  assert.equal(VERIFIED_TITLE_ALIAS_RECORDS.length, 5);
  assert.deepEqual(new Set(VERIFIED_TITLE_ALIAS_RECORDS.map(item => item.externalId)), new Set(["209499", "178868", "435", "90249", "93090"]));
  for (const reference of VERIFIED_TITLE_ALIAS_RECORDS) {
    assert.ok(reference.evidence.length >= 2);
    assert.ok(reference.evidence.every(url => new URL(url).protocol === "https:"));
    assert.ok(Number.isFinite(Date.parse(reference.verifiedAt)));
    assert.ok(reference.evidence.some(url => url.includes(reference.source === "anilist" ? `anilist.co/anime/${reference.externalId}` : `tvmaze.com/shows/${reference.externalId}`)));
    assert.ok(isVerifiedTitleResult(resultFor(reference), reference));
  }
  assert.ok(![...rayOld.aliases, ...rayOld.providerTitles].some(title => /[가-힣]/.test(title)));
});
it("118 alias rejects incomplete or invalid reviewed mappings instead of guessing", () => {
  const invalid = [null, {}, { ...tank, evidence: [] }, { ...tank, evidence: ["http://official.fixture.invalid/"] },
    { ...tank, verifiedAt: "not-a-date" }, { ...tank, aliases: [""] }, { ...tank, providerTitles: [] },
    { ...tank, media: "drama-tv" }, { ...tank, externalId: "9007199254740992" }];
  for (const value of invalid) {
    const reference = value as VerifiedTitleAlias;
    assert.deepEqual(getVerifiedTitleAliasTargets("탱크체어", ["anilist"], 1, [reference]), []);
    assert.doesNotThrow(() => assert.equal(isVerifiedTitleResult(resultFor(), reference), false));
  }
});
it("118 verified result accepts the exact TV anime identity and actual provider title", () => {
  assert.equal(isVerifiedTitleResult(resultFor(), tank), true);
});
it("118 verified result can prove the provider title through the original title or supplied aliases", () => {
  assert.equal(isVerifiedTitleResult(resultFor(tank, { title_primary: "지역 표시", title_original: tank.providerTitles[2] }), tank), true);
  assert.equal(isVerifiedTitleResult(resultFor(tank, { title_primary: "지역 표시", match_titles: [tank.providerTitles[0]] }), tank), true);
});
it("118 verified aliases cannot prove their own provider identity without a provider title", () => {
  assert.equal(isVerifiedTitleResult(resultFor(tank, { title_primary: "탱크체어", title_original: null, match_titles: ["탱크체어"] }), tank), false);
  assert.equal(isVerifiedTitleResult(resultFor(tank, { title_primary: "TANK", title_original: null }), tank), false);
});
it("118 verified result rejects different providers IDs and manga identities", () => {
  for (const changes of [{ external_source: "kitsu" }, { external_id: "157808" }, { external_id: 209499 }, { external_id: "0209499" },
    { content_type: "manga", anime_format: "MANGA" }]) assert.equal(isVerifiedTitleResult(resultFor(tank, changes), tank), false);
});
it("118 verified result requires the confirmed year with no null or future inference", () => {
  for (const air_year of [null, undefined, "2026", 2027, 1994, NaN, Infinity]) {
    assert.equal(isVerifiedTitleResult(resultFor(tank, { air_year }), tank), false);
  }
});
it("118 verified TV anime rejects movies shorts web animation and missing format", () => {
  for (const anime_format of [undefined, null, "MOVIE", "TV_SHORT", "OVA", "ONA"]) {
    assert.equal(isVerifiedTitleResult(resultFor(tank, { anime_format }), tank), false);
  }
  assert.equal(isVerifiedTitleResult(resultFor(tank, { content_type: "movie", has_seasons: false }), tank), false);
});
it("118 verified drama permits actual Scripted-show genres without requiring a Drama tag or country inference", () => {
  const row = resultFor(koreanDrama, { genres: ["Action", "Romance", "Thriller"] });
  assert.equal(isVerifiedTitleResult(row, koreanDrama), true);
  assert.equal(row.origin_country, undefined);
  assert.equal(isVerifiedTitleResult(resultFor(kidnap, { genres: ["Comedy", "Crime", "Sports"] }), kidnap), true);
});
it("118 verified drama rejects explicit non-drama metadata and anime or movie categories", () => {
  for (const genre of ["Reality", "Talk", "News", "Documentary", "Game Show", "Variety", "예능"]) {
    assert.equal(isVerifiedTitleResult(resultFor(koreanDrama, { genres: [genre] }), koreanDrama), false, genre);
  }
  for (const content_type of ["anime", "movie", "manga"]) assert.equal(isVerifiedTitleResult(resultFor(koreanDrama, { content_type }), koreanDrama), false);
});
it("118 verified result fails safely for primitive array null and incomplete cache payloads", () => {
  for (const value of [null, undefined, [], true, "row", 42, {}, { results: [resultFor()] }]) {
    assert.doesNotThrow(() => assert.equal(isVerifiedTitleResult(value, tank), false));
  }
  for (const key of ["external_source", "external_id", "content_type", "title_primary", "title_original", "poster_url", "overview", "air_year", "has_seasons", "episode_count"]) {
    const value: Record<string, unknown> = { ...resultFor() }; delete value[key];
    assert.equal(isVerifiedTitleResult(value, tank), false, key);
  }
});
it("118 verified result rejects malformed nullable scalars and non-boolean season state", () => {
  for (const changes of [{ title_primary: " " }, { title_original: [] }, { poster_url: {} }, { overview: 4 },
    { episode_count: -1 }, { episode_count: 1.5 }, { has_seasons: "true" }, { has_seasons: false }, { air_date: 20261004 }]) {
    assert.doesNotThrow(() => assert.equal(isVerifiedTitleResult(resultFor(tank, changes), tank), false));
  }
});
it("118 verified result rejects malformed optional arrays flags and nested identities", () => {
  for (const changes of [{ genres: null }, { origin_country: "JP" }, { match_titles: [1] }, { matched_people: {} },
    { filter_match: "true" }, { anime_format: {} }, { original_language: null }, { season_number: 0 },
    { matched_via: "guessed" }, { equivalent_results: null }, { equivalent_results: [null] },
    { equivalent_results: [{ external_source: "manual", external_id: "1", content_type: "anime" }] }]) {
    assert.doesNotThrow(() => assert.equal(isVerifiedTitleResult(resultFor(tank, changes), tank), false));
  }
});
it("118 verified cache rows do not carry private ownership or registration state", () => {
  for (const key of ["user_id", "owner", "registered", "library", "content_id"]) {
    assert.equal(isVerifiedTitleResult(resultFor(tank, { [key]: "private" }), tank), false, key);
  }
});
it("118 verified cache rows reject all unknown fields including private notes tokens and undefined extras", () => {
  for (const key of ["memo", "notes", "access_token", "private_aliases", "opaque", "new_field"]) {
    for (const value of ["not public metadata", { secret: true }, undefined]) {
      assert.equal(isVerifiedTitleResult(resultFor(tank, { [key]: value }), tank), false, key);
    }
  }
});
it("118 verified cache rows reject unknown symbol and non-enumerable own fields", () => {
  const symbolRow = resultFor();
  Object.defineProperty(symbolRow, Symbol("private"), { value: "hidden" });
  assert.equal(isVerifiedTitleResult(symbolRow, tank), false);
  const hiddenRow = resultFor();
  Object.defineProperty(hiddenRow, "private_note", { value: undefined, enumerable: false });
  assert.equal(isVerifiedTitleResult(hiddenRow, tank), false);
});
it("118 equivalent identities admit only their four public fields even when extras are undefined", () => {
  const identity = { external_source: "tmdb", external_id: "42", content_type: "anime", season_number: undefined };
  assert.equal(isVerifiedTitleResult(resultFor(tank, { equivalent_results: [identity] }), tank), true);
  for (const key of ["memo", "private_aliases", "access_token", "anime_format", "new_field"]) {
    for (const value of ["private", undefined]) {
      assert.equal(isVerifiedTitleResult(resultFor(tank, { equivalent_results: [{ ...identity, [key]: value }] }), tank), false, key);
    }
  }
});
it("118 public normalizers and declared optional undefined fields remain accepted", () => {
  const anime = normalizeAniListItem({ id: 209499, type: "ANIME", format: "TV", title: { english: "TANK CHAIR" },
    startDate: { year: 2026 }, episodes: null });
  assert.equal(Object.hasOwn(anime, "season_number"), true);
  assert.equal(Object.hasOwn(anime, "resolved_from_id"), true);
  assert.equal(isVerifiedTitleResult(anime, tank), true);
  const show = normalizeTvmazeItem({ show: { id: 90249, name: "100 Days of Deception", type: "Scripted",
    premiered: "2026-10-10", genres: ["Action", "Romance", "Thriller"] } });
  assert.equal(isVerifiedTitleResult(show, koreanDrama), true);
  const optionalUndefined = { localized_overview: undefined, original_language: undefined, equivalent_results: undefined,
    matched_people: undefined, duplicate_hint: undefined, match_titles: undefined, matched_via: undefined,
    season_number: undefined, title_is_synthesized: undefined, resolved_from_id: undefined,
    filter_match: undefined, series_title: undefined };
  assert.equal(isVerifiedTitleResult(resultFor(tank, optionalUndefined), tank), true);
});
it("118 append adds reviewed search titles while keeping displayed metadata and source fields", () => {
  const original = resultFor(tank, { air_date: "2026-10-04", end_date: null, match_titles: ["Existing Provider Alias"], season_number: 1 });
  const snapshot = structuredClone(original);
  const [updated] = appendVerifiedTitleAliases([original], [tank]); assert.ok(updated);
  assert.deepEqual(original, snapshot);
  assert.deepEqual({ ...updated, match_titles: original.match_titles }, original);
  assert.ok(updated.match_titles?.includes("탱크체어"));
  assert.ok(updated.match_titles?.includes("TANK CHAIR: Sensha Isu"));
  assert.notStrictEqual(updated, original);
});
it("118 append deduplicates added aliases by exact normalization and stays idempotent", () => {
  const reference = { ...tank, aliases: ["탱크체어", "탱크 체어", "ＴＡＮＫ　ＣＨＡＩＲ"] };
  const first = appendVerifiedTitleAliases([resultFor(tank, { match_titles: ["TANK CHAIR"] })], [reference]);
  const titles = first[0]!.match_titles!;
  assert.equal(titles.filter(title => compactSearchText(title) === compactSearchText("탱크체어")).length, 1);
  assert.equal(titles.filter(title => compactSearchText(title) === compactSearchText("TANK CHAIR")).length, 1);
  assert.deepEqual(appendVerifiedTitleAliases(first, [reference]), first);
});
it("118 append leaves mismatched identities years types and unrelated rows untouched", () => {
  const rows = [resultFor(tank, { external_id: "157808" }), resultFor(tank, { air_year: 2025 }),
    resultFor(tank, { anime_format: "MOVIE" }), resultFor(koreanDrama)];
  const updated = appendVerifiedTitleAliases(rows, [tank]);
  assert.deepEqual(updated, rows); rows.forEach((row, index) => assert.strictEqual(updated[index], row));
});
it("118 append keeps original and remake rows separate and never gives the old work a Korean alias", () => {
  const originals = [resultFor(rayOld), resultFor(rayNew)];
  const updated = appendVerifiedTitleAliases(originals, [rayOld, rayNew]);
  assert.deepEqual(updated.map(row => row.external_id), ["435", "178868"]);
  assert.deepEqual(updated.map(row => row.air_year), [1994, 2026]);
  assert.equal(updated.length, 2);
  assert.ok(!updated[0]!.match_titles?.some(title => /[가-힣]/.test(title)));
  assert.ok(updated[1]!.match_titles?.includes("마법기사 레이어스"));
  assert.deepEqual(updated.map(row => row.title_primary), originals.map(row => row.title_primary));
});
it("118 append never creates results or merges unrelated provider identities", () => {
  assert.deepEqual(appendVerifiedTitleAliases([], [tank, rayNew]), []);
  const rows = [resultFor(tank), resultFor(tank, { external_source: "tmdb", external_id: "209499" })];
  assert.deepEqual(appendVerifiedTitleAliases(rows, [tank]).map(row => row.external_source), ["anilist", "tmdb"]);
});
it("118 cache scope is stable versioned public JSON without a user or query dependency", () => {
  const scope = verifiedTitleAliasCacheScope(tank);
  assert.equal(JSON.parse(scope)[0], "verified-title-alias-v1");
  assert.equal(scope, verifiedTitleAliasCacheScope(structuredClone(tank)));
  assert.ok(scope.includes("209499")); assert.ok(scope.includes(tank.verifiedAt));
});
it("118 cache scope changes when any identity verification title alias or provenance field changes", () => {
  const baseline = verifiedTitleAliasCacheScope(tank);
  for (const change of [{ source: "tvmaze" }, { externalId: "209500" }, { media: "drama-tv" }, { year: 2027 },
    { providerTitles: [...tank.providerTitles, "New official provider title"] }, { aliases: [...tank.aliases, "새 검증 별칭"] },
    { evidence: [...tank.evidence, "https://official.fixture.invalid/new-proof"] }, { verifiedAt: "2026-11-28T00:00:00Z" }]) {
    assert.notEqual(verifiedTitleAliasCacheScope({ ...tank, ...change } as VerifiedTitleAlias), baseline);
  }
});
