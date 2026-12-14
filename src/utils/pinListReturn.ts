import { sameSavedPinScope, savedPinScope, type SavedPinScope } from "./savedPinReturn";

export interface PinListSnapshot {
  ids: string[];
  anchorId: string | null;
  relativeY: number;
  offset: number;
}
export interface PinListDeparture {
  scope: SavedPinScope;
  epoch: number;
  sourceEntry: string;
  targetPinId: string | null;
  detailEntry: string | null;
  snapshot: PinListSnapshot;
  visit: number;
  phase: "departing" | "detail" | "returned";
  kind: "pin" | "create";
}
export interface PinListRoute {
  pathname: string;
  episodeId: unknown;
  contentId?: unknown;
  entry: string | null;
}

/** 스크롤로 복귀 기준을 갱신할 때 현재 기준 행이 보이면 유지한다(docs/163 D-3). */
export function pinListScrollAnchorId({
  currentAnchorId, currentAnchorTop, currentAnchorHeight, viewportHeight, firstVisibleId
}: {
  currentAnchorId: string | null;
  currentAnchorTop: number | null;
  currentAnchorHeight: number | null;
  viewportHeight: number;
  firstVisibleId: string | null;
}): string | null {
  if (currentAnchorId === null || currentAnchorTop === null || currentAnchorHeight === null ||
      ![currentAnchorTop, currentAnchorHeight, viewportHeight].every(Number.isFinite) ||
      currentAnchorHeight <= 0 || viewportHeight <= 0) return firstVisibleId;

  const overlap = Math.min(viewportHeight, currentAnchorTop + currentAnchorHeight) - Math.max(0, currentAnchorTop);
  return overlap > 0 ? currentAnchorId : firstVisibleId;
}

/** A removed anchor chooses its nearest surviving old neighbour, next before previous. */
export function resolvePinListAnchor(snapshot: PinListSnapshot, ids: readonly string[]) {
  if (!snapshot.anchorId || !ids.length) return null;
  const indices = new Map(ids.map((id, index) => [id, index]));
  const exact = indices.get(snapshot.anchorId);
  if (exact !== undefined) return { id: snapshot.anchorId, index: exact };
  const origin = snapshot.ids.indexOf(snapshot.anchorId);
  if (origin < 0) return null;
  for (let distance = 1; distance < snapshot.ids.length; distance++) {
    for (const previousIndex of [origin + distance, origin - distance]) {
      const id = snapshot.ids[previousIndex];
      if (!id) continue;
      const index = indices.get(id);
      if (index !== undefined) return { id, index };
    }
  }
  return null;
}

export function pinListRestoreOffset(snapshot: PinListSnapshot, layoutY: number, firstItemOffset: number, contentHeight: number, viewportHeight: number): number | null {
  if (![layoutY, firstItemOffset, contentHeight, viewportHeight, snapshot.relativeY].every(Number.isFinite) ||
      layoutY < 0 || firstItemOffset < 0 || contentHeight <= 0 || viewportHeight <= 0) return null;
  return Math.min(Math.max(0, contentHeight - viewportHeight), Math.max(0, layoutY + firstItemOffset - snapshot.relativeY));
}

/** URL equality alone never proves a departure: both history entries must match. */
export function pinListRouteTransition(departure: PinListDeparture, route: PinListRoute): PinListDeparture | null {
  if (!route.entry) return null;
  const { scope } = departure;
  const list = route.pathname === `/content/${scope.contentId}/pins` &&
    sameSavedPinScope(scope, savedPinScope(scope.owner, scope.contentId, route.episodeId));
  if (list) {
    if (route.entry !== departure.sourceEntry) return null;
    if (departure.phase !== "detail") return departure;
    return { ...departure, phase: "returned" };
  }
  const detail = departure.kind === "pin"
    ? route.pathname === `/pins/${departure.targetPinId}`
    : route.pathname === "/pins/new" && sameSavedPinScope(scope, savedPinScope(scope.owner, route.contentId, route.episodeId));
  if (!detail || route.entry === departure.sourceEntry) return null;
  if (departure.detailEntry && route.entry !== departure.detailEntry) return null;
  if (departure.phase === "detail") return departure;
  return { ...departure, detailEntry: route.entry, phase: "detail", visit: departure.visit + 1 };
}

export function pinListHistoryEntry(value: unknown): string | null {
  return (typeof value === "string" && value.length > 0 && value.length <= 200) ||
    (typeof value === "number" && Number.isFinite(value)) ? `web:${value}` : null;
}

export function pinListLeafKey(value: unknown): string | null {
  if (!value || typeof value !== "object") return null;
  const state = value as { index?: unknown; routes?: unknown };
  if (!Array.isArray(state.routes) || !state.routes.length) return null;
  const route = state.routes[typeof state.index === "number" ? state.index : state.routes.length - 1] as { key?: unknown; state?: unknown } | undefined;
  if (!route) return null;
  return pinListLeafKey(route.state) ?? (typeof route.key === "string" && route.key ? `native:${route.key}` : null);
}
