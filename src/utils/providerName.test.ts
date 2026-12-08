import assert from "node:assert/strict";
import { it } from "node:test";

it("155 T-6 formats the names of all five library providers", async () => {
  const { formatProviderName } = await import("./providerName");
  const providers = ["tmdb", "anilist", "kitsu", "tvmaze", "manual"] as const;
  assert.deepEqual(providers.map(formatProviderName), ["TMDB", "AniList", "Kitsu", "TVmaze", "직접 등록"]);
});
