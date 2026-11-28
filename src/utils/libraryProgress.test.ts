import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { LibraryListItem } from "@/types/library";
import { libraryManualProgressAfterToggle, resolveLibraryItemProgress, withLibraryManualProgress } from "./episodeProgress";
import { getLibraryProgressFields, type LibraryProgressRow } from "./libraryProgress";

const seasons = [
  { id: "s1", content_id: "work", season_number: 1, episode_count: 10 },
  { id: "s2", content_id: "work", season_number: 2, episode_count: 10 }
];
const rows: LibraryProgressRow[] = seasons.flatMap((season, index) =>
  Array.from({ length: index === 0 ? 10 : 3 }, (_, i) => ({
    content_id: "work", episode_id: `${season.id}-${i + 1}`,
    episodes: { season_id: season.id, episode_number: i + 1 }
  }))
);
const raw = {
  content_type: "jdrama" as const, source_api: "tmdb" as const, season_number: 2,
  statuses: ["watching" as const], manual_watched_season_number: null as number | null,
  manual_watched_episode_number: null as number | null
};
const map = (item = raw) => getLibraryProgressFields(item, seasons, rows);
const view = (fields: Pick<LibraryListItem, "effective_watched_through" | "episode_count" | "next_episode_number">) => [fields.effective_watched_through, fields.episode_count, fields.next_episode_number];

describe("library service progress mapping and cache updates", () => {
  it("keeps two season registrations and the whole-work registration in their own scope", () => {
    const snapshot = structuredClone({ seasons, rows, raw });
    assert.deepEqual(view(map({ ...raw, season_number: 1 })), [10, 10, null]);
    assert.deepEqual(view(map()), [3, 10, 4]);
    assert.deepEqual(view(getLibraryProgressFields({ ...raw, season_number: null }, seasons, rows)), [13, 20, 14]);
    assert.equal(map().watched_episode_count, 3);
    assert.deepEqual({ seasons, rows, raw }, snapshot);
  });

  it("does not infer earlier season progress from a later season's checked episodes", () => {
    const laterOnly = rows.filter((row) => row.episodes && !Array.isArray(row.episodes) && row.episodes.season_id === "s2");
    assert.deepEqual(view(getLibraryProgressFields({ ...raw, season_number: 1 }, seasons, laterOnly)), [0, 10, 1]);
  });

  it("matches a manual cache update to a fresh service mapping and preserves the other registrations", () => {
    const initial = { ...raw, ...map(), library_item_id: "season-two" } as LibraryListItem;
    const other = getLibraryProgressFields({ ...raw, season_number: 1 }, seasons, rows);
    const snapshot = structuredClone({ initial, other });
    const cached = withLibraryManualProgress(initial, { seasonNumber: 2, episodeNumber: 4 });
    const reloaded = map({ ...raw, manual_watched_season_number: 2, manual_watched_episode_number: 4 });
    assert.deepEqual(view(cached), [4, 10, 5]);
    assert.deepEqual(view(cached), view(reloaded));
    assert.equal(cached.manual_watched_absolute_number, 14);
    assert.deepEqual({ initial, other }, snapshot);
  });

  it("completed then watching restores the saved manual position after reload", () => {
    const saved = { ...raw, manual_watched_season_number: 2, manual_watched_episode_number: 3 };
    const mapped = map(saved);
    const item = { ...saved, ...mapped };
    const complete = resolveLibraryItemProgress(item, ["completed"]);
    const completedReload = getLibraryProgressFields({ ...saved, statuses: ["completed"] }, seasons, rows);
    assert.equal(complete.effective_watched_through, 10);
    assert.equal(complete.effective_watched_through, completedReload.effective_watched_through);
    assert.equal(resolveLibraryItemProgress(item, ["watching"]).effective_watched_through, 3);
    assert.equal(item.manual_watched_absolute_number, 13);
    assert.equal(item.manual_watched_episode_number, 3);
  });

  it("resetting manual progress returns to the same season's checked position", () => {
    const initial = { ...raw, ...map(), library_item_id: "season-two" } as LibraryListItem;
    const changed = withLibraryManualProgress(initial, { seasonNumber: 2, episodeNumber: 1 });
    const reset = withLibraryManualProgress(changed, null);
    assert.deepEqual(view(reset), [3, 10, 4]);
    assert.equal(reset.progress_source, "episode_progress");
    assert.equal(reset.manual_watched_absolute_number, null);
  });

  it("does not borrow whole-work totals or progress when the selected season metadata is missing", () => {
    const missing = getLibraryProgressFields(raw, seasons.slice(0, 1), rows);
    assert.deepEqual(view(missing), [0, null, 1]);
    assert.equal(missing.watched_episode_count, 0);
    assert.equal(missing.derived_watched_through, null);
    const unknown = getLibraryProgressFields(raw, [seasons[0]!, { ...seasons[1]!, episode_count: null }], rows);
    assert.deepEqual(view(unknown), [3, null, 4]);
  });

  it("preserves an AniList third installment's actual season 1 and registration identity", () => {
    const anime = { ...raw, source_api: "anilist" as const, content_type: "anime" as const, season_number: 3,
      manual_watched_season_number: 1, manual_watched_episode_number: 3 };
    const fields = getLibraryProgressFields(anime, seasons.slice(0, 1), rows.slice(0, 3));
    assert.deepEqual(view(fields), [3, 10, 4]);
    assert.equal(anime.season_number, 3);
    assert.equal(fields.manual_watched_absolute_number, 3);
  });

  it("normalizes joined episode arrays and ignores unassigned episodes for a season", () => {
    const fields = getLibraryProgressFields(raw, seasons, [
      { content_id: "work", episode_id: "s2-3", episodes: [{ season_id: "s2", episode_number: 3 }] },
      { content_id: "work", episode_id: "unknown", episodes: null }
    ]);
    assert.deepEqual(view(fields), [3, 10, 4]);
    assert.equal(fields.watched_episode_count, 1);
  });
});


describe("season manual pointer synchronization", () => {
  it("keeps season two episode zero in season two after unchecking its first episode", () => {
    const saved = { ...raw, manual_watched_season_number: 2, manual_watched_episode_number: 1 };
    const item = { ...saved, ...map(saved) } as LibraryListItem;
    assert.deepEqual(libraryManualProgressAfterToggle(item, 2, 1, false), { seasonNumber: 2, episodeNumber: 0 });
    assert.equal(libraryManualProgressAfterToggle(item, 1, 1, false), null);
    assert.equal(item.manual_watched_absolute_number, 11);
  });

  it("synchronizes legacy null-season manual positions in the registration's relative scope", () => {
    const saved = { ...raw, manual_watched_season_number: null, manual_watched_episode_number: 3 };
    const item = { ...saved, ...map(saved) } as LibraryListItem;
    assert.deepEqual(libraryManualProgressAfterToggle(item, 2, 3, false), { seasonNumber: 2, episodeNumber: 2 });
    assert.equal(item.manual_watched_season_number, null);
    assert.equal(item.manual_watched_absolute_number, 3);
  });

  it("does not borrow a different season's manual position without selected-season metadata", () => {
    const saved = { ...raw, manual_watched_season_number: 1, manual_watched_episode_number: 3 };
    const fields = getLibraryProgressFields(saved, seasons.slice(0, 1), rows);
    assert.deepEqual(view(fields), [0, null, 1]);
    assert.equal(fields.manual_watched_absolute_number, 3);
    assert.equal(fields.progress_source, "none");
  });
});


describe("unknown early-airing episode totals", () => {
  it("keeps a published first episode separate from an unknown total and permits its manual position", async () => {
    const { normalizeManualEpisodeInput } = await import("./episodeProgress");
    const { resolveEpisodeChoiceMode } = await import("./contentDetailView");
    const inputs = [null, 0].map((episode_count) => [{ ...seasons[1]!, episode_count }]);
    const snapshot = structuredClone(inputs);
    const observed = inputs.map((metadata) => {
      const fields = getLibraryProgressFields(raw, metadata, []);
      const selected = fields.season_episode_counts[0]!;
      return {
        total: fields.episode_count,
        seasonTotal: selected.episode_count,
        choices: resolveEpisodeChoiceMode({
          seasonEpisodeCount: selected.episode_count,
          totalEpisodes: fields.episode_count,
          releasedEpisodes: [{ episode_number: 1 }]
        }),
        input: normalizeManualEpisodeInput({
          rawEpisodeNumber: "1", seasonNumber: 2,
          seasons: fields.season_episode_counts, totalEpisodes: fields.episode_count
        }),
        progress: view(fields)
      };
    });
    assert.deepEqual(inputs, snapshot);
    const expected = {
      total: null, seasonTotal: null, choices: { kind: "released", numbers: [1] },
      input: { ok: true, episodeNumber: 1 }, progress: [0, null, 1]
    };
    assert.deepEqual(observed, [expected, expected]);
  });

  it("keeps the same season's saved position and other registration when zero metadata is later completed", () => {
    const initialSeasons = [seasons[0]!, { ...seasons[1]!, episode_count: 0 }];
    const completedSeasons = initialSeasons.map((season) => season.id === "s2"
      ? { ...season, episode_count: 12 } : { ...season });
    const saved = { ...raw, manual_watched_season_number: 2, manual_watched_episode_number: 1 };
    const snapshot = structuredClone({ initialSeasons, completedSeasons, saved, rows });
    const before = getLibraryProgressFields(saved, initialSeasons, rows);
    const after = getLibraryProgressFields(saved, completedSeasons, rows);
    assert.deepEqual(view(before), [1, null, 2]);
    assert.deepEqual(view(after), [1, 12, 2]);
    assert.equal(before.manual_watched_absolute_number, after.manual_watched_absolute_number);
    assert.deepEqual(view(getLibraryProgressFields({ ...raw, season_number: 1 }, initialSeasons, rows)),
      view(getLibraryProgressFields({ ...raw, season_number: 1 }, completedSeasons, rows)));
    assert.deepEqual(initialSeasons.map((season) => season.id), completedSeasons.map((season) => season.id));
    assert.equal(getLibraryProgressFields({ ...saved, statuses: ["completed"] }, completedSeasons, rows).effective_watched_through, 12);
    assert.equal(resolveLibraryItemProgress({ ...saved, ...after }, ["watching"]).effective_watched_through, 1);
    assert.deepEqual({ initialSeasons, completedSeasons, saved, rows }, snapshot);
  });

  it("does not turn a known season plus a zero-count season into a partial whole-work total", () => {
    const metadata = [{ ...seasons[0]!, episode_count: 12 }, { ...seasons[1]!, episode_count: 0 }];
    const whole = { ...raw, season_number: null, manual_watched_season_number: 2, manual_watched_episode_number: 1 };
    const snapshot = structuredClone({ metadata, whole, rows });
    const fields = getLibraryProgressFields(whole, metadata, rows);
    assert.deepEqual(view(fields), [13, null, 14]);
    assert.deepEqual(fields.season_episode_counts, [
      { season_number: 1, episode_count: 12 }, { season_number: 2, episode_count: null }
    ]);
    for (const episode_count of [1, 12]) {
      const known = getLibraryProgressFields(raw, [{ ...seasons[1]!, episode_count }], []);
      assert.deepEqual(view(known), [0, episode_count, 1]);
      assert.equal(known.season_episode_counts[0]!.episode_count, episode_count);
    }
    assert.deepEqual({ metadata, whole, rows }, snapshot);
  });
});
