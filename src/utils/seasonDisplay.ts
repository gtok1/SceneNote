import type { LibraryListItem } from "@/types/library";
import { animeReleaseLabel, parseAnimeTitle } from "../../supabase/functions/_shared/searchResultMerge";
import { normalizeTitleForMatch } from "../../supabase/functions/_shared/titleMatch";
import { formatProviderName } from "./providerName";

/**
 * Same "is this season name actually meaningful, or just a generic placeholder" check
 * used by the search adapter's expandAiredSeasons/applyTmdbSeasonMetadata, reimplemented
 * client-side so the library list can label season-scoped rows distinctly from the
 * whole-work row for the same content. Without this, a season-2 row shows the exact
 * same title as the whole-work/season-1 row, reading as a duplicate rather than a
 * separate season. See docs/17_season_library_tracking_spec.md D-5.
 */
export function createSeasonDisplayTitle(
  baseTitle: string,
  seasonNumber: number | null | undefined,
  seasonName: string | null | undefined
): string {
  if (typeof seasonNumber !== "number") return baseTitle;

  const trimmed = seasonName?.trim();
  const meaningful = trimmed && !/^(?:시즌|season)\s*\d+$/i.test(trimmed) ? trimmed : null;
  if (meaningful) return meaningful;

  const release = parseAnimeTitle(baseTitle);
  return release.season !== null || release.part !== null || release.special
    ? baseTitle
    : `${baseTitle} 시즌 ${seasonNumber}`;
}

export function createLibraryDisplayTitle(
  item: Pick<LibraryListItem, "title_primary" | "season_number" | "source_api">,
  seasonName: string | null | undefined
): string {
  if (item.source_api === "anilist" || item.source_api === "kitsu") return item.title_primary;
  return createSeasonDisplayTitle(item.title_primary, item.season_number, seasonName);
}

type RegistrationItem = Pick<LibraryListItem, "content_type" | "source_api" | "season_number" | "title_primary" | "title_original">;
type MovieRegistration = Pick<RegistrationItem, "source_api" | "season_number"> & { content_type: "movie" };

export function createLibraryRegistrationLabel(item: RegistrationItem | MovieRegistration): string | null {
  if (item.content_type === "movie") return null;
  const provider = formatProviderName(item.source_api);
  if (item.source_api === "anilist") {
    const release = animeReleaseLabel({
      external_source: item.source_api,
      content_type: item.content_type,
      title_primary: item.title_primary,
      title_original: item.title_original
    });
    return release ? `${release} · ${provider}` : provider;
  }
  if (item.source_api === "kitsu") return provider;
  const scope = item.season_number == null ? "작품 전체" : `시즌 ${item.season_number}`;
  return `${scope} · ${provider}`;
}

export function withLibraryRegistrationLabels<T extends RegistrationItem & Pick<LibraryListItem, "search_titles">>(
  items: readonly T[]
): (T & { registration_label: string | null })[] {
  const counts = new Map<string, number>();
  const rows = items.map(item => {
    const keys = new Set<string>();
    if (item.content_type !== "movie") {
      const titles = new Set([item.title_primary, item.title_original, ...(item.search_titles ?? [])]);
      for (const title of titles) {
        if (!title) continue;
        const key = normalizeTitleForMatch(parseAnimeTitle(title).base);
        if ([...key].length >= 2) keys.add(key);
      }
    }
    for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
    return { item, keys: [...keys] };
  });
  return rows.map(({ item, keys }) => ({
    ...item,
    registration_label: keys.some(key => (counts.get(key) ?? 0) > 1) ? createLibraryRegistrationLabel(item) : null
  }));
}

export function createLibraryCardDisplay(
  item: Pick<LibraryListItem, "title_primary" | "registration_label">
): { title: string; registrationLabel: string | null; accessibilityTitle: string } {
  const title = item.title_primary;
  const registrationLabel = item.registration_label ?? null;
  return { title, registrationLabel, accessibilityTitle: registrationLabel ? `${title}, ${registrationLabel}` : title };
}
