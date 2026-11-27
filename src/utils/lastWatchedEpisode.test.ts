import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { LibraryProgressRow, LibraryProgressSeason } from "./libraryProgress";
import { getLibraryProgressFields } from "./libraryProgress";
import { createLastWatchedEpisodeLabel } from "./lastWatchedEpisode";

type ProgressItem = Parameters<typeof getLibraryProgressFields>[0];

const item: ProgressItem = {
  content_type: "jdrama", source_api: "tmdb", season_number: null,
  statuses: ["watching"], manual_watched_season_number: null, manual_watched_episode_number: null
};
const seasons: LibraryProgressSeason[] = [
  { id: "season-one", content_id: "work", season_number: 1, episode_count: 10 },
  { id: "season-two", content_id: "work", season_number: 2, episode_count: 10 },
  { id: "season-three", content_id: "work", season_number: 3, episode_count: 10 }
];
const early = "2026-11-27T00:00:00.000Z";
const later = "2026-11-27T01:00:00.000Z";
function record(season = "season-one", episode = 2, watchedAt: string | null = later): LibraryProgressRow {
  return { content_id: "work", episode_id: `${season}-episode-${episode}`, watched_at: watchedAt,
    episodes: { season_id: season, episode_number: episode } };
}
function map(rows: LibraryProgressRow[], target: ProgressItem = item, metadata = seasons) {
  return getLibraryProgressFields(target, metadata, rows);
}
function label(rows: LibraryProgressRow[], target: ProgressItem = item, metadata = seasons) {
  return createLastWatchedEpisodeLabel({ ...target, ...map(rows, target, metadata) });
}
function progress(fields: ReturnType<typeof map>) {
  return { total: fields.episode_count, count: fields.watched_episode_count,
    maximum: fields.derived_watched_through, source: fields.progress_source,
    effective: fields.effective_watched_through, next: fields.next_episode_number,
    manualAbsolute: fields.manual_watched_absolute_number };
}

describe("latest actual episode record", () => {
  it("uses watched_at even when the last check revisits an earlier season and episode", () => {
    const high = record("season-three", 9, early), last = record("season-one", 2, later);
    const fields = map([last, high]);
    assert.deepEqual(fields.last_watched_episode, { episode_id: last.episode_id,
      season_number: 1, episode_number: 2, watched_at: later });
    assert.equal(label([high, last]), "시즌 1 · 2화까지 시청");
    assert.deepEqual(progress(fields), { total: 30, count: 2, maximum: 29,
      source: "episode_progress", effective: 29, next: 30, manualAbsolute: null });
  });

  it("compares instants across time zones instead of lexicographic timestamp text", () => {
    const earlierLocalText = record("season-two", 8, "2026-11-27T09:30:00+09:00");
    const latestUtc = record("season-one", 3, "2026-11-27T01:00:00Z");
    assert.equal(map([earlierLocalText, latestUtc]).last_watched_episode?.episode_id, latestUtc.episode_id);
  });

  it("rejects different episodes tied at the same instant, including timezone aliases", () => {
    const rows = [record("season-one", 2, later), record("season-two", 5, "2026-11-27T10:00:00+09:00")];
    assert.equal(map(rows).last_watched_episode, null);
    assert.equal(label(rows), null);
  });

  it("does not let input order choose between tied episodes", () => {
    const first = record("season-one", 2), second = record("season-two", 5);
    assert.equal(map([first, second]).last_watched_episode, null);
    assert.equal(map([second, first]).last_watched_episode, null);
  });

  it("allows duplicate representations of the same latest episode without inventing another event", () => {
    const last = record();
    assert.equal(map([last, structuredClone(last)]).last_watched_episode?.episode_id, last.episode_id);
    assert.equal(map([last, structuredClone(last)]).watched_episode_count, 1);
  });

  it("does not substitute created_at or updated_at for watched_at", () => {
    const earlierCheck = { ...record("season-three", 9, early), created_at: "2026-12-30T00:00:00Z", updated_at: "2026-12-31T00:00:00Z" };
    const lastCheck = { ...record("season-one", 2, later), created_at: "2026-01-01T00:00:00Z", updated_at: "2026-01-01T00:00:00Z" };
    assert.equal(map([earlierCheck, lastCheck]).last_watched_episode?.episode_id, lastCheck.episode_id);
  });

  it("does not fall back to an older valid row when the newest join cannot identify an episode", () => {
    const older = record("season-one", 2, early);
    for (const episodes of [null, [], { season_id: null, episode_number: 3 }, { season_id: "season-two", episode_number: null }]) {
      const newest: LibraryProgressRow = { content_id: "work", episode_id: "unknown", watched_at: later, episodes };
      assert.equal(map([older, newest]).last_watched_episode, null);
    }
  });

  it("keeps an older unknown join from hiding a strictly newer fully resolved record", () => {
    const unknown: LibraryProgressRow = { content_id: "work", episode_id: "unknown", watched_at: early, episodes: null };
    assert.equal(map([unknown, record()]).last_watched_episode?.episode_id, record().episode_id);
  });

  it("does not guess latest when a relevant row lacks a usable viewing timestamp", () => {
    for (const watchedAt of [null, "", "not-a-timestamp"]) {
      assert.equal(map([record(), record("season-two", 4, watchedAt)]).last_watched_episode, null);
    }
    const missing = record("season-two", 4); delete missing.watched_at;
    assert.equal(map([record(), missing]).last_watched_episode, null);
  });

  it("normalizes a singleton joined episode array", () => {
    const last = record();
    assert.deepEqual(map([{ ...last, episodes: [{ season_id: "season-one", episode_number: 2 }] }]).last_watched_episode,
      { episode_id: last.episode_id, season_number: 1, episode_number: 2, watched_at: later });
  });

  it("rejects unresolved season metadata and invalid actual episode numbers", () => {
    assert.equal(map([record()], item, []).last_watched_episode, null);
    for (const episode of [0, -1, 1.5, NaN, Infinity]) {
      assert.equal(map([record("season-one", episode)]).last_watched_episode, null);
    }
    for (const seasonNumber of [0, -1, 1.5, NaN]) {
      assert.equal(map([record()], item, [{ ...seasons[0]!, season_number: seasonNumber }]).last_watched_episode, null);
    }
  });

  it("does not label a latest record whose content disagrees with its actual season", () => {
    const foreign = { ...record("season-two", 7), content_id: "different-work" };
    assert.equal(map([record("season-one", 2, early), foreign]).last_watched_episode, null);
  });
});

describe("registration scope and cumulative progress remain distinct", () => {
  it("uses only known rows in the registered season even if another season was watched later", () => {
    const selected = { ...item, season_number: 1 };
    const own = record("season-one", 2, early), outside = record("season-three", 9, later);
    const fields = map([own, outside], selected);
    assert.equal(fields.last_watched_episode?.episode_id, own.episode_id);
    assert.equal(label([own, outside], selected), "시즌 1 · 2화까지 시청");
    assert.deepEqual(progress(fields), { total: 10, count: 1, maximum: 2,
      source: "episode_progress", effective: 2, next: 3, manualAbsolute: null });
  });

  it("does not let missing time on a known different season invalidate this season's latest row", () => {
    const selected = { ...item, season_number: 1 };
    assert.equal(map([record(), record("season-three", 9, null)], selected).last_watched_episode?.episode_id, record().episode_id);
  });

  it("does not classify a newer unknown season ID as a proven different season", () => {
    const selected = { ...item, season_number: 1 };
    const older = record("season-one", 2, early), unknown = record("not-in-season-metadata", 7, later);
    assert.equal(map([older, unknown], selected).last_watched_episode, null);
  });

  it("preserves an AniList third registration's actual single season-one identity", () => {
    const anime: ProgressItem = { ...item, source_api: "anilist", content_type: "anime", season_number: 3 };
    const fields = map([record()], anime, [seasons[0]!]);
    assert.equal(fields.last_watched_episode?.season_number, 1);
    assert.equal(label([record()], anime, [seasons[0]!]), "시즌 1 · 2화까지 시청");
    assert.equal(anime.season_number, 3);
    assert.equal(fields.episode_count, 10);
  });

  it("can show the actual checked episode when season totals are unknown", () => {
    const metadata = [{ ...seasons[0]!, episode_count: null }];
    const fields = map([record()], item, metadata);
    assert.equal(fields.episode_count, null);
    assert.equal(fields.last_watched_episode?.episode_number, 2);
  });

  it("does not manufacture an episode for movies, no checks, manual-only progress or completed-only status", () => {
    assert.equal(map([record()], { ...item, content_type: "movie" }).last_watched_episode, null);
    assert.equal(label([record()], { ...item, content_type: "movie" }), null);
    assert.equal(map([]).last_watched_episode, null);
    const manual: ProgressItem = { ...item, manual_watched_season_number: 2, manual_watched_episode_number: 5 };
    assert.equal(map([], manual).last_watched_episode, null);
    assert.equal(map([], manual).effective_watched_through, 15);
    assert.equal(map([], { ...item, statuses: ["completed"] }).last_watched_episode, null);
  });

  it("keeps a real record independent of manual position and completed-state summaries", () => {
    const rows = [record("season-three", 9, early), record("season-one", 2, later)];
    const manual: ProgressItem = { ...item, manual_watched_season_number: 2, manual_watched_episode_number: 5 };
    const manualFields = map(rows, manual);
    assert.equal(manualFields.last_watched_episode?.episode_number, 2);
    assert.equal(manualFields.effective_watched_through, 15);
    assert.equal(manualFields.next_episode_number, 16);
    const completed = map(rows, { ...manual, statuses: ["completed"] });
    assert.equal(completed.last_watched_episode?.episode_number, 2);
    assert.equal(completed.effective_watched_through, 30);
    assert.equal(completed.next_episode_number, null);
  });

  it("recomputes after unchecking the latest episode and never retains a previous result for an empty scope", () => {
    const old = record("season-three", 9, early), last = record("season-one", 2, later);
    const first = map([old, last]);
    assert.equal(first.last_watched_episode?.episode_id, last.episode_id);
    assert.equal(map([old]).last_watched_episode?.episode_id, old.episode_id);
    assert.equal(map([]).last_watched_episode, null);
    assert.equal(map([last], { ...item, season_number: 2 }).last_watched_episode, null);
    assert.equal(first.last_watched_episode?.episode_id, last.episode_id);
  });

  it("does not mutate frozen inputs or retain caller-owned output objects", () => {
    const rows = [record("season-three", 9, early), record("season-one", 2, later)];
    const snapshot = structuredClone({ item, seasons, rows });
    const freeze = (value: unknown): void => {
      if (value && typeof value === "object") { for (const child of Object.values(value)) freeze(child); Object.freeze(value); }
    };
    freeze(rows); freeze(seasons); freeze(item);
    const fields = map(rows);
    assert.deepEqual({ item, seasons, rows }, snapshot);
    fields.last_watched_episode!.episode_number = 99;
    assert.equal((rows[1]!.episodes as { episode_number: number }).episode_number, 2);
    assert.equal(map(rows).last_watched_episode?.episode_number, 2);
  });

  it("keeps optional or absent label data hidden", () => {
    assert.equal(createLastWatchedEpisodeLabel({ content_type: "jdrama" }), null);
    assert.equal(createLastWatchedEpisodeLabel({ content_type: "jdrama", last_watched_episode: null }), null);
  });
});
