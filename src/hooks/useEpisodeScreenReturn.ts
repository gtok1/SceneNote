import { useIsFocused, useRoute } from "@react-navigation/native";
import type { FlashListProps, FlashListRef } from "@shopify/flash-list";
import { useGlobalSearchParams, usePathname, useRootNavigationState } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, type View } from "react-native";
import { useAuthStore } from "@/stores/authStore";
import type { Episode } from "@/types/content";
import { episodeScreenLocationCommitted, episodeScreenReturnTransition, episodeScreenScopeKey, type EpisodeScreenAction, type EpisodeScreenDeparture, type EpisodeScreenLocation, type EpisodeScreenScope } from "@/utils/episodeScreenReturn";
import { pinListHistoryEntry, pinListLeafKey, pinListRestoreOffset, resolvePinListAnchor, type PinListSnapshot } from "@/utils/pinListReturn";

export interface EpisodeScreenPosition extends Required<Pick<FlashListProps<Episode>, "onLoad" | "onLayout" | "onContentSizeChange" | "onCommitLayoutEffect" | "onScrollBeginDrag" | "onScroll">> {
  listRef: RefObject<FlashListRef<Episode> | null>;
  itemNativeID: (id: string, kind: EpisodeScreenAction) => string;
  itemRef: (id: string, kind: EpisodeScreenAction, node: View | null) => void;
}
interface Options { scope: EpisodeScreenScope | null; episodes: Episode[]; ready: boolean; initialAnchorId?: string | null }
interface Job {
  departure: EpisodeScreenDeparture | null;
  snapshot: PinListSnapshot;
  attempts: number;
  confirmations: number;
  lastOffset: number | null;
}

function nativeLocation(state: unknown): EpisodeScreenLocation {
  let current = state as { index?: number; routes?: { key?: string; name?: string; params?: Record<string, unknown>; state?: unknown }[] } | undefined;
  let leaf: { name?: string; params?: Record<string, unknown> } | undefined;
  while (current?.routes?.length) {
    const next = current.routes[current.index ?? current.routes.length - 1];
    if (!next) break;
    leaf = next;
    current = next.state as typeof current;
  }
  const params = leaf?.params, id = typeof params?.id === "string" ? params.id : null;
  const contentId = typeof params?.contentId === "string" ? params.contentId : null;
  const episodeId = typeof params?.episodeId === "string" ? params.episodeId : null;
  const pathname = leaf?.name === "content/[id]/episodes" && id ? `/content/${id}/episodes`
    : leaf?.name === "content/[id]/pins" && id ? `/content/${id}/pins`
      : leaf?.name === "pins/new" ? "/pins/new" : "";
  return { pathname, contentId, episodeId, entry: pinListLeafKey(state) };
}

/** One departure in this mounted route only. Reloads and unrelated entries have no memory authority. */
export function useEpisodeScreenReturn(options: Options) {
  const focused = useIsFocused(), route = useRoute(), navigationState = useRootNavigationState(), pathname = usePathname();
  const params = useGlobalSearchParams<{ episodeId?: string; contentId?: string }>();
  const episodeId = typeof params.episodeId === "string" ? params.episodeId : null;
  const contentId = typeof params.contentId === "string" ? params.contentId : null;
  const owner = useAuthStore(state => state.user?.id ?? null), authLoading = useAuthStore(state => state.isLoading);
  const current = useRef({ ...options, focused, routeKey: route.key, navigationState, pathname, episodeId, contentId });
  current.current = { ...options, focused, routeKey: route.key, navigationState, pathname, episodeId, contentId };
  const listRef = useRef<FlashListRef<Episode>>(null), rows = useRef(new Map<string, View>());
  const dimensions = useRef({ scopeKey: "", loaded: false, viewport: 0, content: 0 });
  const departure = useRef<EpisodeScreenDeparture | null>(null), job = useRef<Job | null>(null);
  const initialHandled = useRef(false);
  const handled = useRef<string | null>(null), frame = useRef<number | null>(null), attempt = useRef(() => {});
  const scopeKey = episodeScreenScopeKey(options.scope);
  const nativeID = useCallback((id: string, kind: EpisodeScreenAction) => `episode-return-${route.key}-${id}-${kind}`, [route.key]);
  const location = useCallback((): EpisodeScreenLocation => {
    if (Platform.OS !== "web") return nativeLocation(current.current.navigationState);
    const url = new URL(window.location.href);
    return { pathname: url.pathname, contentId: url.searchParams.get("contentId"), episodeId: url.searchParams.get("episodeId"), entry: pinListHistoryEntry(window.history.state?.id) };
  }, []);
  const cancel = useCallback(() => {
    job.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);
  const schedule = useCallback(() => {
    if (!job.current || frame.current !== null) return;
    frame.current = requestAnimationFrame(() => { frame.current = null; attempt.current(); });
  }, []);
  const snapshot = useCallback((anchorId?: string): PinListSnapshot | null => {
    const now = current.current, list = listRef.current;
    if (!now.focused || !now.scope || !list || !dimensions.current.loaded || dimensions.current.scopeKey !== episodeScreenScopeKey(now.scope)) return null;
    const index = anchorId ? now.episodes.findIndex(item => item.id === anchorId) : list.getFirstVisibleIndex();
    const anchor = now.episodes[index], layout = index >= 0 ? list.getLayout(index) : null;
    const offset = Math.max(0, list.getAbsoluteLastScrollOffset());
    if (!anchor || !layout || !Number.isFinite(offset)) return null;
    return { ids: now.episodes.map(item => item.id), anchorId: anchor.id,
      relativeY: layout.y + list.getFirstItemOffset() - offset, offset };
  }, []);
  const capture = useCallback((episode: Episode, kind: EpisodeScreenAction) => {
    const now = current.current, where = location();
    if (!now.scope || useAuthStore.getState().isLoading || useAuthStore.getState().user?.id !== now.scope.owner ||
        episode.content_id !== now.scope.contentId || episode.season_id !== now.scope.seasonId ||
        where.pathname !== `/content/${now.scope.contentId}/episodes` || !where.entry) return;
    initialHandled.current = true;
    cancel();
    const captured = snapshot(episode.id);
    if (!captured) return;
    departure.current = { scope: { ...now.scope }, routeKey: now.routeKey, sourceEntry: where.entry,
      targetEpisodeId: episode.id, kind, detailEntry: null, phase: "departing", visit: 0, snapshot: captured };
    handled.current = null;
  }, [location, snapshot, cancel]);

  attempt.current = () => {
    const pending = job.current, now = current.current, list = listRef.current, auth = useAuthStore.getState();
    if (auth.isLoading) return;
    const active = departure.current;
    if (!pending || !now.focused || !now.scope || auth.user?.id !== now.scope.owner ||
        active !== pending.departure || (active && (active.phase !== "returned" || location().entry !== active.sourceEntry))) { cancel(); return; }
    if (!now.ready || !list || !dimensions.current.loaded || dimensions.current.scopeKey !== episodeScreenScopeKey(now.scope) || dimensions.current.viewport <= 0 || dimensions.current.content <= 0 || list.getWindowSize().height <= 0) return;
    const anchor = resolvePinListAnchor(pending.snapshot, now.episodes.map(item => item.id));
    const layout = anchor ? list.getLayout(anchor.index) : null;
    if (anchor && !layout) return;
    const target = anchor && layout ? pinListRestoreOffset(pending.snapshot, layout.y, list.getFirstItemOffset(), dimensions.current.content, dimensions.current.viewport) : 0;
    if (target === null) return;
    const actual = Math.max(0, list.getAbsoluteLastScrollOffset());
    const element = Platform.OS === "web" && anchor && active ? document.getElementById(nativeID(anchor.id, active.kind)) : null;
    pending.confirmations = pending.lastOffset !== null && Math.abs(pending.lastOffset - target) <= 2 && Math.abs(actual - target) <= 3 ? pending.confirmations + 1 : 0;
    pending.lastOffset = target;
    if (pending.confirmations >= 3 && (!active || !anchor || Platform.OS !== "web" || element)) {
      cancel();
      if (anchor && active) {
        if (Platform.OS === "web") element?.focus({ preventScroll: true });
        else {
          const handle = findNodeHandle(rows.current.get(`${anchor.id}/${active.kind}`) ?? null);
          if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
        }
      }
      return;
    }
    if (pending.attempts++ >= 24) { cancel(); return; }
    list.scrollToOffset({ offset: target, animated: false, skipFirstItemOffset: true });
    schedule();
  };

  useLayoutEffect(() => { cancel(); departure.current = null; handled.current = null; initialHandled.current = false; }, [scopeKey, route.key, owner, cancel]);
  useEffect(() => {
    let stopped = false, observations = 0, observationFrame: number | null = null;
    const observe = () => {
      observationFrame = null;
      if (stopped || useAuthStore.getState().isLoading) return;
      const now = current.current, active = departure.current;
      if (!active) return;
      if (!now.scope || useAuthStore.getState().user?.id !== now.scope.owner) { cancel(); departure.current = null; return; }
      const actual = location();
      const expected: EpisodeScreenLocation = { pathname: now.pathname, contentId: now.contentId, episodeId: now.episodeId, entry: null };
      // Observe only the committed browser location, including same-path episode changes.
      if (Platform.OS === "web" && !episodeScreenLocationCommitted(expected, actual)) {
        if (observations++ < 12) observationFrame = requestAnimationFrame(observe);
        return;
      }
      const next = episodeScreenReturnTransition(active, now.scope, now.routeKey, actual);
      departure.current = next;
      if (!now.focused || !next || next.phase !== "returned") { cancel(); return; }
      const visit = `${next.sourceEntry}/${next.detailEntry}/${next.visit}`;
      if (handled.current === visit) return;
      handled.current = visit;
      job.current = { departure: next, snapshot: next.snapshot, attempts: 0, confirmations: 0, lastOffset: null };
      schedule();
    };
    observe();
    return () => { stopped = true; if (observationFrame !== null) cancelAnimationFrame(observationFrame); };
  }, [focused, navigationState, pathname, episodeId, contentId, scopeKey, owner, authLoading, cancel, location, schedule]);
  useEffect(() => {
    const now = current.current;
    if (!initialHandled.current && !departure.current && focused && !authLoading && now.ready && now.scope) {
      initialHandled.current = true;
      if (now.initialAnchorId) {
        job.current = { departure: null, snapshot: { ids: now.episodes.map(ep => ep.id), anchorId: now.initialAnchorId, relativeY: 0, offset: 0 },
          attempts: 0, confirmations: 0, lastOffset: null };
      }
    }
    schedule();
  }, [scopeKey, route.key, focused, options.ready, options.episodes, options.initialAnchorId, authLoading, schedule]);
  const interruptPosition = useCallback(() => { initialHandled.current = true; cancel(); }, [cancel]);
  useEffect(() => cancel, [cancel]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const interrupt = (event: Event) => {
      if ((!job.current && initialHandled.current) || !current.current.focused) return;
      const node = listRef.current?.getScrollableNode();
      if (!(event instanceof KeyboardEvent) && (!node || !node.contains(event.target))) return;
      if (event instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "PageDown", "PageUp", "Home", "End", " ", "Spacebar", "Tab", "Enter", "Escape"].includes(event.key)) return;
      interruptPosition();
    };
    document.addEventListener("wheel", interrupt, { capture: true, passive: true });
    document.addEventListener("touchstart", interrupt, { capture: true, passive: true });
    document.addEventListener("pointerdown", interrupt, true); document.addEventListener("keydown", interrupt, true);
    return () => {
      document.removeEventListener("wheel", interrupt, true); document.removeEventListener("touchstart", interrupt, true);
      document.removeEventListener("pointerdown", interrupt, true); document.removeEventListener("keydown", interrupt, true);
    };
  }, [interruptPosition]);

  // Scope-stamped child events avoid resetting a new onLoad in a later parent layout effect.
  const acceptLayout = (eventScope: string) => {
    if (eventScope !== episodeScreenScopeKey(current.current.scope)) return null;
    if (dimensions.current.scopeKey !== eventScope) dimensions.current = { scopeKey: eventScope, loaded: false, viewport: 0, content: 0 };
    return dimensions.current;
  };
  const position: EpisodeScreenPosition = {
    listRef,
    onLoad: () => { const dimensions = acceptLayout(scopeKey); if (dimensions) { dimensions.loaded = true; schedule(); } },
    onLayout: event => { const dimensions = acceptLayout(scopeKey); if (dimensions) { dimensions.viewport = event.nativeEvent.layout.height; schedule(); } },
    onContentSizeChange: (_width, height) => { const dimensions = acceptLayout(scopeKey); if (dimensions) { dimensions.content = height; schedule(); } },
    onCommitLayoutEffect: () => { if (acceptLayout(scopeKey)) schedule(); },
    onScrollBeginDrag: interruptPosition,
    onScroll: () => {
      const active = departure.current;
      if (job.current || !current.current.focused || active?.phase !== "returned") return;
      const captured = snapshot();
      if (captured) departure.current = { ...active, snapshot: captured };
    },
    itemNativeID: nativeID,
    itemRef: (id, kind, node) => { const key = `${id}/${kind}`; if (node) rows.current.set(key, node); else rows.current.delete(key); }
  };
  return { position, capture };
}
