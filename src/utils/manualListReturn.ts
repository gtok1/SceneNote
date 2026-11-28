import type { PinListSnapshot } from "./pinListReturn";

export interface ManualListDeparture {
  owner: string;
  sourceEntry: string;
  targetId: string;
  detailEntry: string | null;
  query: string;
  snapshot: PinListSnapshot;
  visit: number;
  phase: "departing" | "detail" | "returned";
}

/** A matching URL alone is not a return: both committed history entries must match. */
export function manualListRouteTransition(
  departure: ManualListDeparture,
  route: { pathname: string; entry: string | null }
): ManualListDeparture | null {
  if (!route.entry) return null;
  if (route.pathname === "/library/manual") {
    if (route.entry !== departure.sourceEntry) return null;
    return departure.phase === "detail" ? { ...departure, phase: "returned" } : departure;
  }
  if (route.pathname !== `/library/manual/${departure.targetId}` || route.entry === departure.sourceEntry) return null;
  if (departure.detailEntry && route.entry !== departure.detailEntry) return null;
  if (departure.phase === "detail") return departure;
  return { ...departure, detailEntry: route.entry, visit: departure.visit + 1, phase: "detail" };
}

export function manualListReturnFor(
  departure: ManualListDeparture | null,
  owner: string,
  entry: string | null
): ManualListDeparture | null {
  return departure && departure.owner === owner && departure.sourceEntry === entry && departure.phase === "returned"
    ? departure : null;
}

export function manualListDetailFor(
  departure: ManualListDeparture | null,
  owner: string,
  targetId: string,
  entry: string | null
): ManualListDeparture | null {
  return departure && departure.owner === owner && departure.phase === "detail" &&
    departure.targetId === targetId && departure.detailEntry !== null && departure.detailEntry === entry
    ? departure : null;
}
