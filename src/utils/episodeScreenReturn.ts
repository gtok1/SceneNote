import type { PinListSnapshot } from "./pinListReturn";

export interface EpisodeScreenScope { owner: string; contentId: string; seasonId: string }
export type EpisodeScreenAction = "pins" | "create";
export interface EpisodeScreenDeparture {
  scope: EpisodeScreenScope;
  routeKey: string;
  sourceEntry: string;
  targetEpisodeId: string;
  kind: EpisodeScreenAction;
  detailEntry: string | null;
  phase: "departing" | "detail" | "returned";
  visit: number;
  snapshot: PinListSnapshot;
}
export interface EpisodeScreenLocation { pathname: string; contentId: string | null; episodeId: string | null; entry: string | null }

export function episodeScreenScopeKey(scope: EpisodeScreenScope | null): string {
  return scope ? JSON.stringify([scope.owner, scope.contentId, scope.seasonId]) : "";
}

/** A memory route and its actual destination entry grant return authority, never URL equality. */
export function episodeScreenReturnTransition(
  departure: EpisodeScreenDeparture,
  scope: EpisodeScreenScope | null,
  routeKey: string,
  location: EpisodeScreenLocation
): EpisodeScreenDeparture | null {
  if (!scope || episodeScreenScopeKey(scope) !== episodeScreenScopeKey(departure.scope) ||
      routeKey !== departure.routeKey || !location.entry) return null;
  if (location.pathname === `/content/${scope.contentId}/episodes`) {
    if (location.entry !== departure.sourceEntry) return null;
    return departure.phase === "detail" ? { ...departure, phase: "returned" } : departure;
  }
  const destination = departure.kind === "pins"
    ? location.pathname === `/content/${scope.contentId}/pins` && location.episodeId === departure.targetEpisodeId
    : location.pathname === "/pins/new" && location.contentId === scope.contentId && location.episodeId === departure.targetEpisodeId;
  if (!destination || location.entry === departure.sourceEntry ||
      (departure.detailEntry !== null && location.entry !== departure.detailEntry)) return null;
  return departure.phase === "detail" ? departure
    : { ...departure, detailEntry: location.entry, phase: "detail", visit: departure.visit + 1 };
}

/** React route notifications may precede the browser's atomic URL/history commit. */
export function episodeScreenLocationCommitted(expected: EpisodeScreenLocation, actual: EpisodeScreenLocation): boolean {
  if (actual.pathname !== expected.pathname) return false;
  if (expected.pathname === "/pins/new") return actual.contentId === expected.contentId && actual.episodeId === expected.episodeId;
  if (expected.pathname.endsWith("/pins")) return actual.episodeId === expected.episodeId;
  return true;
}
