import { useIsFocused, useRoute } from "@react-navigation/native";
import type { FlashListRef } from "@shopify/flash-list";
import { usePathname, useRootNavigationState } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useRef, type Ref, type RefObject } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, type View } from "react-native";
import { useAuthStore } from "@/stores/authStore";
import type { SearchResult } from "@/types/content";
import { pinListHistoryEntry } from "@/utils/pinListReturn";
import { searchSeasonIdentity } from "@/utils/searchRecommendationPolicy";
import { searchFocusRowIsVisible, searchScreenReturnIntent, type SearchScreenDeparture, type SearchScreenLocation } from "@/utils/searchScreenReturn";

export interface SearchScreenFocusTarget { nativeID: string; ref: Ref<View> }
interface Options { owner: string | null; scope: string; results: SearchResult[]; ready: boolean; listRef: RefObject<FlashListRef<SearchResult> | null> }
interface FocusJob { departure: SearchScreenDeparture; attempts: number; confirmations: number; last: number[] | null }

/** One focus-only departure in this mounted route. Existing list restoration owns all scrolling. */
export function useSearchScreenReturn(options: Options) {
  const focused = useIsFocused(), route = useRoute(), pathname = usePathname(), navigationState = useRootNavigationState();
  const authLoading = useAuthStore(state => state.isLoading);
  const current = useRef({ ...options, focused, routeKey: route.key, pathname });
  current.current = { ...options, focused, routeKey: route.key, pathname };
  const departure = useRef<SearchScreenDeparture | null>(null), job = useRef<FocusJob | null>(null);
  const rows = useRef(new Map<string, View>()), frame = useRef<number | null>(null), attempt = useRef(() => {});
  const nativeID = useCallback((identity: string) => `search-return-${route.key}-${encodeURIComponent(identity)}`, [route.key]);
  const location = useCallback((): SearchScreenLocation => Platform.OS === "web"
    ? { pathname: window.location.pathname, entry: pinListHistoryEntry(window.history.state?.id) }
    : { pathname: current.current.pathname, entry: current.current.focused ? `native:${current.current.routeKey}` : "native:away" }, []);
  const cancel = useCallback(() => {
    departure.current = null; job.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);
  const schedule = useCallback(() => {
    if (!job.current || frame.current !== null) return;
    frame.current = requestAnimationFrame(() => { frame.current = null; attempt.current(); });
  }, []);
  const capture = useCallback((result: SearchResult) => {
    const now = current.current, auth = useAuthStore.getState(), where = location();
    const identity = searchSeasonIdentity(result);
    if (!now.focused || !now.owner || auth.isLoading || auth.user?.id !== now.owner || !where.entry ||
        where.pathname !== now.pathname || !now.results.some(item => searchSeasonIdentity(item) === identity)) return;
    cancel();
    departure.current = { owner: now.owner, scope: now.scope, routeKey: now.routeKey, sourceEntry: where.entry,
      sourcePath: where.pathname, targetIdentity: identity, blurred: false };
  }, [cancel, location]);

  attempt.current = () => {
    const pending = job.current, now = current.current, auth = useAuthStore.getState();
    if (!pending || departure.current !== pending.departure || !now.focused || auth.user?.id !== now.owner ||
        searchScreenReturnIntent(pending.departure, now, location(), true) !== "focus") { cancel(); return; }
    if (auth.isLoading || !now.ready) return;
    if (pending.attempts++ >= 24) { cancel(); return; }
    const index = now.results.findIndex(result => searchSeasonIdentity(result) === pending.departure.targetIdentity);
    if (index < 0) { cancel(); return; }
    const list = now.listRef.current, layout = list?.getLayout(index);
    if (!list || !layout || layout.height <= 0) { schedule(); return; }
    const offset = list.getAbsoluteLastScrollOffset(), viewport = list.getWindowSize();
    const relativeY = layout.y + list.getFirstItemOffset() - offset;
    if (!searchFocusRowIsVisible(relativeY, layout.height, viewport.height)) { schedule(); return; }
    const element = Platform.OS === "web" ? document.getElementById(nativeID(pending.departure.targetIdentity)) : null;
    let geometry = [relativeY, layout.height, offset];
    if (Platform.OS === "web") {
      const scroller = list.getScrollableNode();
      if (!element || !(scroller instanceof Element) || !element.isConnected ||
          element.closest('[aria-hidden="true"], [inert], [disabled]') || element.getAttribute("aria-disabled") === "true") { schedule(); return; }
      const rect = element.getBoundingClientRect(), clip = scroller.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0 || clip.width <= 0 || clip.height <= 0 ||
          rect.bottom <= Math.max(0, clip.top) || rect.top >= Math.min(window.innerHeight, clip.bottom) ||
          rect.right <= Math.max(0, clip.left) || rect.left >= Math.min(window.innerWidth, clip.right)) { schedule(); return; }
      geometry = [rect.top, rect.left, rect.width, rect.height, offset];
    }
    pending.confirmations = pending.last && geometry.every((value, index) => Math.abs(value - pending.last![index]!) <= 2)
      ? pending.confirmations + 1 : 0;
    pending.last = geometry;
    if (pending.confirmations < 3) { schedule(); return; }
    const target = rows.current.get(pending.departure.targetIdentity);
    cancel();
    if (Platform.OS === "web") element?.focus({ preventScroll: true });
    else { const handle = findNodeHandle(target ?? null); if (handle) AccessibilityInfo.setAccessibilityFocus(handle); }
  };

  useLayoutEffect(() => cancel(), [options.owner, options.scope, route.key, cancel]);
  useEffect(() => {
    let stopped = false, observations = 0, observationFrame: number | null = null;
    const observe = () => {
      observationFrame = null;
      if (stopped || !departure.current || useAuthStore.getState().isLoading) return;
      const now = current.current, where = location();
      // Expo can notify React before the corresponding browser URL/history commit.
      if (Platform.OS === "web" && now.focused && where.pathname !== now.pathname) {
        if (observations++ < 12) observationFrame = requestAnimationFrame(observe);
        return;
      }
      const intent = searchScreenReturnIntent(departure.current, now, where, now.focused);
      if (intent === "cancel" || useAuthStore.getState().user?.id !== now.owner) { cancel(); return; }
      if (intent === "departed") { departure.current = { ...departure.current, blurred: true }; return; }
      if (intent === "focus") {
        if (!job.current) { job.current = { departure: departure.current, attempts: 0, confirmations: 0, last: null }; schedule(); }
        return;
      }
      if (observations++ < 12) observationFrame = requestAnimationFrame(observe);
      else if (now.focused && departure.current.blurred) cancel();
    };
    observe();
    return () => { stopped = true; if (observationFrame !== null) cancelAnimationFrame(observationFrame); };
  }, [focused, pathname, navigationState, options.owner, options.scope, authLoading, cancel, location, schedule]);
  useEffect(() => { schedule(); }, [options.ready, options.results, authLoading, schedule]);
  useEffect(() => cancel, [cancel]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const interrupt = () => { if (current.current.focused && departure.current) cancel(); };
    document.addEventListener("pointerdown", interrupt, true);
    document.addEventListener("touchstart", interrupt, { capture: true, passive: true });
    document.addEventListener("wheel", interrupt, { capture: true, passive: true });
    document.addEventListener("keydown", interrupt, true);
    return () => {
      document.removeEventListener("pointerdown", interrupt, true); document.removeEventListener("touchstart", interrupt, true);
      document.removeEventListener("wheel", interrupt, true); document.removeEventListener("keydown", interrupt, true);
    };
  }, [cancel]);
  const itemProps = (result: SearchResult): SearchScreenFocusTarget => {
    const identity = searchSeasonIdentity(result);
    return { nativeID: nativeID(identity), ref: node => { if (node) rows.current.set(identity, node); else rows.current.delete(identity); } };
  };
  return { capture, itemProps, cancel };
}
