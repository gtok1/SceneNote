const placeholder = /^(?:(?:에피소드|episode|ep\.?)\s*\d+|제?\d+화|#\d+|第\d+話|\d+)$/i;

/** Omits a provider's numbered placeholder only for the matching episode (docs/157 D-9). */
export function meaningfulEpisodeTitle(title: string | null | undefined, episodeNumber: number | null | undefined): string | null {
  const trimmed = title?.trim();
  if (!trimmed) return null;
  if (episodeNumber == null || !Number.isInteger(episodeNumber) || episodeNumber < 1) return trimmed;
  if (placeholder.test(trimmed) && Number(trimmed.match(/\d+/)?.[0]) === episodeNumber) return null;
  return trimmed;
}
