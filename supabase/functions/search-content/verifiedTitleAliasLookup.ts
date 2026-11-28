import { normalizeAniListItem, type AniListMedia } from "./adapters/anilist.ts";
import { normalizeTvmazeItem } from "./adapters/tvmaze.ts";
import type { SearchResult } from "./adapters/types.ts";
import { isVerifiedTitleResult, type VerifiedTitleAlias } from "./verifiedTitleAliases.ts";

const ANILIST_ID_QUERY = `
  query VerifiedTitleAlias($id: Int!) {
    Media(id: $id, type: ANIME) {
      id type format
      title { romaji english native }
      synonyms coverImage { large } description(asHtml: false)
      startDate { year month day } episodes genres countryOfOrigin
    }
  }
`;

type RecordValue = Record<string, unknown>;
const record = (value: unknown): value is RecordValue => typeof value === "object" && value !== null && !Array.isArray(value);
const nullableString = (value: unknown) => value == null || typeof value === "string";
const stringArray = (value: unknown) => value == null || Array.isArray(value) && value.every(item => typeof item === "string");

/** Exact public identity lookup only; this never searches, translates or expands seasons. */
export async function lookupVerifiedTitleAlias(
  reference: VerifiedTitleAlias,
  signal: AbortSignal,
  options: { anilistUrl?: string; tvmazeUrl?: string } = {}
): Promise<SearchResult | null> {
  signal.throwIfAborted();
  const id = Number(reference.externalId);
  if (!Number.isSafeInteger(id) || id <= 0 || String(id) !== reference.externalId ||
    !Number.isInteger(reference.year) || reference.year <= 0) return null;
  if (reference.source === "anilist" && reference.media !== "anime-tv" ||
    reference.source === "tvmaze" && reference.media !== "drama-tv" ||
    !["anilist", "tvmaze"].includes(reference.source)) return null;

  try {
    const response = reference.source === "anilist"
      ? await fetch(options.anilistUrl ?? "https://graphql.anilist.co", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: ANILIST_ID_QUERY, variables: { id } }), signal
      })
      : await fetch(`${(options.tvmazeUrl ?? "https://api.tvmaze.com").replace(/\/+$/, "")}/shows/${id}`, { signal });
    signal.throwIfAborted();
    if (response.status === 404) return null;
    if (!response.ok) throw new Error("Lookup failed");
    const payload: unknown = await response.json();
    signal.throwIfAborted();

    let result: SearchResult | null;
    if (reference.source === "anilist") {
      if (!record(payload)) return null;
      if (payload.errors != null && (!Array.isArray(payload.errors) || payload.errors.length > 0)) {
        throw new Error("GraphQL lookup failed");
      }
      const media = record(payload.data) ? payload.data.Media : null;
      if (!isAniListTv(media, id, reference.year)) return null;
      result = normalizeAniListItem(media);
    } else {
      if (!isScriptedShow(payload, id, reference.year)) return null;
      result = normalizeTvmazeItem({ show: payload });
    }
    return result && result.title_primary.trim() && isVerifiedTitleResult(result, reference) ? result : null;
  } catch {
    signal.throwIfAborted();
    // Provider payloads/network errors can contain URLs or other details; do not echo them.
    throw new Error(`${reference.source}: verified title lookup failed`);
  }
}

function isAniListTv(value: unknown, id: number, year: number): value is AniListMedia {
  if (!record(value) || value.id !== id || value.type !== "ANIME" || value.format !== "TV" ||
    !record(value.startDate) || value.startDate.year !== year || !record(value.title)) return false;
  if (![value.title.romaji, value.title.english, value.title.native].every(nullableString) ||
    !stringArray(value.synonyms) || !stringArray(value.genres) || !nullableString(value.description) ||
    !nullableString(value.countryOfOrigin)) return false;
  if (value.episodes != null && (typeof value.episodes !== "number" || !Number.isSafeInteger(value.episodes) || value.episodes < 0)) return false;
  if (value.coverImage != null && (!record(value.coverImage) || !nullableString(value.coverImage.large))) return false;
  return [value.startDate.month, value.startDate.day].every(part => part == null || typeof part === "number" && Number.isInteger(part));
}

type TvmazeShow = NonNullable<Parameters<typeof normalizeTvmazeItem>[0]["show"]>;
function isScriptedShow(value: unknown, id: number, year: number): value is TvmazeShow {
  if (!record(value) || value.id !== id || value.type !== "Scripted" || typeof value.name !== "string" ||
    typeof value.premiered !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value.premiered) ||
    Number(value.premiered.slice(0, 4)) !== year || !stringArray(value.genres) || !nullableString(value.summary)) return false;
  if (value.image != null && (!record(value.image) || ![value.image.medium, value.image.original].every(nullableString))) return false;
  return [value.network, value.webChannel].every(channel => channel == null || record(channel) &&
    (channel.country == null || record(channel.country) && nullableString(channel.country.code)));
}
