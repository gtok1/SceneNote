import { hasNonDramaGenre } from "../_shared/dramaClassification.ts";
import { compactSearchText } from "./adapters/normalize.ts";
import type { ExternalSource, SearchResult } from "./adapters/types.ts";
import { VERIFIED_TITLE_ALIAS_RECORDS } from "./verifiedTitleAliasData.ts";

export interface VerifiedTitleAlias {
  source: "anilist" | "tvmaze";
  externalId: string;
  media: "anime-tv" | "drama-tv";
  year: number;
  providerTitles: readonly string[];
  aliases: readonly string[];
  evidence: readonly string[];
  verifiedAt: string;
}

const MAX_TARGETS = 2;
const CACHE_VERSION = "verified-title-alias-v1";
const SOURCES = new Set(["tmdb", "anilist", "kitsu", "tvmaze"]);
const CONTENT_TYPES = new Set(["anime", "kdrama", "jdrama", "movie", "other"]);
const PUBLIC_RESULT_FIELDS = {
  external_source: true, external_id: true, content_type: true, title_primary: true,
  title_original: true, poster_url: true, overview: true, localized_overview: true,
  air_year: true, air_date: true, end_date: true, has_seasons: true, episode_count: true,
  genres: true, origin_country: true, original_language: true, anime_format: true,
  equivalent_results: true, matched_people: true, duplicate_hint: true, match_titles: true,
  matched_via: true, season_number: true, title_is_synthesized: true, resolved_from_id: true,
  filter_match: true, series_title: true
} satisfies Record<keyof SearchResult, true>;
const PUBLIC_IDENTITY_FIELDS = {
  external_source: true, external_id: true, content_type: true, season_number: true
} satisfies Record<keyof NonNullable<SearchResult["equivalent_results"]>[number], true>;
const RESULT_KEYS = new Set(Object.keys(PUBLIC_RESULT_FIELDS));
const IDENTITY_KEYS = new Set(Object.keys(PUBLIC_IDENTITY_FIELDS));

function record(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}
function onlyPublicKeys(value: Record<string, unknown>, allowed: ReadonlySet<string>): boolean {
  return Reflect.ownKeys(value).every(key => typeof key === "string" && allowed.has(key));
}
function text(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
function texts(value: unknown): value is string[] {
  return Array.isArray(value) && value.every(item => typeof item === "string");
}
function nullableText(value: unknown): boolean {
  return value === null || typeof value === "string";
}
function positiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}
function publicEvidence(value: unknown): value is string {
  if (!text(value)) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port;
  } catch { return false; }
}
function validReference(value: unknown): value is VerifiedTitleAlias {
  if (!record(value) || !text(value.externalId) || !/^[1-9]\d*$/.test(value.externalId) ||
    !Number.isSafeInteger(Number(value.externalId)) || !positiveInteger(value.year) || value.year > 9999) return false;
  if (!((value.source === "anilist" && value.media === "anime-tv") ||
    (value.source === "tvmaze" && value.media === "drama-tv"))) return false;
  return texts(value.providerTitles) && value.providerTitles.length > 0 && value.providerTitles.every(text) &&
    texts(value.aliases) && value.aliases.every(text) && Array.isArray(value.evidence) &&
    value.evidence.length > 0 && value.evidence.every(publicEvidence) && text(value.verifiedAt) &&
    Number.isFinite(Date.parse(value.verifiedAt));
}

/** Exact normalized titles only; source policy and pagination stay with the caller. */
export function getVerifiedTitleAliasTargets(
  query: string,
  sources: readonly ExternalSource[],
  page: number,
  records: readonly VerifiedTitleAlias[] = VERIFIED_TITLE_ALIAS_RECORDS
): VerifiedTitleAlias[] {
  if (typeof query !== "string" || page !== 1) return [];
  const compact = compactSearchText(query);
  if (!compact) return [];
  const active = new Set(sources);
  const targets: VerifiedTitleAlias[] = [];
  const seen = new Set<string>();
  for (const reference of records) {
    if (!validReference(reference) || !active.has(reference.source) ||
      ![...reference.aliases, ...reference.providerTitles].some(title => compactSearchText(title) === compact)) continue;
    const identity = JSON.stringify([reference.source, reference.externalId, reference.media, reference.year]);
    if (seen.has(identity)) continue;
    seen.add(identity);
    targets.push(reference);
    if (targets.length === MAX_TARGETS) break;
  }
  return targets;
}

/** Validate an untrusted public cache row as well as a fresh normalized response. */
export function isVerifiedTitleResult(value: unknown, reference: VerifiedTitleAlias): value is SearchResult {
  if (!validReference(reference) || !record(value) || !onlyPublicKeys(value, RESULT_KEYS) || value.external_source !== reference.source ||
    value.external_id !== reference.externalId || value.air_year !== reference.year || !text(value.title_primary) ||
    !nullableText(value.title_original) || !nullableText(value.poster_url) || !nullableText(value.overview) ||
    typeof value.has_seasons !== "boolean" ||
    !(value.episode_count === null || typeof value.episode_count === "number" && Number.isSafeInteger(value.episode_count) && value.episode_count >= 0)) return false;
  for (const key of ["genres", "origin_country", "match_titles", "matched_people"] as const) {
    if (value[key] !== undefined && !texts(value[key])) return false;
  }
  for (const key of ["air_date", "end_date", "localized_overview", "series_title"] as const) {
    if (value[key] !== undefined && !nullableText(value[key])) return false;
  }
  for (const key of ["original_language", "anime_format", "resolved_from_id"] as const) {
    if (value[key] !== undefined && typeof value[key] !== "string") return false;
  }
  for (const key of ["title_is_synthesized", "duplicate_hint", "filter_match"] as const) {
    if (value[key] !== undefined && typeof value[key] !== "boolean") return false;
  }
  if (value.season_number !== undefined && !positiveInteger(value.season_number)) return false;
  if (value.matched_via !== undefined && value.matched_via !== "direct" && value.matched_via !== "season_relation") return false;
  if (value.equivalent_results !== undefined && (!Array.isArray(value.equivalent_results) ||
    !value.equivalent_results.every(item => record(item) && onlyPublicKeys(item, IDENTITY_KEYS) && SOURCES.has(item.external_source as string) &&
      text(item.external_id) && CONTENT_TYPES.has(item.content_type as string) &&
      (item.season_number === undefined || positiveInteger(item.season_number))))) return false;
  if (reference.media === "anime-tv") {
    if (value.content_type !== "anime" || value.anime_format !== "TV" || value.has_seasons !== true) return false;
  } else {
    if (!["other", "kdrama", "jdrama"].includes(value.content_type as string) || value.has_seasons !== true) return false;
    const genres = value.genres as string[] | undefined;
    if (hasNonDramaGenre(genres) || genres?.some(genre => ["gameshow", "variety"].includes(compactSearchText(genre)))) return false;
  }
  const titles = [value.title_primary, value.title_original, ...((value.match_titles as string[] | undefined) ?? [])]
    .filter((title): title is string => typeof title === "string");
  return reference.providerTitles.some(expected => titles.some(title => compactSearchText(title) === compactSearchText(expected)));
}

/** Add verified search evidence only; display metadata and separate release rows stay intact. */
export function appendVerifiedTitleAliases(
  results: readonly SearchResult[],
  references: readonly VerifiedTitleAlias[]
): SearchResult[] {
  return results.map(result => {
    const matching = references.filter(reference => isVerifiedTitleResult(result, reference));
    if (!matching.length) return result;
    const titles = [...(result.match_titles ?? [])];
    const seen = new Set(titles.map(compactSearchText));
    for (const reference of matching) {
      for (const title of [...reference.aliases, ...reference.providerTitles]) {
        const compact = compactSearchText(title);
        if (!seen.has(compact)) { seen.add(compact); titles.push(title); }
      }
    }
    return { ...result, match_titles: titles };
  });
}

/** Every reviewed mapping field affects the cache namespace; unrelated search keys do not. */
export function verifiedTitleAliasCacheScope(reference: VerifiedTitleAlias): string {
  return JSON.stringify([CACHE_VERSION, reference.source, reference.externalId, reference.media, reference.year,
    reference.providerTitles, reference.aliases, reference.evidence, reference.verifiedAt]);
}
