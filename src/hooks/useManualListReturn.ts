import { useIsFocused, useRoute } from "@react-navigation/native";
import type { FlashListRef } from "@shopify/flash-list";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Platform, type LayoutChangeEvent } from "react-native";

import { useAuthStore } from "@/stores/authStore";
import { currentManualListEntry, getManualListReturn, observeManualListRoute, rememberManualListDeparture, updateManualListReturn, useManualListReturnStore } from "@/stores/manualListReturnStore";
import { filterManualContents, type ManualContent } from "@/utils/manualContent";
import type { ManualListDeparture } from "@/utils/manualListReturn";
import { pinListRestoreOffset, resolvePinListAnchor, type PinListSnapshot } from "@/utils/pinListReturn";

interface Options { owner: string; items: ManualContent[]; ready: boolean }
interface Job { departure: ManualListDeparture; attempts: number; confirmations: number; lastOffset: number | null }

/** Opt in only at an actual row click; never restore from a matching detail URL. */
export function useManualListReturn(options: Options) {
  const focused = useIsFocused(), route = useRoute();
  const revision = useManualListReturnStore(state => state.revision);
  const authLoading = useAuthStore(state => state.isLoading);
  const [query, setQuery] = useState(() => getManualListReturn(options.owner, currentManualListEntry(route.key))?.query ?? "");
  const rows = useMemo(() => filterManualContents(options.items, query), [options.items, query]);
  const current = useRef({ ...options, focused, routeKey: route.key, query, rows });
  current.current = { ...options, focused, routeKey: route.key, query, rows };
  const listRef = useRef<FlashListRef<ManualContent>>(null);
  const dimensions = useRef({ loaded: false, viewport: 0, content: 0 });
  const job = useRef<Job | null>(null), handled = useRef<string | null>(null);
  const frame = useRef<number | null>(null), attempt = useRef(() => {});
  const nativeID = (id: string) => `manual-return-${route.key}-${id}`;
  const sourceEntry = useCallback(() => {
    const now = current.current;
    if (!now.focused || (Platform.OS === "web" && window.location.pathname !== "/library/manual")) return null;
    return currentManualListEntry(now.routeKey);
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
    if (!now.focused || !list || !dimensions.current.loaded) return null;
    const index = anchorId ? now.rows.findIndex(row => row.id === anchorId) : list.getFirstVisibleIndex();
    const anchor = now.rows[index], layout = index >= 0 ? list.getLayout(index) : null;
    const offset = Math.max(0, list.getAbsoluteLastScrollOffset());
    if (!Number.isFinite(offset)) return null;
    return { ids: now.rows.map(row => row.id), anchorId: anchor?.id ?? null,
      relativeY: layout ? layout.y + list.getFirstItemOffset() - offset : 0, offset };
  }, []);
  const captureOpen = useCallback((item: ManualContent) => {
    const now = current.current, entry = sourceEntry();
    if (!entry || item.user_id !== now.owner || !now.rows.some(row => row.id === item.id)) return;
    const snapshot = capture(item.id);
    if (!snapshot) return;
    cancel();
    rememberManualListDeparture(now.owner, entry, item.id, now.query, snapshot);
  }, [sourceEntry, capture, cancel]);

  attempt.current = () => {
    const pending = job.current, now = current.current, list = listRef.current;
    if (useAuthStore.getState().isLoading) return;
    const departure = getManualListReturn(now.owner, sourceEntry());
    if (!pending || !departure || departure.visit !== pending.departure.visit ||
        departure.detailEntry !== pending.departure.detailEntry) { cancel(); return; }
    if (!list || !now.ready || now.query !== pending.departure.query || !dimensions.current.loaded ||
        dimensions.current.viewport <= 0 || dimensions.current.content <= 0 || list.getWindowSize().height <= 0) return;
    const anchor = resolvePinListAnchor(pending.departure.snapshot, now.rows.map(row => row.id));
    const layout = anchor ? list.getLayout(anchor.index) : null;
    if (anchor && !layout) return;
    const target = anchor && layout ? pinListRestoreOffset(pending.departure.snapshot, layout.y,
      list.getFirstItemOffset(), dimensions.current.content, dimensions.current.viewport) : 0;
    if (target === null) return;
    const actual = Math.max(0, list.getAbsoluteLastScrollOffset());
    const element = Platform.OS === "web" && anchor ? document.getElementById(nativeID(anchor.id)) : null;
    pending.confirmations = pending.lastOffset !== null && Math.abs(pending.lastOffset - target) <= 2 && Math.abs(actual - target) <= 3
      ? pending.confirmations + 1 : 0;
    pending.lastOffset = target;
    if (pending.confirmations >= 3 && (!anchor || Platform.OS !== "web" || element)) {
      cancel();
      element?.focus({ preventScroll: true });
      return;
    }
    if (pending.attempts++ >= 24) { cancel(); return; }
    list.scrollToOffset({ offset: target, animated: false, skipFirstItemOffset: true });
    schedule();
  };

  useLayoutEffect(() => { cancel(); handled.current = null; }, [options.owner, cancel]);
  useLayoutEffect(() => {
    if (!focused) { cancel(); return; }
    if (authLoading) return;
    const now = current.current, entry = sourceEntry();
    if (!entry) return;
    observeManualListRoute({ pathname: "/library/manual", entry });
    const departure = getManualListReturn(now.owner, entry);
    if (!departure) return;
    const key = `${departure.sourceEntry}/${departure.detailEntry}/${departure.visit}`;
    if (handled.current === key) return;
    handled.current = key;
    setQuery(departure.query);
    job.current = { departure, attempts: 0, confirmations: 0, lastOffset: null };
    schedule();
  }, [focused, options.owner, revision, authLoading, sourceEntry, cancel, schedule]);
  useEffect(() => { schedule(); }, [options.ready, rows, authLoading, schedule]);
  useEffect(() => cancel, [cancel]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const interrupt = (event: Event) => {
      if (!job.current || !current.current.focused) return;
      if (event instanceof KeyboardEvent && !["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " ", "Tab", "Enter", "Escape"].includes(event.key)) return;
      cancel();
    };
    document.addEventListener("wheel", interrupt, { capture: true, passive: true });
    document.addEventListener("touchstart", interrupt, { capture: true, passive: true });
    document.addEventListener("pointerdown", interrupt, true);
    document.addEventListener("keydown", interrupt, true);
    return () => {
      document.removeEventListener("wheel", interrupt, true); document.removeEventListener("touchstart", interrupt, true);
      document.removeEventListener("pointerdown", interrupt, true); document.removeEventListener("keydown", interrupt, true);
    };
  }, [cancel]);
  return { query, rows, listRef, captureOpen, interrupt: cancel, itemNativeID: nativeID,
    onQueryChange: (value: string) => {
      cancel();
      const now = current.current, departure = getManualListReturn(now.owner, sourceEntry());
      if (departure) updateManualListReturn(departure, value, { ids: [], anchorId: null, relativeY: 0, offset: 0 });
      if (!now.rows.length && filterManualContents(now.items, value).length) listRef.current?.clearLayoutCacheOnUpdate();
      setQuery(value);
    },
    onLoad: () => { dimensions.current.loaded = true; schedule(); },
    onLayout: (event: LayoutChangeEvent) => { dimensions.current.viewport = event.nativeEvent.layout.height; schedule(); },
    onContentSizeChange: (_width: number, height: number) => { dimensions.current.content = height; schedule(); },
    onCommitLayoutEffect: schedule,
    onScrollBeginDrag: cancel,
    onScroll: () => {
      if (job.current) return;
      const now = current.current, departure = getManualListReturn(now.owner, sourceEntry());
      if (!departure || now.query !== departure.query) return;
      const snapshot = capture();
      if (snapshot) updateManualListReturn(departure, now.query, snapshot);
    }
  };
}
