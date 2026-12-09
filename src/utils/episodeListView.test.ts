import test from "node:test";
import assert from "node:assert/strict";
import type { EpisodeListItemSource } from "./episodeListView";

const seasonItem: EpisodeListItemSource = {
  season_number: 1, season_episode_counts: [{ season_number: 1, episode_count: 26 }],
  effective_watched_through: 23, next_episode_number: 24, progress_source: "manual", episode_count: 26
};
const wholeItem: EpisodeListItemSource = {
  season_number: null,
  season_episode_counts: [{ season_number: 1, episode_count: 12 }, { season_number: 2, episode_count: 12 }],
  effective_watched_through: 15, next_episode_number: 16, progress_source: "manual", episode_count: 24
};
const unknownFirstSeason = {
  ...wholeItem, season_episode_counts: [{ season_number: 1, episode_count: null }, { season_number: 2, episode_count: 12 }]
};

test("157 T-1: manual progress and next episode markers are relative to the displayed season", async () => {
  const { episodeListMarkers } = await import("./episodeListView");
  const cases: [EpisodeListItemSource | undefined, number, number | null, number | null][] = [
    [seasonItem, 1, 23, 24],
    [{ ...seasonItem, progress_source: "episode_progress" }, 1, null, 24],
    [{ ...seasonItem, progress_source: "none" }, 1, null, null],
    [{ ...seasonItem, next_episode_number: null, effective_watched_through: 26 }, 1, 26, null],
    [{ ...seasonItem, next_episode_number: 1, effective_watched_through: 0 }, 1, null, 1],
    [wholeItem, 2, 3, 4], [wholeItem, 1, null, null], [unknownFirstSeason, 2, null, null],
    [undefined, 1, null, null]
  ];
  for (const [item, season, watchedThrough, next] of cases) {
    assert.deepEqual(episodeListMarkers(item, season), { watchedThrough, next }, JSON.stringify([item, season]));
  }
});

test("157 T-2: anchor is the previous listed row, except when the list already starts there", async () => {
  const { episodeListInitialAnchorId } = await import("./episodeListView");
  const rows = Array.from({ length: 26 }, (_, i) => ({ id: String(i + 1), episode_number: i + 1 }));
  for (const [next, expected] of [[24, "23"], [1, null], [2, null], [30, null], [null, null]] as const) {
    assert.equal(episodeListInitialAnchorId(rows, next), expected, String(next));
  }
});

test("157 T-3: select the requested, registered or next season only when the offset is known", async () => {
  const { initialEpisodeSeasonNumber } = await import("./episodeListView");
  assert.equal(initialEpisodeSeasonNumber({ requestedSeason: "2", item: seasonItem }), 2);
  assert.equal(initialEpisodeSeasonNumber({ item: seasonItem }), 1);
  assert.equal(initialEpisodeSeasonNumber({ item: wholeItem }), 2);
  assert.equal(initialEpisodeSeasonNumber({ item: { ...wholeItem, next_episode_number: null } }), null);
  assert.equal(initialEpisodeSeasonNumber({ item: { ...wholeItem, progress_source: "none" } }), null);
  assert.equal(initialEpisodeSeasonNumber({ item: unknownFirstSeason }), null);
});

test("157 T-4: a missing explicit registration never falls back to another row", async () => {
  const { findEpisodeScreenLibraryItem } = await import("./episodeListView");
  const first = { content_id: "work", library_item_id: "first", season_number: 1 };
  const second = { ...first, library_item_id: "second", season_number: 2 };
  const whole = { ...first, library_item_id: "whole", season_number: null };
  const other = { ...first, content_id: "other-work", library_item_id: "other" };
  const input = { contentId: "work" };
  const rows = [other, first, second, whole];
  assert.equal(findEpisodeScreenLibraryItem(rows, { ...input, libraryItemId: "second", season: "1" }), second);
  assert.equal(findEpisodeScreenLibraryItem(rows, { ...input, libraryItemId: "other" }), undefined);
  assert.equal(findEpisodeScreenLibraryItem(rows, { ...input, season: "1" }), first);
  assert.equal(findEpisodeScreenLibraryItem(rows, input), whole);
  assert.equal(findEpisodeScreenLibraryItem([other, second], input), second);
  assert.equal(findEpisodeScreenLibraryItem([first, second], input), undefined);
});

test("157 T-5: label unreleased rows and attach a valid date to the next airing only", async () => {
  const { episodeRowAiringLabel } = await import("./episodeListView");
  const airing = { releasedEpisodeNumber: 23, upcomingEpisodeNumber: 24, nextAirDate: "2026-12-11" };
  assert.equal(episodeRowAiringLabel(23, airing), null);
  assert.equal(episodeRowAiringLabel(24, airing), "2026.12.11 공개 예정");
  assert.equal(episodeRowAiringLabel(25, airing), "공개 전");
  assert.equal(episodeRowAiringLabel(24, { ...airing, releasedEpisodeNumber: null }), null);
  assert.equal(episodeRowAiringLabel(24, { ...airing, nextAirDate: "12/11" }), "공개 전");
});

test("158 T-12: show a full upcoming date or an undated label for an invalid day", async () => {
  const { episodeRowAiringLabel } = await import("./episodeListView");
  const airing = { releasedEpisodeNumber: 23, upcomingEpisodeNumber: 24, nextAirDate: "2026-12-11" };
  assert.equal(episodeRowAiringLabel(24, { ...airing, nextAirDate: "2026-12-32" }), "공개 전");
  assert.equal(episodeRowAiringLabel(24, airing), "2026.12.11 공개 예정");
});

test("159 T-6: speak the episode title, position markers and metadata as distinct phrases", async () => {
  const { episodeRowLinkLabel } = await import("./episodeListView");
  const first = { episodeNumber: 1, title: null, watchedThrough: false, next: false, meta: "2026.08.29 · 68분" };
  assert.equal(episodeRowLinkLabel(first), "1화, 2026.08.29 · 68분");
  assert.equal(episodeRowLinkLabel({ ...first, episodeNumber: 4, title: "재회", watchedThrough: true,
    meta: "2026.09.06 · 62분" }), "4화 재회, 여기까지 봤어요, 2026.09.06 · 62분");
  assert.equal(episodeRowLinkLabel({ ...first, episodeNumber: 2, next: true, meta: "" }), "2화, 다음 화");
  assert.equal(episodeRowLinkLabel({ ...first, episodeNumber: 3, meta: "시청 기록 저장 중…" }), "3화, 시청 기록 저장 중…");
  assert.equal(episodeRowLinkLabel({ ...first, meta: "" }), "1화");
});

test("162 T-7 shows a season in the heading only once its number is known", async () => {
  const { episodeScreenHeading } = await import("./episodeListView");
  for (const [title, seasonNumber, expected] of [
    ["나인 투 식스", 1, "나인 투 식스 · 시즌 1"], ["나인 투 식스", null, "나인 투 식스"], [undefined, null, "에피소드"], ["  ", 2, "에피소드 · 시즌 2"]
  ] as const) assert.equal(episodeScreenHeading({ title, seasonNumber }), expected);
});
