import { useAuthStore } from "@/stores/authStore";
import { Platform } from "react-native";
import { create } from "zustand";
import { emptyLibraryNavigation, libraryReturnToken, readLibraryNavigation,
  type LibraryDeparture, type LibraryNavigationSession } from "@/utils/libraryNavigationReturn";
import type { LibrarySearchSnapshot } from "@/utils/librarySearchReturn";

const storageKey = "scenenote-library-navigation-v1";
export const useLibrarySearchReturnStore = create<LibraryNavigationSession>(() => emptyLibraryNavigation(null));
let initialized = false;
const persist = () => {
  try { if (Platform.OS === "web" && typeof window !== "undefined") window.sessionStorage.setItem(storageKey, JSON.stringify(useLibrarySearchReturnStore.getState())); }
  catch { /* Storage denial leaves the current in-memory navigation usable. */ }
};
export function setLibraryReturnAccount(owner: string | null) {
  const current = useLibrarySearchReturnStore.getState();
  if (initialized && current.owner === owner) return;
  let next = emptyLibraryNavigation(owner);
  if (!initialized && owner) {
    try {
      const web = Platform.OS === "web" && typeof window !== "undefined";
      const navigation = !web ? null :
        window.performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      // A new document navigation is not a continuation of a past library click.
      if (!web || navigation?.type === "reload" || navigation?.type === "back_forward") {
        next = readLibraryNavigation(!web ? null : window.sessionStorage.getItem(storageKey), owner);
      }
    }
    catch { /* Missing or unavailable tab storage starts with a safe default. */ }
  }
  initialized = true;
  useLibrarySearchReturnStore.setState(next, true);
  persist();
}
export function getLibrarySearchOrigin(owner: string, context: string) {
  setLibraryReturnAccount(owner);
  const origin = useLibrarySearchReturnStore.getState().origin;
  return origin?.context === context ? origin : null;
}
export function saveLibrarySearchOrigin(owner: string, origin: LibrarySearchSnapshot | null) {
  setLibraryReturnAccount(owner);
  if (useLibrarySearchReturnStore.getState().origin === origin) return;
  useLibrarySearchReturnStore.setState({ origin }); persist();
}
export function clearLibraryNavigation() {
  useLibrarySearchReturnStore.setState(state => ({ ...emptyLibraryNavigation(state.owner) }), true); persist();
}
export function retireLibraryDepartures() {
  useLibrarySearchReturnStore.setState({ activeToken: null }); persist();
}
export function rememberLibraryDeparture(owner: string, departure: LibraryDeparture) {
  setLibraryReturnAccount(owner);
  const token = `r-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  useLibrarySearchReturnStore.setState(state => ({ activeToken: token, departures: {
    ...Object.fromEntries(Object.entries(state.departures).slice(-9)), [token]: departure
  } }));
  persist(); return token;
}
export function getLibraryDeparture(owner: string | undefined, value: unknown, contentId?: unknown) {
  if (!owner) return null;
  setLibraryReturnAccount(owner);
  const token = libraryReturnToken(value);
  const state = useLibrarySearchReturnStore.getState();
  const entry = token && state.activeToken === token ? state.departures[token] : null;
  return entry && (contentId === undefined || entry.contentId === contentId) ? entry : null;
}
export function getLibraryReturnTarget(owner: string | undefined, token: unknown, contentId: unknown) {
  const entry = getLibraryDeparture(owner, token, contentId);
  return entry ? { pathname: "/library" as const, params: { ...entry.params, libraryOwner: owner!, libraryReturn: String(token) } } : "/library" as const;
}

/** Only a real browser history event can resume an already completed departure. */
export function resumeLibraryHistory(owner: string, pathname: string, value: unknown) {
  setLibraryReturnAccount(owner);
  const token = libraryReturnToken(value);
  const entry = token ? useLibrarySearchReturnStore.getState().departures[token] : null;
  useLibrarySearchReturnStore.setState({ activeToken:
    entry && pathname === `/content/${entry.contentId}` ? token : null });
  persist();
}

// Navigation may remount the root layout during popstate. Keep this observer for
// the document lifetime, and replace only its delegate during development HMR.
if (Platform.OS === "web" && typeof window !== "undefined") {
  type HistoryBridge = { handle: (event: PopStateEvent) => void };
  const key = Symbol.for("scenenote.library-history-v1");
  const documentBridges = window as unknown as Record<symbol, HistoryBridge | undefined>;
  const handle = (event: PopStateEvent) => {
    const id: unknown = event.state?.id;
    if (!event.isTrusted || (typeof id !== "string" && typeof id !== "number")) return;
    const owner = useAuthStore.getState().user?.id ?? useLibrarySearchReturnStore.getState().owner;
    if (!owner) return;
    const url = new URL(window.location.href);
    resumeLibraryHistory(owner, url.pathname, url.searchParams.get("libraryReturn"));
  };
  const existing = documentBridges[key];
  if (existing) existing.handle = handle;
  else {
    const bridge: HistoryBridge = { handle };
    documentBridges[key] = bridge;
    window.addEventListener("popstate", event => bridge.handle(event), true);
  }
}
