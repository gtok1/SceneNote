import { compactSearchText } from "../../supabase/functions/search-content/adapters/normalize";

interface SearchTitle {
  title_primary: string; title_original: string | null; series_title?: string | null; match_titles?: string[];
}

/** Stable groups: exact official/provider title matches first, the chosen date sort within each. */
export function prioritizeExactSearchTitles<T extends SearchTitle>(items: readonly T[], query: string): T[] {
  const key = compactSearchText(query);
  if (!key) return [...items];
  const exact: T[] = [], rest: T[] = [];
  for (const item of items) {
    const matches = [item.title_primary, item.title_original, item.series_title, ...(item.match_titles ?? [])]
      .some(title => typeof title === "string" && compactSearchText(title) === key);
    (matches ? exact : rest).push(item);
  }
  return [...exact, ...rest];
}
