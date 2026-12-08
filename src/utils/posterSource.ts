export type PosterSource = { title: string; uri: string; fallbackUri?: string };

export function getPosterSource(title: string, uri: string): PosterSource {
  const original = uri.replace(/^https:\/\/image\.tmdb\.org\/t\/p\/w\d+\/(?=[^/?#]+$)/, "https://image.tmdb.org/t/p/original/");
  if (original !== uri) return { title, uri: original, fallbackUri: uri };
  const large = uri.replace(/^(https:\/\/s\d+\.anilist\.co\/file\/anilistcdn\/media\/(?:anime|manga)\/cover\/)medium(\/[^/?#]+)$/, "$1large$2");
  return large === uri ? { title, uri } : { title, uri: large, fallbackUri: uri };
}

export type PosterFilePlan = "after-image" | "on-action" | "open-original-only";

/** When the viewer prepares a file for download/share (docs/160 D-4). */
export function posterFilePlan(platform: "web" | "native", uri: string): PosterFilePlan {
  if (platform === "native") return "on-action";
  return /^https:\/\/media\.kitsu\.(?:app|io)\//i.test(uri) ? "open-original-only" : "after-image";
}
