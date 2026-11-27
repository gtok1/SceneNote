import type { LibraryListItem } from "@/types/library";

/** Only an actual, scoped episode record can label the last viewing. */
export function createLastWatchedEpisodeLabel(
  item: Pick<LibraryListItem, "content_type" | "last_watched_episode">
): string | null {
  const episode = item.last_watched_episode;
  if (item.content_type === "movie" || !episode) return null;
  return `시즌 ${episode.season_number} · ${episode.episode_number}화까지 시청`;
}
