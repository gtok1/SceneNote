import type { ContentDetailResponse } from "../services/contentSearch";
import type { CastMember, ContentType, SearchResult } from "../types/content";
import { createCrewSummary } from "./contentCrew";
import { formatPersonName } from "./japaneseName";
import { getGenreDisplayName } from "./genre";

export function recommendationCastLabel(contentType: ContentType, genres: readonly string[] = []): "성우" | "출연배우" {
  return contentType === "anime" || genres.some(genre => getGenreDisplayName(genre) === "애니메이션")
    ? "성우" : "출연배우";
}

export function recommendationCastMediaType(contentType: ContentType): "movie" | "tv" {
  return contentType === "movie" ? "movie" : "tv";
}

/** API billing order, with duplicate people/blank names removed before the display limit. */
export function recommendationCastNames(cast: readonly CastMember[], fallbackSource: "tmdb" | "anilist" = "tmdb", limit = 2): string[] {
  const seen = new Set<string>();
  return [...cast].sort((a, b) => a.order - b.order).flatMap(member => {
    const name = member.name.trim();
    const identity = `${member.source ?? fallbackSource}:${member.id}`;
    if (!name || seen.has(identity)) return [];
    seen.add(identity);
    const formatted = formatPersonName({
      source: member.source ?? fallbackSource, name, original_name: member.original_name
    });
    return [formatted.koreanName ?? name];
  }).slice(0, limit);
}

const QUICK_VIEW_NAME_LIMIT = 6;

function nameKey(name: string): string {
  return name.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();
}

export function quickViewCredits(
  item: Pick<SearchResult, "external_source" | "content_type" | "genres"> & { people?: readonly string[] | null },
  detail?: Pick<ContentDetailResponse["content"], "cast" | "crew" | "genres">
) {
  const cast = detail?.cast ?? [];
  const castLabel = recommendationCastLabel(item.content_type, [...(item.genres ?? []), ...(detail?.genres ?? [])]);
  const castNames = recommendationCastNames(cast, item.external_source === "anilist" ? "anilist" : "tmdb", QUICK_VIEW_NAME_LIMIT);
  const crew = createCrewSummary(detail?.crew);
  const displayedCrew = new Set(crew.parts.flatMap(part => part.names));
  const creditedPeople = [...cast, ...(detail?.crew ?? []).filter(member => displayedCrew.has(member.name.trim()))];
  const knownNames = new Set([
    ...castNames,
    ...creditedPeople.flatMap(member => [member.name, member.original_name ?? ""])
  ].map(nameKey));

  // Feed people have no reliable role. Keep them separate from the detailed credits.
  const participants: string[] = [];
  for (const name of item.people ?? []) {
    const key = nameKey(name);
    if (!key || knownNames.has(key)) continue;
    knownNames.add(key);
    participants.push(name.trim());
    if (participants.length === QUICK_VIEW_NAME_LIMIT) break;
  }
  return { castLabel, castNames, participants, crewText: crew.text };
}
