export type ExternalSource = "tmdb" | "anilist" | "kitsu" | "tvmaze" | "manual";

export type ContentType = "anime" | "kdrama" | "jdrama" | "movie" | "other";

export type MediaTypeFilter = "all" | "anime" | "drama" | "movie";

export interface SearchResult {
  external_source: Exclude<ExternalSource, "manual">;
  external_id: string;
  content_type: ContentType;
  title_primary: string;
  title_original: string | null;
  poster_url: string | null;
  overview: string | null;
  localized_overview?: string | null;
  air_year: number | null;
  air_date?: string | null;
  end_date?: string | null;
  has_seasons: boolean;
  episode_count: number | null;
  genres?: string[];
  /** ISO 3166-1 alpha-2 codes, from TMDB `origin_country`. */
  origin_country?: string[];
  /** Original production language when supplied by the provider; not a country proof. */
  original_language?: string;
  /** Country-set proof from a provider discovery query, not inferred production countries. */
  matched_countries?: string[];
  /** Genre-set proof when a provider query can verify any selected alternative. */
  matched_genres?: string[];
  /** Public provider format, needed to distinguish anime movies from TV/OVA entries. */
  anime_format?: string;
  match_titles?: string[];
  title_is_synthesized?: boolean;
  /** Search-only equivalents of the same release unit; never a DB canonical-ID rewrite. */
  equivalent_results?: Pick<SearchResult, "external_source" | "external_id" | "content_type" | "season_number">[];
  /** 시즌별로 펼쳐진 카드일 때만 존재. 작품 전체 카드면 undefined. */
  season_number?: number;
  duplicate_hint?: boolean;
  matched_people?: string[];
  filter_match?: boolean;
  series_title?: string | null;
}

export type CrewRole = "director" | "writer" | "original" | "creator";

export interface CrewMember {
  id: number;
  name: string;
  original_name: string | null;
  role: CrewRole;
  job: string;
  profile_url: string | null;
}

export interface CastMember {
  source?: "tmdb" | "anilist";
  id: number;
  name: string;
  original_name: string | null;
  character: string | null;
  profile_url: string | null;
  order: number;
}

export interface SearchContentResponse {
  results: SearchResult[];
  sources: string[];
  failedSources: string[];
  cached: boolean;
  query: string;
  normalizedQuery: string;
  total: number;
  page: number;
  hasNextPage: boolean;
  partial: boolean;
  country_filter_limited?: boolean;
  genre_filter_limited?: boolean;
  filtered_out_count?: number;
}

export interface Content {
  id: string;
  content_type: ContentType;
  source_api: ExternalSource;
  source_id: string;
  title_primary: string;
  title_original: string | null;
  poster_url: string | null;
  overview: string | null;
  air_year: number | null;
  air_date: string | null;
  end_date: string | null;
  genres?: string[];
  crew?: CrewMember[];
  created_at: string;
  updated_at: string;
}

export interface Season {
  id: string;
  content_id: string;
  season_number: number;
  title: string | null;
  episode_count: number | null;
  air_year: number | null;
  created_at: string;
  updated_at: string;
}

export interface Episode {
  id: string;
  season_id: string;
  content_id: string;
  episode_number: number;
  title: string | null;
  air_date: string | null;
  duration_seconds: number | null;
  created_at: string;
  updated_at: string;
}
