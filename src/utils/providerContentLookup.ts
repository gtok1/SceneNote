import type { ContentType, SearchResult } from "../types/content";

export interface ProviderContentReference {
  source: "anilist" | "tmdb" | "tvmaze";
  externalId: string;
  mediaType?: "tv" | "movie";
}

const contentTypes = new Set<ContentType>(["anime", "kdrama", "jdrama", "movie", "other"]);
const sources = new Set(["anilist", "tmdb", "kitsu", "tvmaze"]);

function positiveId(value: string): string | null {
  if (!/^\d+$/.test(value)) return null;
  const number = Number(value);
  return Number.isSafeInteger(number) && number > 0 ? String(number) : null;
}

function validSlug(value: string | undefined): boolean {
  if (value === undefined) return true;
  try {
    const decoded = decodeURIComponent(value);
    return decoded.length > 0 && decoded !== "." && decoded !== ".." && !/[/\\\u0000-\u0020\u007f]/.test(decoded);
  } catch { return false; }
}

/** Extract only a known provider identity. The pasted address is never fetched. */
export function parseProviderContentReference(input: string): ProviderContentReference | null {
  if (typeof input !== "string") return null;
  const text = input.trim();
  if (text.length > 2048 || text.includes("\\") || /[\u0000-\u001f\u007f]/.test(text)) return null;
  // Check the original path as URL() would otherwise normalize ../ segments.
  const original = /^https:\/\/([^/?#]+)([^?#]*)/i.exec(text);
  if (!original || /[@%]/.test(original[1]!)) return null;
  let url: URL;
  try { url = new URL(text); } catch { return null; }
  if (url.protocol !== "https:" || url.username || url.password || url.port) return null;
  const host = url.hostname.toLowerCase();
  const pathname = original[2]!;
  let match: RegExpExecArray | null;
  if (host === "anilist.co" || host === "www.anilist.co") {
    match = /^\/anime\/(\d+)(?:\/([^/]+))?\/?$/.exec(pathname);
    const externalId = match ? positiveId(match[1]!) : null;
    return externalId && validSlug(match?.[2]) ? { source: "anilist", externalId } : null;
  }
  if (host === "themoviedb.org" || host === "www.themoviedb.org") {
    match = /^\/(tv|movie)\/(\d+)(?:-([^/]+))?\/?$/.exec(pathname);
    const externalId = match ? positiveId(match[2]!) : null;
    return externalId && validSlug(match?.[3])
      ? { source: "tmdb", externalId, mediaType: match![1] as "tv" | "movie" } : null;
  }
  if (host === "tvmaze.com" || host === "www.tvmaze.com") {
    match = /^\/shows\/(\d+)(?:\/([^/]+))?\/?$/.exec(pathname);
    const externalId = match ? positiveId(match[1]!) : null;
    return externalId && validSlug(match?.[2]) ? { source: "tvmaze", externalId, mediaType: "tv" } : null;
  }
  return null;
}

function record(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value as Record<string, unknown> : null;
}

function nullableString(value: unknown): value is string | null | undefined {
  return value == null || typeof value === "string";
}

function strings(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === "string");
}

/** A direct lookup stays a provider work, never an inferred season or alias. */
export function providerContentLookupResult(reference: ProviderContentReference, detail: unknown): SearchResult | null {
  if (typeof reference.externalId !== "string" || positiveId(reference.externalId) !== reference.externalId) return null;
  if (reference.source === "tmdb" && reference.mediaType !== "tv" && reference.mediaType !== "movie") return null;
  if (reference.source === "anilist" && reference.mediaType !== undefined) return null;
  if (reference.source === "tvmaze" && reference.mediaType !== undefined && reference.mediaType !== "tv") return null;
  if (!["anilist", "tmdb", "tvmaze"].includes(reference.source)) return null;
  const content = record(record(detail)?.content);
  if (!content || content.external_source !== reference.source || content.external_id !== reference.externalId ||
    typeof content.title_primary !== "string" || !content.title_primary.trim() ||
    !contentTypes.has(content.content_type as ContentType) || typeof content.has_seasons !== "boolean") return null;
  const contentType = content.content_type as ContentType;
  if (reference.source === "anilist" && contentType !== "anime") return null;
  if (reference.source === "tmdb" && (reference.mediaType === "movie"
    ? contentType !== "movie" || content.has_seasons : contentType === "movie" || !content.has_seasons)) return null;
  if (reference.source === "tvmaze" && (contentType === "movie" || !content.has_seasons)) return null;
  if (![content.title_original, content.poster_url, content.overview].every(nullableString)) return null;
  if (content.air_year != null && (!Number.isInteger(content.air_year) ||
    (content.air_year as number) < 1 || (content.air_year as number) > 9999)) return null;
  if (content.episode_count != null && (!Number.isSafeInteger(content.episode_count) || (content.episode_count as number) < 0)) return null;
  const result: SearchResult = {
    external_source: reference.source, external_id: reference.externalId, content_type: contentType,
    title_primary: content.title_primary, title_original: content.title_original as string | null | undefined ?? null,
    poster_url: content.poster_url as string | null | undefined ?? null,
    overview: content.overview as string | null | undefined ?? null,
    air_year: content.air_year as number | null | undefined ?? null,
    has_seasons: content.has_seasons, episode_count: content.episode_count as number | null | undefined ?? null
  };
  for (const key of ["air_date", "end_date", "localized_overview", "series_title"] as const) {
    if (!nullableString(content[key])) return null;
    if (content[key] !== undefined) result[key] = content[key];
  }
  for (const key of ["genres", "origin_country", "matched_countries", "matched_genres", "match_titles", "matched_people"] as const) {
    if (content[key] !== undefined) {
      if (!strings(content[key])) return null;
      result[key] = [...content[key]];
    }
  }
  if (content.anime_format !== undefined) {
    if (typeof content.anime_format !== "string" || !content.anime_format.trim()) return null;
    result.anime_format = content.anime_format;
  }
  for (const key of ["title_is_synthesized", "duplicate_hint", "filter_match"] as const) {
    if (content[key] !== undefined) {
      if (typeof content[key] !== "boolean") return null;
      result[key] = content[key];
    }
  }
  if (content.equivalent_results !== undefined) {
    if (!Array.isArray(content.equivalent_results)) return null;
    const equivalents: NonNullable<SearchResult["equivalent_results"]> = [];
    for (const value of content.equivalent_results) {
      const item = record(value);
      if (!item || !sources.has(item.external_source as string) || typeof item.external_id !== "string" ||
        !item.external_id || !contentTypes.has(item.content_type as ContentType) ||
        (item.season_number !== undefined && (!Number.isSafeInteger(item.season_number) || (item.season_number as number) < 1))) return null;
      equivalents.push({
        external_source: item.external_source as SearchResult["external_source"], external_id: item.external_id,
        content_type: item.content_type as ContentType,
        ...(item.season_number !== undefined ? { season_number: item.season_number as number } : {})
      });
    }
    result.equivalent_results = equivalents;
  }
  return result;
}
