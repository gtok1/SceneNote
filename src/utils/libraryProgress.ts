import type { LastWatchedEpisode, LibraryListItem, SeasonEpisodeCount } from "@/types/library";
import { hasKnownEpisodeCount } from "../../supabase/functions/_shared/episodeCache";
import { compareLibraryWatchTimes, parseLibraryWatchTime } from "./librarySort";
import { createSeasonOffsetsByNumber, resolveLibraryItemProgress, selectLibraryProgressSeasons, toAbsoluteEpisodeNumber } from "./episodeProgress";

export interface LibraryProgressSeason extends SeasonEpisodeCount {
  id: string;
  content_id: string;
}

export interface LibraryProgressRow {
  content_id: string;
  episode_id: string;
  watched_at?: string | null;
  episodes?: { season_id: string | null; episode_number: number | null }
    | { season_id: string | null; episode_number: number | null }[] | null;
}

type ProgressItem = Pick<LibraryListItem, "content_type" | "source_api" | "season_number" | "statuses"
  | "manual_watched_season_number" | "manual_watched_episode_number">;

/** Pure service mapping: all counts and positions describe the same registration scope. */
export function getLibraryProgressFields(
  item: ProgressItem,
  seasons: readonly LibraryProgressSeason[],
  rows: readonly LibraryProgressRow[]
) {
  const seasonCounts = seasons.map(({ season_number, episode_count }) => ({
    season_number, episode_count: hasKnownEpisodeCount(episode_count) ? episode_count : null
  }))
    .sort((a, b) => a.season_number - b.season_number);
  const selectedSeasons = selectLibraryProgressSeasons(item, seasons);
  const selectedIds = new Set(selectedSeasons.map((season) => season.id));
  // An unknown season total is not replaced by another season or a partial whole-work sum.
  const episodeCount = selectedSeasons.length > 0 && selectedSeasons.every((season) => hasKnownEpisodeCount(season.episode_count))
    ? selectedSeasons.reduce((total, season) => total + Math.max(0, season.episode_count ?? 0), 0) || null
    : null;
  const offsets = createSeasonOffsetsByNumber(seasonCounts);
  const offsetsById = new Map(seasons.map((season) => [season.id, offsets.get(season.season_number) ?? 0]));
  const watchedIds = new Set<string>();
  let derived: number | null = null;
  for (const row of rows) {
    const episode = Array.isArray(row.episodes) ? row.episodes[0] : row.episodes;
    if (item.season_number !== null && (!episode?.season_id || !selectedIds.has(episode.season_id))) continue;
    watchedIds.add(row.episode_id);
    if (episode?.episode_number && episode.episode_number > 0) {
      const offset = item.season_number === null ? offsetsById.get(episode.season_id ?? "") ?? 0 : 0;
      derived = Math.max(derived ?? 0, offset + episode.episode_number);
    }
  }
  const fields = {
    episode_count: episodeCount,
    watched_episode_count: watchedIds.size,
    derived_watched_through: derived,
    last_watched_episode: getLastWatchedEpisode(item, seasons, rows),
    last_watched_event_at: getLastWatchedEventAt(item, seasons, rows),
    manual_watched_absolute_number: toAbsoluteEpisodeNumber(
      item.manual_watched_season_number, item.manual_watched_episode_number, offsets
    ),
    season_episode_counts: seasonCounts
  };
  return { ...fields, ...resolveLibraryItemProgress({ ...item, ...fields }, item.statuses) };
}

/** A maximum episode number is a progress summary, not a viewing timestamp. */
function getLastWatchedEpisode(
  item: ProgressItem,
  seasons: readonly LibraryProgressSeason[],
  rows: readonly LibraryProgressRow[]
): LastWatchedEpisode | null {
  if (item.content_type === "movie") return null;
  const byId = new Map(seasons.map((season) => [season.id, season]));
  const selectedIds = new Set(selectLibraryProgressSeasons(item, seasons).map((season) => season.id));
  const candidates = rows.filter((row) => {
    const episode = Array.isArray(row.episodes) ? row.episodes[0] : row.episodes;
    // An unassigned record could belong to this season; do not silently call an older row latest.
    return item.season_number === null || !episode?.season_id ||
      !byId.has(episode.season_id) || selectedIds.has(episode.season_id);
  });
  if (!candidates.length || candidates.some((row) => !row.watched_at || !Number.isFinite(Date.parse(row.watched_at)))) return null;
  const latestAt = candidates.reduce((latest, row) => Math.max(latest, Date.parse(row.watched_at!)), -Infinity);
  const latest = candidates.filter((row) => Date.parse(row.watched_at!) === latestAt);
  if (new Set(latest.map((row) => row.episode_id)).size !== 1) return null;
  const row = latest[0]!;
  const episode = Array.isArray(row.episodes) ? row.episodes[0] : row.episodes;
  const season = byId.get(episode?.season_id ?? "");
  if (!row.episode_id || !episode || !season || season.content_id !== row.content_id ||
      !Number.isSafeInteger(season.season_number) || season.season_number < 1 ||
      !Number.isSafeInteger(episode.episode_number) || (episode.episode_number ?? 0) < 1) return null;
  return { episode_id: row.episode_id, season_number: season.season_number,
    episode_number: episode.episode_number!, watched_at: row.watched_at! };
}

/** A known viewing instant does not require a displayable episode, but does require the item's scope. */
function getLastWatchedEventAt(item: ProgressItem, seasons: readonly LibraryProgressSeason[], rows: readonly LibraryProgressRow[]): string | null {
  const byId = new Map(seasons.map((season) => [season.id, season]));
  const selected = new Set(selectLibraryProgressSeasons(item, seasons).map((season) => season.id));
  let latestCandidate: string | null = null;
  let latestScoped: string | null = null;
  for (const row of rows) {
    const episode = Array.isArray(row.episodes) ? row.episodes[0] : row.episodes;
    const season = byId.get(episode?.season_id ?? "");
    const knownSeason = season?.content_id === row.content_id ? season : null;
    if (item.season_number !== null && knownSeason && !selected.has(knownSeason.id)) continue;
    if (!parseLibraryWatchTime(row.watched_at)) return null;
    if (!latestCandidate || compareLibraryWatchTimes(row.watched_at, latestCandidate) < 0) latestCandidate = row.watched_at!;
    const inScope = item.season_number === null || (knownSeason && selected.has(knownSeason.id));
    if (inScope && (!latestScoped || compareLibraryWatchTimes(row.watched_at, latestScoped) < 0)) latestScoped = row.watched_at!;
  }
  // A confirmed season event at the exact latest instant is enough, even with an unassigned tie.
  return latestScoped && compareLibraryWatchTimes(latestScoped, latestCandidate) === 0 ? latestScoped : null;
}
