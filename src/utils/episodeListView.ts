import type { Episode } from "@/types/content";
import type { LibraryListItem } from "@/types/library";
import { formatCalendarDate } from "./contentMetaDisplay";
import { createSeasonOffsetsByNumber, toSeasonRelativeEpisodeNumber } from "./episodeProgress";

export type EpisodeListItemSource = Pick<LibraryListItem,
  "season_number" | "season_episode_counts" | "effective_watched_through" |
  "next_episode_number" | "progress_source" | "episode_count">;

export type EpisodeRowAvailability = {
  releasedEpisodeNumber: number | null; upcomingEpisodeNumber: number | null; nextAirDate: string | null;
};

/** Spoken name of an episode row: the visible pieces, separated (docs/159 D-5). */
export function episodeRowLinkLabel(input: {
  episodeNumber: number;
  title: string | null;
  watchedThrough: boolean;
  next: boolean;
  meta: string;
}): string {
  const { episodeNumber, title, watchedThrough, next, meta } = input;
  return [
    `${episodeNumber}화${title ? ` ${title}` : ""}`,
    watchedThrough ? "여기까지 봤어요" : null,
    next ? "다음 화" : null,
    meta
  ].filter(Boolean).join(", ");
}

function hasUnknownEarlierSeason(item: EpisodeListItemSource, seasonNumber: number) {
  return item.season_episode_counts.some(season => season.season_number < seasonNumber && season.episode_count === null);
}

/** Season-relative marker numbers for the shown season. The watched marker is manual-only (docs/12 D-4). */
export function episodeListMarkers(item: EpisodeListItemSource | undefined, seasonNumber: number | null):
  { watchedThrough: number | null; next: number | null } {
  const empty = { watchedThrough: null, next: null };
  if (!item || item.progress_source === "none" || seasonNumber === null) return empty;
  const season = item.season_episode_counts.find(value => value.season_number === seasonNumber);
  const isWhole = item.season_number === null;
  const offset = isWhole ? createSeasonOffsetsByNumber(item.season_episode_counts).get(seasonNumber) : 0;
  if (offset === undefined || (isWhole && hasUnknownEarlierSeason(item, seasonNumber))) return empty;
  const count = season?.episode_count ?? (isWhole ? null : item.episode_count);
  const relative = (number: number | null) => {
    if (number === null) return null;
    const value = number - offset;
    return value >= 1 && (count === null || value <= count) ? value : null;
  };
  return {
    watchedThrough: item.progress_source === "manual" ? relative(item.effective_watched_through) : null,
    next: relative(item.next_episode_number)
  };
}

/** Row to place at the list top on first open: the row just above the next episode (docs/157 D-2). */
export function episodeListInitialAnchorId(episodes: readonly Pick<Episode, "id" | "episode_number">[], next: number | null): string | null {
  if (next === null) return null;
  const index = episodes.findIndex(row => row.episode_number === next);
  return index > 1 ? episodes[index - 1]!.id : null;
}

/** Choose the requested or registered season first, then the known season of the next episode. */
export function initialEpisodeSeasonNumber({ requestedSeason, item }: { requestedSeason?: string; item?: EpisodeListItemSource }): number | null {
  if (requestedSeason && /^\d+$/.test(requestedSeason) && Number.isSafeInteger(Number(requestedSeason))) return Number(requestedSeason);
  if (!item) return null;
  if (item.season_number !== null) return item.season_number;
  if (item.progress_source === "none" || item.next_episode_number === null) return null;
  const { seasonNumber } = toSeasonRelativeEpisodeNumber(item.next_episode_number, item.season_episode_counts);
  return seasonNumber !== null && !hasUnknownEarlierSeason(item, seasonNumber) ? seasonNumber : null;
}

/** Resolve the registration without guessing between several season registrations (docs/157 D-5). */
export function findEpisodeScreenLibraryItem<T extends Pick<LibraryListItem, "content_id" | "library_item_id" | "season_number">>(
  rows: readonly T[] | undefined, input: { contentId: string; libraryItemId?: string; season?: string }
): T | undefined {
  const matches = rows?.filter(row => row.content_id === input.contentId) ?? [];
  if (input.libraryItemId) return matches.find(row => row.library_item_id === input.libraryItemId);
  if (input.season !== undefined) return matches.find(row => row.season_number === Number(input.season));
  return matches.find(row => row.season_number === null) ?? (matches.length === 1 ? matches[0] : undefined);
}

/** Show an airing label only for episodes beyond the last confirmed release. */
export function episodeRowAiringLabel(episodeNumber: number, availability: EpisodeRowAvailability | null | undefined): string | null {
  if (availability?.releasedEpisodeNumber == null || episodeNumber <= availability.releasedEpisodeNumber) return null;
  const date = episodeNumber === availability.upcomingEpisodeNumber ? formatCalendarDate(availability.nextAirDate) : null;
  return date ? `${date} 공개 예정` : "공개 전";
}

/** Moved from EpisodeSelector createProgressSummary; adds the manual source. */
export function episodeListSummary(item: EpisodeListItemSource): string {
  const watched = item.effective_watched_through;
  const summary = item.episode_count === null ? `현재 ${watched}화까지 시청` : `${watched}/${item.episode_count}화 시청`;
  const next = item.episode_count !== null && item.next_episode_number === null
    ? "모든 화 시청" : `다음 ${item.next_episode_number ?? watched + 1}화`;
  return [summary, ...(item.progress_source === "manual" ? ["직접 설정"] : []), next].join(" · ");
}

export function episodeScreenHeading(input: { title: string | null | undefined; seasonNumber: number | null }): string {
  const base = input.title?.trim() || "에피소드";
  return input.seasonNumber === null ? base : `${base} · 시즌 ${input.seasonNumber}`;
}
