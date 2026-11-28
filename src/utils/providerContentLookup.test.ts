import assert from "node:assert/strict";
import { it } from "node:test";

import { parseProviderContentReference, providerContentLookupResult, type ProviderContentReference } from "./providerContentLookup";

const anime: ProviderContentReference = { source: "anilist", externalId: "209499" };
const tv: ProviderContentReference = { source: "tmdb", externalId: "123", mediaType: "tv" };
const movie: ProviderContentReference = { source: "tmdb", externalId: "123", mediaType: "movie" };
const detail = (content: Record<string, unknown> = {}) => ({ content: {
  external_source: "anilist", external_id: "209499", content_type: "anime", title_primary: "TANK CHAIR: Sensha Isu",
  title_original: "戦車椅子", poster_url: null, overview: null, air_year: null, episode_count: null,
  has_seasons: true, ...content
} });

it("116 lookup parses AniList anime links and canonicalizes safe positive IDs", () => {
  for (const url of ["https://anilist.co/anime/209499", "https://www.anilist.co/anime/209499/tank-chair-sensha-isu/",
    "  https://ANILIST.CO:443/anime/0209499?utm_source=share#details  "]) {
    assert.deepEqual(parseProviderContentReference(url), anime, url);
  }
});

it("116 lookup parses TMDB TV and movie namespaces separately", () => {
  assert.deepEqual(parseProviderContentReference("https://www.themoviedb.org/tv/123-tank-chair"), tv);
  assert.deepEqual(parseProviderContentReference("https://themoviedb.org/movie/123/"), movie);
  assert.deepEqual(parseProviderContentReference("https://themoviedb.org/movie/123-%E5%8A%87%E5%A0%B4%E7%89%88"), movie);
});

it("116 lookup parses TVmaze show links without trusting their slugs", () => {
  assert.deepEqual(parseProviderContentReference("https://www.tvmaze.com/shows/94519/tank-chair"), { source: "tvmaze", externalId: "94519", mediaType: "tv" });
  assert.deepEqual(parseProviderContentReference("https://tvmaze.com/shows/90249"), { source: "tvmaze", externalId: "90249", mediaType: "tv" });
});

it("116 lookup rejects foreign hosts credentials nondefault ports and non-HTTPS addresses", () => {
  for (const url of ["http://anilist.co/anime/209499", "//anilist.co/anime/209499", "javascript:alert(1)",
    "https://anilist.co.evil.invalid/anime/209499", "https://evil.invalid/anime/209499", "https://anilist.co./anime/209499",
    "https://user:secret@anilist.co/anime/209499", "https://@anilist.co/anime/209499", "https://anilist.co:8443/anime/209499",
    "https://%61nilist.co/anime/209499", "https://anilist.co\\@evil.invalid/anime/209499",
    "https://ani\nlist.co/anime/209499", "https://anilist.co/anime/209499?ignored\tvalue", "not a URL"]) {
    assert.equal(parseProviderContentReference(url), null, url);
  }
});

it("116 lookup rejects manga people arbitrary routes and normalized path traversal", () => {
  for (const url of ["https://anilist.co/manga/157808", "https://anilist.co/anime/209499/slug/extra",
    "https://anilist.co/anime/1/../209499", "https://anilist.co/anime/1/%2e%2e/209499",
    "https://anilist.co/anime/209499/%2fextra", "https://anilist.co/anime/209499/%5cextra",
    "https://anilist.co/anime/209499/%", "https://anilist.co/anime/209499/..", "https://anilist.co/ANIME/209499",
    "https://themoviedb.org/person/123", "https://themoviedb.org/tv/123/season/2", "https://themoviedb.org/tv/123-slug/extra",
    "https://tvmaze.com/people/123", "https://tvmaze.com/shows/94519/slug/extra", "https://tvmaze.com/shows/94519/."]) {
    assert.equal(parseProviderContentReference(url), null, url);
  }
});

it("116 lookup rejects zero negative fractional and unsafe IDs", () => {
  for (const id of ["0", "000", "-1", "1.5", "1e3", "9007199254740992", "NaN"]) {
    for (const prefix of ["https://anilist.co/anime/", "https://tvmaze.com/shows/", "https://themoviedb.org/tv/"]) {
      assert.equal(parseProviderContentReference(prefix + id), null, prefix + id);
    }
  }
});

it("116 lookup validates response identity and never substitutes a canonical provider", () => {
  assert.equal(providerContentLookupResult(anime, detail({ external_id: "157808" })), null);
  assert.equal(providerContentLookupResult(anime, detail({ external_id: 209499 })), null);
  assert.equal(providerContentLookupResult(anime, detail({ external_source: "tmdb" })), null);
  assert.equal(providerContentLookupResult(anime, detail({ content_type: "manga" })), null);
  assert.equal(providerContentLookupResult(anime, detail({ content_type: "movie", has_seasons: false })), null);
});

it("116 lookup rejects malformed or incomplete identity fields", () => {
  for (const value of [null, {}, { content: [] }, detail({ title_primary: "   " }), detail({ has_seasons: "true" }),
    detail({ content_type: "documentary" }), detail({ genres: [1] }), detail({ air_year: "2026" }),
    detail({ air_year: Infinity }), detail({ episode_count: -1 }), detail({ poster_url: {} })]) {
    assert.equal(providerContentLookupResult(anime, value), null);
  }
});

it("116 lookup keeps unknown year and dates unknown and never assigns a season", () => {
  const result = providerContentLookupResult(anime, detail({ air_date: null, end_date: null, season_number: 7 }));
  assert.ok(result);
  assert.equal(result.air_year, null); assert.equal(result.air_date, null); assert.equal(result.end_date, null);
  assert.equal(Object.hasOwn(result, "season_number"), false);
  assert.equal(Object.hasOwn(result, "anime_format"), false);
});

it("116 lookup preserves actual public metadata without inventing aliases or release dates", () => {
  const metadata = { air_year: 2026, air_date: "2026-10-04", end_date: null, episode_count: 12,
    localized_overview: "공급자 설명", genres: ["Action"], origin_country: ["JP"], match_titles: ["タンクチェア"],
    matched_people: ["공급자 인물"], series_title: "TANK CHAIR", duplicate_hint: false };
  const result = providerContentLookupResult(anime, detail(metadata)); assert.ok(result);
  for (const [key, value] of Object.entries(metadata)) assert.deepEqual(result[key as keyof typeof result], value);
  assert.equal(result.title_primary, "TANK CHAIR: Sensha Isu");
  assert.deepEqual(result.match_titles, ["タンクチェア"]);
  assert.notStrictEqual(result.genres, metadata.genres);
});

it("116 lookup preserves AniList MOVIE only when that format is actually supplied", () => {
  const film = detail({ has_seasons: false, anime_format: "MOVIE" });
  assert.equal(providerContentLookupResult(anime, film)?.anime_format, "MOVIE");
  assert.equal(providerContentLookupResult(anime, film)?.content_type, "anime");
  assert.equal(providerContentLookupResult(anime, detail({ has_seasons: false }))?.anime_format, undefined);
});

it("116 lookup refuses TMDB movie and TV mismatches even for the same numeric ID", () => {
  const film = detail({ external_source: "tmdb", external_id: "123", content_type: "movie", has_seasons: false });
  const show = detail({ external_source: "tmdb", external_id: "123", content_type: "jdrama", has_seasons: true });
  assert.equal(providerContentLookupResult(tv, film), null); assert.equal(providerContentLookupResult(movie, show), null);
  assert.equal(providerContentLookupResult(movie, film)?.content_type, "movie");
  assert.equal(providerContentLookupResult(tv, show)?.content_type, "jdrama");
  assert.equal(providerContentLookupResult({ source: "tmdb", externalId: "123" }, show), null);
});

it("116 lookup keeps TVmaze as the supplied show type and rejects movies", () => {
  const reference = parseProviderContentReference("https://tvmaze.com/shows/94519/tank-chair")!;
  assert.equal(providerContentLookupResult(reference, detail({ external_source: "tvmaze", external_id: "94519", content_type: "other" }))?.content_type, "other");
  assert.equal(providerContentLookupResult(reference, detail({ external_source: "tvmaze", external_id: "94519", content_type: "movie", has_seasons: false })), null);
});

it("116 lookup keeps original and remake provider IDs distinct despite the same display title", () => {
  for (const externalId of ["435", "178868"]) {
    const reference = parseProviderContentReference(`https://anilist.co/anime/${externalId}/rayearth`)!;
    const result = providerContentLookupResult(reference, detail({ external_id: externalId, title_primary: "Magic Knight Rayearth", air_year: externalId === "435" ? 1994 : null }));
    assert.ok(result); assert.equal(result.external_id, externalId);
  }
});

it("116 lookup validates and copies supplied equivalents without assigning their season to the result", () => {
  const equivalents = [{ external_source: "tmdb", external_id: "123", content_type: "anime", season_number: 2 }];
  const result = providerContentLookupResult(anime, detail({ equivalent_results: equivalents })); assert.ok(result);
  assert.deepEqual(result.equivalent_results, equivalents); assert.equal(result.season_number, undefined);
  assert.notStrictEqual(result.equivalent_results, equivalents);
  assert.equal(providerContentLookupResult(anime, detail({ equivalent_results: [{ ...equivalents[0], external_source: "manual" }] })), null);
});
