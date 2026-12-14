import { useIsFocused, useRoute } from "@react-navigation/native";
import type { FlashListRef } from "@shopify/flash-list";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, type View } from "react-native";
import type { PinTimelinePosition } from "@/components/pins/PinTimelineList";
import { useAuthStore } from "@/stores/authStore";
import { currentPinListEntry, currentPinListReturn, observePinListRoute, rememberPinListDeparture, updatePinListSnapshot, usePinListReturnStore } from "@/stores/pinListReturnStore";
import type { TimelinePin } from "@/types/pins";
import { pinListRestoreOffset, pinListScrollAnchorId, resolvePinListAnchor, type PinListDeparture, type PinListSnapshot } from "@/utils/pinListReturn";
import type { SavedPinScope } from "@/utils/savedPinReturn";

interface Options { scope: SavedPinScope | null; pins: TimelinePin[]; ready: boolean }
interface Job { departure: PinListDeparture; attempts: number; confirmations: number; lastOffset: number | null }

/** Opt-in restoration for a real content/episode list departure, never for a matching URL alone. */
export function usePinListReturn(options: Options) {
  const focused = useIsFocused(), route = useRoute();
  const revision = usePinListReturnStore(state => state.revision);
  const authLoading = useAuthStore(state => state.isLoading);
  const current = useRef({ ...options, focused, routeKey: route.key });
  current.current = { ...options, focused, routeKey: route.key };
  const listRef = useRef<FlashListRef<TimelinePin>>(null);
  const rows = useRef(new Map<string, View>());
  const dimensions = useRef({ loaded: false, viewport: 0, content: 0 });
  const job = useRef<Job | null>(null);
  const handled = useRef<string | null>(null);
  const frame = useRef<number | null>(null);
  const attempt = useRef(() => {});
  const nativeID = (id: string) => `pin-return-${route.key}-${id}`;
  const scopeKey = options.scope ? `${options.scope.owner}/${options.scope.contentId}/${options.scope.episodeId ?? "all"}` : "";
  const sourceEntry = useCallback(() => {
    const now = current.current;
    if (!now.focused || !now.scope) return null;
    if (Platform.OS === "web") {
      const url = new URL(window.location.href);
      if (url.pathname !== `/content/${now.scope.contentId}/pins` || (url.searchParams.get("episodeId") || null) !== now.scope.episodeId) return null;
    }
    return currentPinListEntry(now.routeKey);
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
  const capture = useCallback((anchorId?: string): PinListSnapshot | null => {
    const now = current.current, list = listRef.current;
    if (!now.focused || !now.scope || !list || !dimensions.current.loaded) return null;
    const index = anchorId ? now.pins.findIndex(pin => pin.id === anchorId) : list.getFirstVisibleIndex();
    const anchor = now.pins[index], layout = index >= 0 ? list.getLayout(index) : null;
    const offset = Math.max(0, list.getAbsoluteLastScrollOffset());
    if (!Number.isFinite(offset)) return null;
    return { ids: now.pins.map(pin => pin.id), anchorId: anchor?.id ?? null,
      relativeY: layout ? layout.y + list.getFirstItemOffset() - offset : 0, offset };
  }, []);
  const depart = useCallback((pinId: string | null, kind: "pin" | "create", useTarget: boolean) => {
    const now = current.current, entry = sourceEntry();
    if (!now.focused || !now.scope || !entry) return;
    observePinListRoute({ pathname: `/content/${now.scope.contentId}/pins`, episodeId: now.scope.episodeId, entry });
    const previous = currentPinListReturn(now.scope, entry);
    // A very quick save-CTA click may precede the list's first restored layout.
    // Carry that verified return's intended viewport, rather than its temporary top.
    const pendingSnapshot = !useTarget && previous && job.current?.departure.visit === previous.visit
      ? job.current.departure.snapshot : null;
    const snapshot = pendingSnapshot ?? capture(useTarget && pinId ? pinId : undefined);
    if (!snapshot) return;
    cancel();
    rememberPinListDeparture(now.scope, entry, snapshot, pinId, kind);
  }, [capture, cancel, sourceEntry]);
  const capturePin = useCallback((pin: TimelinePin) => {
    const scope = current.current.scope;
    if (!scope || pin.user_id !== scope.owner || pin.content_id !== scope.contentId ||
        (scope.episodeId !== null && pin.episode_id !== scope.episodeId)) return;
    depart(pin.id, "pin", true);
  }, [depart]);

  attempt.current = () => {
    const pending = job.current, now = current.current, list = listRef.current;
    // A router-root remount can briefly recheck the existing SDK session. Pause
    // this same-account job; treating initialization as an invalid return loses it.
    if (useAuthStore.getState().isLoading) return;
    const departure = currentPinListReturn(now.scope, sourceEntry());
    if (!pending || !now.focused || !departure || departure.visit !== pending.departure.visit ||
        departure.detailEntry !== pending.departure.detailEntry) { cancel(); return; }
    if (!list || !now.ready || !dimensions.current.loaded || dimensions.current.viewport <= 0 || dimensions.current.content <= 0) return;
    const anchor = resolvePinListAnchor(pending.departure.snapshot, now.pins.map(pin => pin.id));
    const layout = anchor ? list.getLayout(anchor.index) : null;
    if (anchor && !layout) return;
    const target = anchor && layout ? pinListRestoreOffset(pending.departure.snapshot, layout.y, list.getFirstItemOffset(), dimensions.current.content, dimensions.current.viewport) : 0;
    if (target === null) return;
    const actual = Math.max(0, list.getAbsoluteLastScrollOffset());
    const element = Platform.OS === "web" && anchor ? document.getElementById(nativeID(anchor.id)) : null;
    pending.confirmations = pending.lastOffset !== null && Math.abs(pending.lastOffset - target) <= 2 && Math.abs(actual - target) <= 3
      ? pending.confirmations + 1 : 0;
    pending.lastOffset = target;
    if (pending.confirmations >= 3 && (!anchor || Platform.OS !== "web" || element)) {
      cancel();
      if (anchor) {
        if (Platform.OS === "web") element?.focus({ preventScroll: true });
        else {
          const handle = findNodeHandle(rows.current.get(anchor.id) ?? null);
          if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
        }
      }
      return;
    }
    if (pending.attempts++ >= 24) { cancel(); return; }
    list.scrollToOffset({ offset: target, animated: false, skipFirstItemOffset: true });
    schedule();
  };

  useLayoutEffect(() => {
    cancel();
    handled.current = null;
    rows.current.clear();
    dimensions.current = { loaded: false, viewport: 0, content: 0 };
  }, [scopeKey, cancel]);
  useLayoutEffect(() => {
    const now = current.current;
    if (!focused || !now.scope) { cancel(); return; }
    if (authLoading) return;
    const entry = sourceEntry();
    if (!entry) { cancel(); return; }
    observePinListRoute({ pathname: `/content/${now.scope.contentId}/pins`, episodeId: now.scope.episodeId, entry });
    const departure = currentPinListReturn(now.scope, entry);
    if (!departure) return;
    const key = `${departure.epoch}/${departure.sourceEntry}/${departure.detailEntry}/${departure.visit}`;
    if (handled.current === key) return;
    handled.current = key;
    job.current = { departure, attempts: 0, confirmations: 0, lastOffset: null };
    schedule();
  }, [focused, scopeKey, revision, authLoading, cancel, schedule, sourceEntry]);
  useEffect(() => { schedule(); }, [options.ready, options.pins, authLoading, schedule]);
  useEffect(() => cancel, [cancel]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const interrupt = (event: Event) => {
      if (!job.current || !current.current.focused) return;
      const node = listRef.current?.getScrollableNode();
      if (!(event instanceof KeyboardEvent) && !node?.contains(event.target)) return;
      if (event instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Tab"].includes(event.key)) return;
      cancel();
    };
    document.addEventListener("wheel", interrupt, { capture: true, passive: true });
    document.addEventListener("touchstart", interrupt, { capture: true, passive: true });
    document.addEventListener("pointerdown", interrupt, true);
    document.addEventListener("keydown", interrupt, true);
    return () => {
      document.removeEventListener("wheel", interrupt, true);
      document.removeEventListener("touchstart", interrupt, true);
      document.removeEventListener("pointerdown", interrupt, true);
      document.removeEventListener("keydown", interrupt, true);
    };
  }, [cancel]);

  const position: PinTimelinePosition = {
    listRef,
    onLoad: () => { dimensions.current.loaded = true; schedule(); },
    onLayout: event => { dimensions.current.viewport = event.nativeEvent.layout.height; schedule(); },
    onContentSizeChange: (_width, height) => { dimensions.current.content = height; schedule(); },
    onCommitLayoutEffect: schedule,
    onScrollBeginDrag: cancel,
    onScroll: () => {
      if (job.current) return;
      const now = current.current, list = listRef.current;
      const departure = currentPinListReturn(now.scope, sourceEntry());
      if (!departure || !now.focused || !list) return;
      const anchorId = departure.snapshot.anchorId;
      const index = anchorId ? now.pins.findIndex(pin => pin.id === anchorId) : -1;
      const layout = index >= 0 ? list.getLayout(index) : undefined;
      const offset = Math.max(0, list.getAbsoluteLastScrollOffset());
      const keep = pinListScrollAnchorId({
        currentAnchorId: index >= 0 ? anchorId : null,
        currentAnchorTop: layout ? layout.y + list.getFirstItemOffset() - offset : null,
        currentAnchorHeight: layout ? layout.height : null,
        viewportHeight: dimensions.current.viewport,
        firstVisibleId: now.pins[list.getFirstVisibleIndex()]?.id ?? null
      });
      const snapshot = capture(keep ?? undefined);
      if (snapshot) updatePinListSnapshot(departure, snapshot);
    },
    itemNativeID: nativeID,
    itemRef: (id, node) => { if (node) rows.current.set(id, node); else rows.current.delete(id); }
  };
  return { position, capturePin, captureSavedPin: (id: string) => depart(id, "pin", false), captureCreate: () => depart(null, "create", false) };
}
