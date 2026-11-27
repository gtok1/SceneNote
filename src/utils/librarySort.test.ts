import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { LibraryListItem } from "@/types/library";
import { compareLibraryWatchTimes, LIBRARY_SORT_OPTIONS, parseLibraryWatchTime, sortLibraryByWatchedAt } from "./librarySort";
import { getLibraryProgressFields, type LibraryProgressRow, type LibraryProgressSeason } from "./libraryProgress";
import { filterLibraryItems, filterLibraryItemsByStatus, type LibraryFilterState } from "./libraryFilters";
import { createLibraryRouteParams, parseLibraryRouteParams } from "./libraryRouteParams";
import { emptyLibraryNavigation, readLibraryNavigation, readLibrarySnapshot } from "./libraryNavigationReturn";
import { createLastWatchedEpisodeLabel } from "./lastWatchedEpisode";
import type { LibrarySearchSnapshot } from "./librarySearchReturn";

const earlier = "2026-11-27T00:00:00.123456Z";
const later = "2026-11-27T01:00:00.123456Z";
const filters: LibraryFilterState = {
  statusFilter: "all", contentTypeFilter: "all", genreFilter: "all", ratingFilter: "all",
  searchQuery: "", year: "", sortOrder: "recently_watched"
};
const seasons: LibraryProgressSeason[] = [
  { id: "season-one", content_id: "work", season_number: 1, episode_count: 10 },
  { id: "season-two", content_id: "work", season_number: 2, episode_count: 10 }
];
type ProgressItem = Parameters<typeof getLibraryProgressFields>[0];
const progressItem: ProgressItem = {
  content_type: "jdrama", source_api: "tmdb", season_number: null, statuses: ["watching"],
  manual_watched_season_number: null, manual_watched_episode_number: null
};
function row(episode = 2, watchedAt: string | null = later, seasonId = "season-one"): LibraryProgressRow {
  return { content_id: "work", episode_id: `${seasonId}-episode-${episode}`, watched_at: watchedAt,
    episodes: { season_id: seasonId, episode_number: episode } };
}
function fields(rows: LibraryProgressRow[], item: ProgressItem = progressItem, metadata = seasons) {
  return getLibraryProgressFields(item, metadata, rows);
}
function item(id: string, patch: Partial<LibraryListItem> = {}): LibraryListItem {
  return {
    library_item_id: id, content_id: `content-${id}`, status: "watching", statuses: ["watching"],
    added_at: earlier, updated_at: earlier, first_watched_at: null, last_watched_at: null,
    title_primary: `합성 작품 ${id}`, title_original: null, poster_url: null,
    content_type: "jdrama", source_api: "tmdb", source_id: id,
    air_year: 2026, air_date: null, end_date: null, cast: [], crew: [], rating: null, one_line_review: null,
    episode_count: null, watched_episode_count: 0, derived_watched_through: null,
    next_episode_number: null, manual_watched_season_number: null, manual_watched_episode_number: null,
    manual_watched_absolute_number: null, progress_source: "none", effective_watched_through: 0,
    season_episode_counts: [], manual_progress_available: true, genres: [], watch_count: 0,
    season_number: null, ...patch
  };
}
const ids = (items: readonly Pick<LibraryListItem, "library_item_id">[]) => items.map((entry) => entry.library_item_id);

describe("112 actual viewing timestamp comparison", () => {
  it("accepts zoned timestamps, microseconds and the Unix epoch without treating zero as missing", () => {
    for (const value of [earlier, "2026-11-27T09:00:00+09:00", "2026-11-26T19:00:00-05:00",
      "2024-02-29T23:59:59.999999Z", "2000-02-29T00:00:00Z", "1970-01-01T00:00:00Z"]) {
      assert.notEqual(parseLibraryWatchTime(value), null, value);
    }
    assert.equal(parseLibraryWatchTime("1970-01-01T00:00:00Z")?.milliseconds, 0);
    assert.ok(compareLibraryWatchTimes("1970-01-01T00:00:00Z", null) < 0);
  });

  it("rejects calendar-only, unzoned, malformed and impossible timestamps instead of inventing instants", () => {
    for (const value of [undefined, null, "", "2026", "2026-11-27", "2026-11-27T01:00:00",
      "2026-11-27 01:00:00Z", "not-time", "2026-02-29T00:00:00Z", "1900-02-29T00:00:00Z",
      "2026-04-31T00:00:00Z", "2026-00-01T00:00:00Z", "2026-13-01T00:00:00Z",
      "2026-01-00T00:00:00Z", "0000-01-01T00:00:00Z", "2026-11-27T24:00:00Z",
      "2026-11-27T01:60:00Z", "2026-11-27T01:00:60Z", "2026-11-27T01:00:00+24:00",
      "2026-11-27T01:00:00+09:60"]) {
      assert.equal(parseLibraryWatchTime(value), null, String(value));
    }
  });

  it("compares actual instants across time zones and treats timezone aliases as equal", () => {
    assert.ok(compareLibraryWatchTimes("2026-11-27T09:30:00+09:00", "2026-11-27T01:00:00Z") > 0);
    assert.equal(compareLibraryWatchTimes(later, "2026-11-27T10:00:00.123456+09:00"), 0);
    assert.equal(compareLibraryWatchTimes("2026-11-27T00:00:00Z", "2026-11-26T19:00:00-05:00"), 0);
  });

  it("retains submillisecond order and does not confuse unequal fractional digit lengths", () => {
    assert.ok(compareLibraryWatchTimes("2026-11-27T00:00:00.123457Z", earlier) < 0);
    assert.ok(compareLibraryWatchTimes("2026-11-27T09:00:00.000002+09:00", "2026-11-27T00:00:00.000001Z") < 0);
    assert.equal(compareLibraryWatchTimes("2026-11-27T00:00:00.1Z", "2026-11-27T00:00:00.100000Z"), 0);
    assert.ok(compareLibraryWatchTimes("2026-11-27T00:00:01.000001Z", "2026-11-27T00:00:00.999999Z") < 0);
  });

  it("puts unknown values behind real instants and treats two unknown values as a tie", () => {
    assert.ok(compareLibraryWatchTimes(later, "2026-11-27") < 0);
    assert.ok(compareLibraryWatchTimes(undefined, earlier) > 0);
    assert.equal(compareLibraryWatchTimes("bad", null), 0);
    assert.equal(compareLibraryWatchTimes(undefined, "2026-11-27"), 0);
  });
});

describe("112 scoped viewing instant is independent of the episode label", () => {
  it("uses the latest actual check even when it revisits a lower season and episode", () => {
    const result = fields([row(9, earlier, "season-two"), row(2, later)]);
    assert.equal(result.last_watched_event_at, later);
    assert.equal(result.last_watched_episode?.episode_number, 2);
    assert.equal(result.derived_watched_through, 19);
    assert.equal(result.watched_episode_count, 2);
    assert.equal(result.next_episode_number, 20);
  });

  it("knows a whole-work instant even when the newest episode join cannot provide a label", () => {
    for (const episodes of [null, [], { season_id: null, episode_number: null },
      { season_id: "unresolved-season", episode_number: 3 }]) {
      const newest: LibraryProgressRow = { ...row(3), episode_id: "unknown", episodes };
      const result = fields([row(1, earlier), newest]);
      assert.equal(result.last_watched_event_at, later);
      assert.equal(result.last_watched_episode, null);
      assert.equal(createLastWatchedEpisodeLabel({ ...progressItem, ...result }), null);
    }
  });

  it("keeps a known whole-work instant when two different episodes tie and their label is ambiguous", () => {
    const rows = [row(2), row(5, "2026-11-27T10:00:00.123456+09:00", "season-two")];
    for (const ordered of [rows, [...rows].reverse()]) {
      const result = fields(ordered);
      assert.equal(compareLibraryWatchTimes(result.last_watched_event_at, later), 0);
      assert.equal(result.last_watched_episode, null);
    }
  });

  it("selects the latest exact microsecond even when the millisecond episode label remains ambiguous", () => {
    const newest = "2026-11-27T01:00:00.123457Z";
    for (const rows of [[row(2), row(5, newest)], [row(5, newest), row(2)]]) {
      assert.equal(fields(rows).last_watched_event_at, newest);
    }
  });

  it("does not use unrelated known seasons or their invalid timestamps for a season registration", () => {
    const selected = { ...progressItem, season_number: 1 };
    assert.equal(fields([row(2, earlier), row(8, later, "season-two")], selected).last_watched_event_at, earlier);
    assert.equal(fields([row(2, earlier), row(8, null, "season-two")], selected).last_watched_event_at, earlier);
    assert.equal(fields([row(8, later, "season-two")], selected).last_watched_event_at, null);
  });

  it("does not assign a strictly newer unknown season or missing join to the selected season", () => {
    const selected = { ...progressItem, season_number: 1 };
    for (const episodes of [null, [], { season_id: null, episode_number: 2 },
      { season_id: "unresolved-season", episode_number: 2 }]) {
      assert.equal(fields([row(1, earlier), { ...row(2), episodes }], selected).last_watched_event_at, null);
    }
  });

  it("keeps an older unknown row from hiding a strictly newer known scoped check", () => {
    const unknown = { ...row(4, earlier), episodes: null };
    assert.equal(fields([unknown, row(2)], { ...progressItem, season_number: 1 }).last_watched_event_at, later);
  });

  it("accepts a proven selected-season event tied with an unknown event regardless of input order", () => {
    const known = row(2), unknown: LibraryProgressRow = { ...row(4), episodes: null };
    for (const rows of [[unknown, known], [known, unknown]]) {
      assert.equal(fields(rows, { ...progressItem, season_number: 1 }).last_watched_event_at, later);
    }
  });

  it("does not use a known event when an unknown event is one microsecond newer", () => {
    const unknown: LibraryProgressRow = { ...row(4, "2026-11-27T01:00:00.123457Z"), episodes: null };
    for (const rows of [[row(2), unknown], [unknown, row(2)]]) {
      assert.equal(fields(rows, { ...progressItem, season_number: 1 }).last_watched_event_at, null);
    }
  });

  it("treats a joined season belonging to another content as unproven scope", () => {
    const mismatch = { ...row(4), content_id: "different-work" };
    assert.equal(fields([row(1, earlier), mismatch], { ...progressItem, season_number: 1 }).last_watched_event_at, null);
    const mismatchedOther = { ...row(4, later, "season-two"), content_id: "different-work" };
    assert.equal(fields([row(1, earlier), mismatchedOther], { ...progressItem, season_number: 1 }).last_watched_event_at, null);
  });

  it("requires every relevant timestamp to be valid instead of substituting an older event", () => {
    for (const watchedAt of [null, "", "bad", "2026-11-27", "2026-02-29T00:00:00Z"]) {
      for (const target of [progressItem, { ...progressItem, season_number: 1 }]) {
        assert.equal(fields([row(1, earlier), row(2, watchedAt)], target).last_watched_event_at, null);
      }
    }
    const absent = row(); delete absent.watched_at;
    assert.equal(fields([row(1, earlier), absent]).last_watched_event_at, null);
  });

  it("retains the actual instant for a single AniList season rather than reinterpreting registration season 3", () => {
    const registration = { ...progressItem, source_api: "anilist" as const, season_number: 3 };
    const result = fields([row()], registration, [seasons[0]!]);
    assert.equal(result.last_watched_event_at, later);
    assert.equal(result.last_watched_episode?.season_number, 1);
    assert.equal(registration.season_number, 3);
  });

  it("does not infer an instant from movie dates, manual progress or completed status", () => {
    for (const patch of [{ content_type: "movie" as const }, { manual_watched_season_number: 2, manual_watched_episode_number: 8 },
      { statuses: ["completed" as const] }, {}]) {
      const target = { ...progressItem, ...patch, last_watched_at: "2026-11-27", updated_at: later };
      assert.equal(fields([], target).last_watched_event_at, null);
    }
    const target = { ...progressItem, statuses: ["completed" as const], manual_watched_season_number: 2,
      manual_watched_episode_number: 9, updated_at: "2099-01-01T00:00:00Z" };
    assert.equal(fields([row()], target).last_watched_event_at, later);
  });

  it("does not retain a prior scope or removed check and does not mutate records or metadata", () => {
    const sourceRows = [row()];
    const original = structuredClone({ sourceRows, seasons, progressItem });
    Object.freeze(sourceRows[0]!.episodes); Object.freeze(sourceRows[0]); Object.freeze(sourceRows);
    assert.equal(fields(sourceRows).last_watched_event_at, later);
    assert.equal(fields([]).last_watched_event_at, null);
    assert.equal(fields(sourceRows, { ...progressItem, season_number: 2 }).last_watched_event_at, null);
    assert.deepEqual({ sourceRows, seasons, progressItem }, original);
  });
});

describe("112 recent watching library order", () => {
  it("exposes a separate library-only mode without changing the existing release date options", () => {
    assert.deepEqual(LIBRARY_SORT_OPTIONS.map(({ value }) => value), ["latest", "oldest", "recently_watched"]);
    assert.equal(LIBRARY_SORT_OPTIONS.find(({ value }) => value === "recently_watched")?.label, "최근 시청순");
  });

  it("orders actual event timestamps first and uses immutable library IDs for equal or unknown times", () => {
    const entries = [item("d"), item("b", { last_watched_event_at: later }),
      item("c", { last_watched_event_at: "invalid" }), item("a", { last_watched_event_at: later }),
      item("e", { last_watched_event_at: earlier })];
    assert.deepEqual(ids(sortLibraryByWatchedAt(entries)), ["a", "b", "e", "c", "d"]);
    assert.deepEqual(ids(sortLibraryByWatchedAt([...entries].reverse())), ["a", "b", "e", "c", "d"]);
  });

  it("does not let updated dates, review dates, title or backend order break viewing ties", () => {
    const entries = [item("b", { last_watched_event_at: later, updated_at: "2099-01-01T00:00:00Z", title_primary: "가" }),
      item("a", { last_watched_event_at: later, updated_at: "1900-01-01T00:00:00Z", title_primary: "하" })];
    assert.deepEqual(ids(sortLibraryByWatchedAt(entries)), ["a", "b"]);
    assert.deepEqual(ids(sortLibraryByWatchedAt(entries.map((entry) => ({ ...entry, updated_at: later,
      added_at: "2099-01-01T00:00:00Z", last_watched_at: "2099-01-01" })).reverse())), ["a", "b"]);
  });

  it("does not turn a movie watch date or manual-only record into a recent event", () => {
    const entries = [item("movie", { content_type: "movie", last_watched_at: "2099-12-31", updated_at: later }),
      item("manual", { manual_watched_season_number: 3, manual_watched_episode_number: 10,
        last_watched_at: "2099-01-01", last_watched_event_at: "2026-11-27" }),
      item("real", { last_watched_event_at: "1970-01-01T00:00:00Z" })];
    assert.deepEqual(ids(sortLibraryByWatchedAt(entries)), ["real", "manual", "movie"]);
  });

  it("returns a new array without mutating source objects or timestamps", () => {
    const entries = [item("b", { last_watched_event_at: earlier }), item("a", { last_watched_event_at: later })];
    const before = structuredClone(entries);
    entries.forEach(Object.freeze); Object.freeze(entries);
    const sorted = sortLibraryByWatchedAt(entries);
    assert.notEqual(sorted, entries); assert.equal(sorted[0], entries[1]);
    assert.deepEqual(entries, before);
  });

  it("keeps latest and oldest as release date orders independently of viewing recency", () => {
    const entries = [item("release-old", { air_year: 2000, last_watched_event_at: later }),
      item("release-new", { air_year: 2026, last_watched_event_at: earlier })];
    assert.deepEqual(ids(filterLibraryItems(entries, { ...filters, sortOrder: "latest" })), ["release-new", "release-old"]);
    assert.deepEqual(ids(filterLibraryItems(entries, { ...filters, sortOrder: "oldest" })), ["release-old", "release-new"]);
    assert.deepEqual(ids(filterLibraryItems(entries, filters)), ["release-old", "release-new"]);
  });

  it("sorts all 1100 loaded records before a visible slice, including the later batch's newest entry", () => {
    const entries = Array.from({ length: 1100 }, (_, index) => item(String(index).padStart(4, "0"), {
      last_watched_event_at: new Date(Date.UTC(2026, 10, 27) + index * 1000).toISOString()
    }));
    const result = filterLibraryItems(entries, filters);
    assert.equal(result.length, 1100);
    assert.deepEqual(ids(result.slice(0, 24)), Array.from({ length: 24 }, (_, index) => String(1099 - index).padStart(4, "0")));
    assert.equal(result[1099]!.library_item_id, "0000");
    assert.equal(entries[0]!.library_item_id, "0000");
  });

  it("preserves search, genre, year, rating, type and upstream status filtering before recent sorting", () => {
    const entries = Array.from({ length: 1100 }, (_, index) => item(String(index).padStart(4, "0"), {
      title_primary: index % 3 === 0 ? "긴 합성 작품" : "다른 작품", genres: index % 2 === 0 ? ["미스터리"] : ["액션"],
      air_year: index % 4 === 0 ? 2026 : 2025, statuses: index % 5 === 0 ? ["completed"] : ["watching", "recommended"],
      rating: 8, last_watched_event_at: new Date(Date.UTC(2026, 10, 27) + index * 1000).toISOString()
    }));
    const selection: LibraryFilterState = { ...filters, statusFilter: "watching", contentTypeFilter: "jdrama",
      genreFilter: "미스터리", year: "2026", ratingFilter: 8, searchQuery: "긴합성" };
    const result = filterLibraryItems(filterLibraryItemsByStatus(entries, selection.statusFilter), selection);
    const expected = Array.from({ length: 1100 }, (_, index) => 1099 - index)
      .filter((index) => index % 3 === 0 && index % 2 === 0 && index % 4 === 0 && index % 5 !== 0)
      .map((index) => String(index).padStart(4, "0"));
    assert.ok(expected.length > 24); assert.deepEqual(ids(result), expected);
    assert.deepEqual(ids(result.slice(0, 24)), expected.slice(0, 24));
    assert.deepEqual(filterLibraryItems(result, { ...selection, year: "2024" }), []);
  });
});

describe("112 recent sorting URL and account-scoped navigation snapshot", () => {
  const owner = "synthetic-owner-a";
  const state: LibraryFilterState = { ...filters, statusFilter: "watching", contentTypeFilter: "jdrama",
    genreFilter: "미스터리", year: "2026", ratingFilter: 8, searchQuery: "긴 합성 + /?#" };
  function snapshot(sortOrder: string = "recently_watched"): LibrarySearchSnapshot {
    const key = (searchQuery: string) => JSON.stringify(["library", owner, { ...state, sortOrder, searchQuery }, "detail", 4, 1]);
    return { context: key(""), scope: key(state.searchQuery), position: { offset: 2048.5, itemCount: 48 },
      anchor: { id: "synthetic-item", index: 31, within: 12 } };
  }

  it("round-trips recent sorting and other filters through actual URL encoding", () => {
    const params = createLibraryRouteParams(state, "gallery");
    assert.equal(params.sort, "recently_watched");
    const decoded = Object.fromEntries(new URLSearchParams(new URLSearchParams(params).toString()));
    assert.deepEqual(parseLibraryRouteParams(decoded), { ...state, viewMode: "gallery" });
    assert.equal(parseLibraryRouteParams({ sort: [" recently_watched ", "oldest"] }).sortOrder, "recently_watched");
  });

  it("keeps the existing release latest default for missing or invalid modes", () => {
    for (const sort of [undefined, "", "updated_at", "recent", "RECENTLY_WATCHED", "__proto__", "recently_watched,oldest"]) {
      assert.equal(parseLibraryRouteParams(sort === undefined ? {} : { sort }).sortOrder, "latest");
    }
    assert.equal(parseLibraryRouteParams({ sort: "oldest" }).sortOrder, "oldest");
  });

  it("accepts recent sorting in the bounded same-owner snapshot and rejects invalid sort or other owner", () => {
    const saved = snapshot();
    assert.deepEqual(readLibrarySnapshot(saved, owner), saved);
    assert.equal(readLibrarySnapshot(saved, "synthetic-owner-b"), null);
    assert.equal(readLibrarySnapshot(snapshot("updated_at"), owner), null);
  });

  it("retains recent sorting and the return anchor through session serialization without cross-account restoration", () => {
    const token = "r-synthetic-recent-112";
    const saved = { ...emptyLibraryNavigation(owner), activeToken: token,
      origin: { ...snapshot(), scope: snapshot().context },
      departures: { [token]: { contentId: "11111111-1111-4111-8111-111111111111",
        params: createLibraryRouteParams(state, "detail"), snapshot: snapshot() } } };
    assert.deepEqual(readLibraryNavigation(JSON.stringify(saved), owner), saved);
    assert.deepEqual(readLibraryNavigation(JSON.stringify(saved), "synthetic-owner-b"), emptyLibraryNavigation("synthetic-owner-b"));
  });
});
