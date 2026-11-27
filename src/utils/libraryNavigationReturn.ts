import { createLibraryRouteParams, parseLibraryRouteParams, type LibraryRouteParams } from "./libraryRouteParams";
import type { LibrarySearchSnapshot } from "./librarySearchReturn";

export interface LibraryDeparture {
  contentId: string;
  params: LibraryRouteParams;
  snapshot: LibrarySearchSnapshot;
}
export interface LibraryNavigationSession {
  version: 1;
  owner: string | null;
  activeToken: string | null;
  origin: LibrarySearchSnapshot | null;
  departures: Record<string, LibraryDeparture>;
}
export const emptyLibraryNavigation = (owner: string | null): LibraryNavigationSession => ({
  version: 1, owner, activeToken: null, origin: null, departures: {}
});
const contentId = (value: unknown): value is string => typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
const object = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown, limit = 16000): value is string => typeof value === "string" && value.length <= limit;
const bounded = (value: unknown, maximum: number): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0 && value <= maximum;
export const libraryReturnToken = (value: unknown): string | null =>
  typeof value === "string" && /^r-[a-z0-9-]{10,80}$/.test(value) ? value : null;

/** Tab storage is untrusted input. Accept only this account's bounded UI snapshots. */
export function readLibrarySnapshot(value: unknown, owner: string): LibrarySearchSnapshot | null {
  if (!object(value) || !text(value.context) || !text(value.scope) || !object(value.position)) return null;
  const position = value.position;
  if (!bounded(position.offset, 10000000) || !bounded(position.itemCount, 100000) || !Number.isInteger(position.itemCount)) return null;
  try {
    for (const key of [value.context, value.scope]) {
      const parsed: unknown = JSON.parse(key);
      if (!Array.isArray(parsed) || parsed[0] !== "library" || parsed[1] !== owner || parsed.length !== 6 ||
          !object(parsed[2]) || !["detail", "gallery"].includes(parsed[3]) ||
          !bounded(parsed[4], 1000) || parsed[4] < 1 || !Number.isInteger(parsed[4]) ||
          !bounded(parsed[5], 10) || parsed[5] <= 0) return null;
      const filters = parsed[2];
      for (const field of ["statusFilter", "contentTypeFilter", "genreFilter", "searchQuery", "year", "sortOrder"]) {
        if (!text(filters[field], 2000)) return null;
      }
      const normalized = parseLibraryRouteParams(createLibraryRouteParams(
        filters as unknown as Parameters<typeof createLibraryRouteParams>[0]));
      for (const field of ["statusFilter", "contentTypeFilter", "genreFilter", "ratingFilter", "year", "sortOrder"] as const) {
        if (normalized[field] !== filters[field]) return null;
      }
    }
    const context = JSON.parse(value.context) as [string, string, Parameters<typeof createLibraryRouteParams>[0], "detail" | "gallery", number, number];
    const scope = JSON.parse(value.scope) as typeof context;
    if (context[2].searchQuery !== "" || context[3] !== scope[3] || context[4] !== scope[4] || context[5] !== scope[5]) return null;
    const expected = createLibraryRouteParams({ ...scope[2], searchQuery: "" }, scope[3]);
    if (JSON.stringify(createLibraryRouteParams(context[2], context[3])) !== JSON.stringify(expected)) return null;
  } catch { return null; }
  let anchor: LibrarySearchSnapshot["anchor"] = null;
  if (value.anchor !== null) {
    const a = value.anchor;
    if (!object(a) || !text(a.id, 200) || !a.id || !bounded(a.index, 100000) || !Number.isInteger(a.index) ||
        typeof a.within !== "number" || !Number.isFinite(a.within) || Math.abs(a.within) > 10000000) return null;
    anchor = { id: a.id, index: a.index, within: a.within };
  }
  return { context: value.context, scope: value.scope,
    position: { offset: position.offset, itemCount: position.itemCount }, anchor };
}

export function readLibraryNavigation(raw: string | null, owner: string): LibraryNavigationSession {
  const empty = emptyLibraryNavigation(owner);
  if (!raw || raw.length > 500000) return empty;
  try {
    const value: unknown = JSON.parse(raw);
    if (!object(value) || value.version !== 1 || value.owner !== owner || !object(value.departures)) return empty;
    empty.origin = value.origin === null ? null : readLibrarySnapshot(value.origin, owner);
    for (const [token, item] of Object.entries(value.departures).slice(-10)) {
      if (!libraryReturnToken(token) || !object(item) || !contentId(item.contentId) || !object(item.params)) continue;
      const snapshot = readLibrarySnapshot(item.snapshot, owner);
      if (!snapshot || !Object.values(item.params).every(v => text(v, 2000))) continue;
      const parsed = parseLibraryRouteParams(item.params as Record<string, string>);
      const params = createLibraryRouteParams(parsed, parsed.viewMode);
      const scope: unknown[] = JSON.parse(snapshot.scope);
      if (!object(scope[2]) || (scope[3] !== "detail" && scope[3] !== "gallery")) continue;
      const known = Object.fromEntries(Object.entries(item.params).filter(([key]) =>
        ["status", "libraryType", "genre", "rating", "sort", "q", "year", "view"].includes(key)));
      if (Object.keys(params).length !== Object.keys(known).length ||
          Object.entries(params).some(([key, v]) => known[key] !== v)) continue;
      const expected = createLibraryRouteParams(scope[2] as unknown as Parameters<typeof createLibraryRouteParams>[0], scope[3]);
      if (JSON.stringify(params) !== JSON.stringify(expected)) continue;
      empty.departures[token] = { contentId: item.contentId, params, snapshot };
    }
    const active = libraryReturnToken(value.activeToken);
    empty.activeToken = active && empty.departures[active] ? active : null;
    return empty;
  } catch { return emptyLibraryNavigation(owner); }
}
