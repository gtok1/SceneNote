import type { ExternalSource } from "@/types/content";

const providerNames: Record<ExternalSource, string> = {
  tmdb: "TMDB",
  anilist: "AniList",
  kitsu: "Kitsu",
  tvmaze: "TVmaze",
  manual: "직접 등록"
};

export function formatProviderName(source: ExternalSource): string {
  return providerNames[source];
}
