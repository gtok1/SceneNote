import { parseAnimeTitle } from "../../supabase/functions/_shared/searchResultMerge";
import { normalizeTitleForMatch } from "../../supabase/functions/_shared/titleMatch";

interface LibrarySearchTitleItem {
  title_primary: string;
  title_original: string | null;
  content_type: string;
  source_api: string;
  search_titles?: string[];
}

function seriesTitleEvidence(item: LibrarySearchTitleItem) {
  if (item.content_type !== "anime" || item.source_api === "manual" || !item.title_original) return null;
  const original = parseAnimeTitle(item.title_original);
  const titles = [item.title_primary, ...(item.search_titles ?? [])].map(parseAnimeTitle);
  const seasons = new Set([original, ...titles].flatMap(title => title.season === null ? [] : [title.season]));
  const parts = new Set([original, ...titles].flatMap(title => title.part === null ? [] : [title.part]));
  if (seasons.size > 1 || parts.size > 1) return null;
  const season = [...seasons][0] ?? null;
  let nativeBase = original.base.normalize("NFKC").trim();
  if (original.special) nativeBase = nativeBase.replace(/\s*(?:特別編|番外編|OVA|OAD|Specials?)\s*$/iu, "").trim();
  // A native suffix is sequel evidence only when an official title names the same season.
  // Requiring a letter before the digits preserves numeric names and fractions (らんま1/2).
  const numbered = nativeBase.match(/^(.*\p{L})\s*(\d+)$/u);
  if (numbered && season !== null) {
    if (Number(numbered[2]) !== season) return null;
    nativeBase = numbered[1]!;
  }
  // Stricter than release-title matching: punctuation/numbers in proper names remain significant.
  const key = nativeBase.toLocaleLowerCase().replace(/\s+/gu, "");
  if (key.length < 2) return null;
  const localized = titles.filter(title => /[가-힣]/u.test(title.base)).map(title => title.base.trim());
  return { key, localized, season, part: [...parts][0] ?? null,
    special: [original, ...titles].some(title => title.special) };
}

/** Search-only series names; never use these aliases to merge registrations or change titles. */
export function withLibrarySearchTitles<T extends LibrarySearchTitleItem>(items: readonly T[]): (T & { search_titles: string[] })[] {
  const evidence = items.map(seriesTitleEvidence);
  const localizedByNative = new Map<string, Map<string, string>>();
  for (const entry of evidence) {
    if (!entry || entry.special) continue;
    const names = localizedByNative.get(entry.key) ?? new Map<string, string>();
    for (const name of entry.localized) names.set(normalizeTitleForMatch(name), name);
    localizedByNative.set(entry.key, names);
  }
  return items.map((item, index) => {
    const aliases = new Set([item.title_primary, item.title_original ?? "", ...(item.search_titles ?? [])]
      .map(title => title.trim()).filter(Boolean));
    const entry = evidence[index];
    const names = entry ? localizedByNative.get(entry.key) : undefined;
    // No inferred first season or cross-year remake aliases from an unmarked title.
    if (entry?.season !== null && entry?.season !== undefined && names?.size === 1) {
      const base = [...names.values()][0]!;
      aliases.add(base);
      const tail = [entry.part !== null && entry.part > 1 ? `파트 ${entry.part}` : "", entry.special ? "특별편" : ""]
        .filter(Boolean).join(" ");
      aliases.add([base, `${entry.season}기`, tail].filter(Boolean).join(" "));
      aliases.add([base, `시즌 ${entry.season}`, tail].filter(Boolean).join(" "));
    }
    return { ...item, search_titles: [...aliases] };
  });
}
