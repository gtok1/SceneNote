export interface SearchScreenDeparture {
  owner: string;
  scope: string;
  routeKey: string;
  sourceEntry: string;
  sourcePath: string;
  targetIdentity: string;
  blurred: boolean;
}
export interface SearchScreenContext { owner: string | null; scope: string; routeKey: string }
export interface SearchScreenLocation { entry: string | null; pathname: string }

/** Only this mounted search route's actual departure can grant focus authority. */
export function searchScreenReturnIntent(
  departure: SearchScreenDeparture | null,
  context: SearchScreenContext,
  location: SearchScreenLocation,
  focused: boolean
): "cancel" | "wait" | "departed" | "focus" {
  if (!departure || !context.owner || context.owner !== departure.owner || context.scope !== departure.scope ||
      context.routeKey !== departure.routeKey || !location.entry) return "cancel";
  const source = location.entry === departure.sourceEntry && location.pathname === departure.sourcePath;
  if (!focused) return source ? "wait" : "departed";
  return source && departure.blurred ? "focus" : "wait";
}

/** A visible existing cell is required. This helper never computes a scroll destination. */
export function searchFocusRowIsVisible(relativeY: number, height: number, viewportHeight: number): boolean {
  return [relativeY, height, viewportHeight].every(Number.isFinite) && height > 0 && viewportHeight > 0 &&
    relativeY < viewportHeight && relativeY + height > 0;
}
