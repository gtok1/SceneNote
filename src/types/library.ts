import type { CastMember, CrewMember, Content, ContentType, ExternalSource } from "./content";

export type WatchStatus = "wishlist" | "watching" | "completed" | "recommended" | "not_recommended" | "dropped";

export type LibraryStatusFilter = WatchStatus | "all";

export type EpisodeProgressSource = "manual" | "episode_progress" | "none" | "completed";

export interface SeasonEpisodeCount {
  season_number: number;
  episode_count: number | null;
}

export interface LibraryItem {
  id: string;
  user_id: string;
  content_id: string;
  status: WatchStatus;
  status_flags: WatchStatus[];
  watch_count: number;
  first_watched_at: string | null;
  last_watched_at: string | null;
  manual_watched_season_number: number | null;
  manual_watched_episode_number: number | null;
  manual_progress_updated_at: string | null;
  added_at: string;
  updated_at: string;
  content: Content | null;
}

export interface LastWatchedEpisode {
  episode_id: string;
  season_number: number;
  episode_number: number;
  watched_at: string;
}

export interface LibraryListItem {
  library_item_id: string;
  status: WatchStatus;
  statuses: WatchStatus[];
  added_at: string;
  updated_at: string;
  first_watched_at: string | null;
  last_watched_at: string | null;
  content_id: string;
  title_primary: string;
  title_original: string | null;
  /** Read-only title aliases, enriched before status selection; never a registration identity. */
  search_titles?: string[];
  /** 표시 전용. 서비스가 상태 선택 전 전체 목록에서 붙인다. 없으면 범위 줄을 그리지 않는다. */
  registration_label?: string | null;
  poster_url: string | null;
  content_type: ContentType;
  source_api: ExternalSource;
  source_id: string;
  air_year: number | null;
  air_date: string | null;
  end_date: string | null;
  cast: CastMember[];
  crew?: CrewMember[];
  rating: number | null;
  one_line_review: string | null;
  /** Progress fields use the registration scope: whole work or the registered actual season. */
  episode_count: number | null;
  watched_episode_count: number;
  derived_watched_through: number | null;
  /** Latest actual episode record by watched_at; never inferred from cumulative progress. */
  last_watched_episode?: LastWatchedEpisode | null;
  /** Last actual scoped episode-check instant, independent of whether its episode label is known. */
  last_watched_event_at?: string | null;
  next_episode_number: number | null;
  manual_watched_season_number: number | null;
  manual_watched_episode_number: number | null;
  /** Whole-work absolute position retained for episode-toggle synchronization; never persisted. */
  manual_watched_absolute_number: number | null;
  progress_source: EpisodeProgressSource;
  effective_watched_through: number;
  season_episode_counts: SeasonEpisodeCount[];
  manual_progress_available: boolean;
  genres: string[];
  watch_count: number;
  /** null이면 작품 전체 등록. 1 이상이면 해당 시즌만 등록 (migration 0021). */
  season_number: number | null;
  pin_count?: number;
}

export interface EpisodeProgress {
  id: string;
  user_id: string;
  episode_id: string;
  content_id: string;
  watched_at: string;
  created_at: string;
}
