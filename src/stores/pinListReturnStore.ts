import { create } from "zustand";
import { Platform } from "react-native";
import { useAuthStore } from "@/stores/authStore";
import { pinListHistoryEntry, pinListRouteTransition, type PinListDeparture, type PinListRoute, type PinListSnapshot } from "@/utils/pinListReturn";
import { sameSavedPinScope, type SavedPinScope } from "@/utils/savedPinReturn";

interface State { owner: string | null; epoch: number; revision: number; departure: PinListDeparture | null }
/** Document/stack lifetime only. A pasted URL or reload has no restoration authority. */
export const usePinListReturnStore = create<State>(() => ({ owner: null, epoch: 0, revision: 0, departure: null }));
const syncAccount = () => {
  const owner = useAuthStore.getState().user?.id ?? null;
  const state = usePinListReturnStore.getState();
  if (owner !== state.owner) usePinListReturnStore.setState({ owner, epoch: state.epoch + 1, revision: state.revision + 1, departure: null });
};
const observerKey = Symbol.for("scenenote.pin-list-return-account");
const observers = globalThis as unknown as Record<symbol, (() => void) | undefined>;
observers[observerKey]?.();
observers[observerKey] = useAuthStore.subscribe(syncAccount);
syncAccount();

export function currentPinListEntry(nativeKey?: string): string | null {
  return Platform.OS === "web" ? pinListHistoryEntry(window.history.state?.id) : nativeKey ? `native:${nativeKey}` : null;
}
export function observePinListRoute(route: PinListRoute) {
  const state = usePinListReturnStore.getState();
  if (!state.departure) return;
  const next = pinListRouteTransition(state.departure, route);
  if (next !== state.departure) usePinListReturnStore.setState({ departure: next, revision: state.revision + 1 });
}
export function rememberPinListDeparture(scope: SavedPinScope, sourceEntry: string, snapshot: PinListSnapshot, targetPinId: string | null, kind: "pin" | "create") {
  const auth = useAuthStore.getState(), state = usePinListReturnStore.getState();
  if (auth.isLoading || auth.user?.id !== scope.owner || state.owner !== scope.owner) return;
  usePinListReturnStore.setState({ departure: { scope, epoch: state.epoch, sourceEntry, snapshot, targetPinId, kind,
    detailEntry: null, visit: 0, phase: "departing" }, revision: state.revision + 1 });
}
export function currentPinListReturn(scope: SavedPinScope | null, entry: string | null): PinListDeparture | null {
  const state = usePinListReturnStore.getState(), auth = useAuthStore.getState(), departure = state.departure;
  return departure && !auth.isLoading && auth.user?.id === scope?.owner && state.owner === scope?.owner &&
    departure.epoch === state.epoch && departure.sourceEntry === entry && departure.phase === "returned" &&
    sameSavedPinScope(departure.scope, scope) ? departure : null;
}
export function updatePinListSnapshot(departure: PinListDeparture, snapshot: PinListSnapshot) {
  const state = usePinListReturnStore.getState();
  if (state.departure !== departure) return;
  // Scroll events update the next return without rerendering the list on every frame.
  usePinListReturnStore.setState({ departure: { ...departure, snapshot } });
}

// Popstate can remount the router root. Observe the committed entry for the
// document lifetime so a fast Forward -> Back does not lose the detail visit.
if (Platform.OS === "web" && typeof window !== "undefined") {
  const key = Symbol.for("scenenote.pin-list-return-history");
  const bridges = window as unknown as Record<symbol, { handle: () => void } | undefined>;
  const handle = () => {
    const url = new URL(window.location.href);
    observePinListRoute({ pathname: url.pathname, episodeId: url.searchParams.get("episodeId"), contentId: url.searchParams.get("contentId"), entry: currentPinListEntry() });
  };
  const existing = bridges[key];
  if (existing) existing.handle = handle;
  else {
    const bridge = { handle };
    bridges[key] = bridge;
    window.addEventListener("popstate", () => bridge.handle(), true);
  }
}
