import { Platform } from "react-native";
import { create } from "zustand";

import { useAuthStore } from "@/stores/authStore";
import { manualListDetailFor, manualListReturnFor, manualListRouteTransition, type ManualListDeparture } from "@/utils/manualListReturn";
import { pinListHistoryEntry, type PinListSnapshot } from "@/utils/pinListReturn";

interface State { owner: string | null; revision: number; departure: ManualListDeparture | null }
/** Document/stack memory only; a URL or a reload grants no return authority. */
export const useManualListReturnStore = create<State>(() => ({ owner: null, revision: 0, departure: null }));
const syncAccount = () => {
  const owner = useAuthStore.getState().user?.id ?? null;
  if (owner !== useManualListReturnStore.getState().owner) {
    useManualListReturnStore.setState(state => ({ owner, departure: null, revision: state.revision + 1 }));
  }
};
const observerKey = Symbol.for("scenenote.manual-list-return-account");
const observers = globalThis as unknown as Record<symbol, (() => void) | undefined>;
observers[observerKey]?.();
observers[observerKey] = useAuthStore.subscribe(syncAccount);
syncAccount();

export function currentManualListEntry(nativeKey?: string): string | null {
  return Platform.OS === "web" ? pinListHistoryEntry(window.history.state?.id) : nativeKey ? `native:${nativeKey}` : null;
}
export function observeManualListRoute(route: { pathname: string; entry: string | null }) {
  const state = useManualListReturnStore.getState();
  if (!state.departure) return;
  const next = manualListRouteTransition(state.departure, route);
  if (next !== state.departure) useManualListReturnStore.setState({ departure: next, revision: state.revision + 1 });
}
export function rememberManualListDeparture(owner: string, sourceEntry: string, targetId: string, query: string, snapshot: PinListSnapshot) {
  const auth = useAuthStore.getState(), state = useManualListReturnStore.getState();
  if (auth.isLoading || auth.user?.id !== owner || state.owner !== owner) return;
  useManualListReturnStore.setState({ departure: { owner, sourceEntry, targetId, query, snapshot,
    detailEntry: null, visit: 0, phase: "departing" }, revision: state.revision + 1 });
}
export function getManualListReturn(owner: string, entry: string | null): ManualListDeparture | null {
  const auth = useAuthStore.getState(), state = useManualListReturnStore.getState();
  return !auth.isLoading && auth.user?.id === owner && state.owner === owner
    ? manualListReturnFor(state.departure, owner, entry) : null;
}
export function getManualListDetailReturn(owner: string, targetId: string, entry: string | null): ManualListDeparture | null {
  const auth = useAuthStore.getState(), state = useManualListReturnStore.getState();
  return !auth.isLoading && auth.user?.id === owner && state.owner === owner
    ? manualListDetailFor(state.departure, owner, targetId, entry) : null;
}
export function updateManualListReturn(departure: ManualListDeparture, query: string, snapshot: PinListSnapshot) {
  if (useManualListReturnStore.getState().departure !== departure) return;
  // No per-scroll rerender: only a navigation transition increments revision.
  useManualListReturnStore.setState({ departure: { ...departure, query, snapshot } });
}

// Observe a committed browser entry before a popstate can remount the router root.
if (Platform.OS === "web" && typeof window !== "undefined") {
  const key = Symbol.for("scenenote.manual-list-return-history");
  const bridges = window as unknown as Record<symbol, { handle: () => void } | undefined>;
  const handle = () => observeManualListRoute({ pathname: window.location.pathname, entry: currentManualListEntry() });
  const existing = bridges[key];
  if (existing) existing.handle = handle;
  else {
    const bridge = { handle }; bridges[key] = bridge;
    window.addEventListener("popstate", () => bridge.handle(), true);
  }
}
