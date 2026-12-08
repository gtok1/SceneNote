import { useIsFocused } from "@react-navigation/native";
import type { FlashListRef } from "@shopify/flash-list";
import { useSegments } from "expo-router";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import type { LayoutChangeEvent } from "react-native";

import { clearLibraryNavigation, getLibrarySearchOrigin, saveLibrarySearchOrigin } from "@/stores/librarySearchReturnStore";
import { getSavedListPosition, useListScrollStore } from "@/stores/listScrollStore";
import {
  captureLibraryRowAnchor,
  getLibrarySearchTransition,
  getLibrarySearchRestoreCount,
  resolveLibrarySearchOffset,
  type LibrarySearchSnapshot
} from "@/utils/librarySearchReturn";

interface Options<T extends { library_item_id: string }> {
  accountId: string | undefined;
  enabled: boolean;
  restore: { id: string; snapshot: LibrarySearchSnapshot } | null;
  context: string;
  scope: string;
  query: string;
  items: readonly T[];
  visibleCount: number;
  ready: boolean;
  minimumCount: number;
  listRef: RefObject<FlashListRef<T> | null>;
  reveal: (count: number) => void;
  interrupt: () => void;
}
interface ReturnJob {
  query: string;
  snapshot: LibrarySearchSnapshot;
  scope: string;
  attempts: number;
  lastOffset: number | null;
  confirmations: number;
}

/** A search's origin belongs to the library, not to any individual result query. */
export function useLibrarySearchReturn<T extends { library_item_id: string }>(options: Options<T>) {
  const focused = useIsFocused();
  const segments = useSegments();
  const generation = useMemo(() => ({ scope: options.scope }), [options.scope]);
  const current = useRef({ ...options, focused, generation });
  current.current = { ...options, focused, generation };
  const origin = useRef<LibrarySearchSnapshot | null>(null);
  const restoredDeparture = useRef<string | null>(null);
  const pending = useRef<ReturnJob | null>(null);
  const dimensions = useRef({ content: 0, viewport: 0, loaded: false });
  const frame = useRef<number | null>(null);
  const attempt = useRef<() => void>(() => {});

  const schedule = useCallback(() => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      frame.current = null;
      attempt.current();
    });
  }, []);
  const cancelReturn = useCallback(() => {
    pending.current = null;
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
  }, []);
  const interrupt = useCallback(() => {
    const now = current.current;
    const returning = pending.current !== null;
    cancelReturn();
    now.interrupt();
    if (returning && now.listRef.current) {
      useListScrollStore.getState().save(now.scope, {
        offset: Math.max(0, now.listRef.current.getAbsoluteLastScrollOffset()),
        itemCount: now.visibleCount
      });
    }
  }, [cancelReturn]);
  const invalidate = useCallback(() => {
    origin.current = null;
    clearLibraryNavigation();
    if (pending.current) interrupt();
  }, [interrupt]);

  attempt.current = () => {
    const job = pending.current;
    const now = current.current;
    const list = now.listRef.current;
    if (!job || !list || !now.enabled || !now.focused || job.scope !== now.scope ||
      job.snapshot.context !== now.context || now.query.trim() !== job.query || !now.ready) return;
    if (now.items.length && !dimensions.current.loaded) return;
    const ids = now.items.map(item => item.library_item_id);
    const requiredCount = getLibrarySearchRestoreCount(job.snapshot, ids, now.minimumCount);
    if (now.visibleCount < requiredCount) {
      now.reveal(requiredCount);
      return;
    }
    const resolved = resolveLibrarySearchOffset(job.snapshot, {
      ids,
      visibleCount: now.visibleCount,
      ready: now.ready,
      contentHeight: dimensions.current.content,
      viewportHeight: dimensions.current.viewport,
      firstItemOffset: list.getFirstItemOffset(),
      getLayout: index => list.getLayout(index)
    });
    if (!resolved) return;
    const actual = Math.max(0, list.getAbsoluteLastScrollOffset());
    job.confirmations = job.lastOffset === resolved.offset && Math.abs(actual - resolved.offset) <= 3
      ? job.confirmations + 1 : 0;
    job.lastOffset = resolved.offset;
    if (job.confirmations >= 2 || job.attempts >= 8) {
      useListScrollStore.getState().save(now.scope, { offset: actual, itemCount: now.visibleCount });
      pending.current = null;
      return;
    }
    job.attempts += 1;
    list.scrollToOffset({ offset: resolved.offset, animated: false });
    schedule();
  };

  useLayoutEffect(() => {
    dimensions.current = { content: 0, viewport: 0, loaded: false };
    if (frame.current !== null) cancelAnimationFrame(frame.current);
    frame.current = null;
    // This job owns the clear transition; the generic restore must not race it.
    if (pending.current?.scope === generation.scope) current.current.interrupt();
  }, [generation]);
  useLayoutEffect(() => {
    if (!options.enabled || !options.accountId || !focused) return;
    origin.current = getLibrarySearchOrigin(options.accountId, options.context);
    if (!origin.current) saveLibrarySearchOrigin(options.accountId, null);
    if (pending.current && (pending.current.scope !== options.scope ||
      pending.current.snapshot.context !== options.context || pending.current.query !== options.query.trim())) cancelReturn();
  }, [cancelReturn, focused, options.accountId, options.enabled, options.context, options.query, options.scope]);
  useLayoutEffect(() => {
    const now = current.current;
    if (!now.enabled || !now.focused || !now.restore || restoredDeparture.current === now.restore.id) return;
    restoredDeparture.current = now.restore.id;
    const snapshot = now.restore.snapshot;
    if (snapshot.context !== now.context) return;
    useListScrollStore.getState().save(now.scope, snapshot.position);
    now.reveal(Math.max(now.minimumCount, snapshot.position.itemCount));
    now.interrupt();
    pending.current = { snapshot, scope: now.scope, query: now.query.trim(),
      attempts: 0, lastOffset: null, confirmations: 0 };
    schedule();
  }, [focused, options.enabled, options.restore, options.context, options.scope, options.query, options.minimumCount, options.reveal, options.interrupt, schedule]);
  useEffect(() => {
    if (!focused && pending.current) interrupt();
    schedule();
  }, [focused, interrupt, options.ready, options.visibleCount, options.items, schedule]);
  const anotherTab = segments[0] === "(tabs)" && segments[1] !== "library";
  useEffect(() => {
    if (anotherTab) invalidate();
  }, [anotherTab, invalidate]);
  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);
  useEffect(() => {
    if (typeof document === "undefined") return;
    // Capture before a newly mounted list's onLoad, and before child handlers.
    const onInteraction = (event: Event) => {
      const now = current.current;
      if (!now.focused || !pending.current) return;
      const node = now.listRef.current?.getScrollableNode();
      if (node && typeof node.contains === "function" && node.contains(event.target)) interrupt();
    };
    document.addEventListener("wheel", onInteraction, { capture: true, passive: true });
    document.addEventListener("touchstart", onInteraction, { capture: true, passive: true });
    return () => {
      document.removeEventListener("wheel", onInteraction, true);
      document.removeEventListener("touchstart", onInteraction, true);
    };
  }, [interrupt]);

  const capture = useCallback((openedItemId?: string): LibrarySearchSnapshot | null => {
    const now = current.current;
    if (!now.enabled || !now.accountId || !now.focused) return null;
    const list = now.listRef.current;
    if (!list || !now.items.length) return null;
    const offset = Math.max(0, list.getAbsoluteLastScrollOffset());
    return {
      context: now.context, scope: now.scope,
      position: { ...getSavedListPosition(now.scope), offset, itemCount: now.visibleCount },
      anchor: captureLibraryRowAnchor({
        items: now.items, firstIndex: Math.max(0, list.getFirstVisibleIndex()), visibleCount: now.visibleCount,
        offsetInList: offset - list.getFirstItemOffset(), openedItemId, getLayout: index => list.getLayout(index)
      })
    };
  }, []);
  const active = () => current.current.generation === generation;
  const prepare = useCallback((next: { context: string; scope: string; query: string }) => {
    cancelReturn();
    const now = current.current;
    if (!now.accountId || !now.focused) return;
    if (now.context !== next.context) clearLibraryNavigation();
    origin.current = getLibrarySearchOrigin(now.accountId, now.context);
    const transition = getLibrarySearchTransition(origin.current, {
      fromQuery: now.query, toQuery: next.query,
      context: now.context, nextContext: next.context,
      capture
    });
    origin.current = transition.origin;
    saveLibrarySearchOrigin(now.accountId, transition.origin);
    if (!transition.restore) {
      if (now.query.trim() && !next.query.trim()) {
        useListScrollStore.getState().save(next.scope, { offset: 0, itemCount: 0 });
      }
      return;
    }
    useListScrollStore.getState().save(next.scope, transition.restore.position);
    now.reveal(Math.max(now.minimumCount, transition.restore.position.itemCount));
    pending.current = {
      snapshot: transition.restore, scope: next.scope, query: next.query.trim(),
      attempts: 0, lastOffset: null, confirmations: 0
    };
  }, [cancelReturn, capture]);
  return {
    capture,
    prepare,
    invalidate,
    // Ignore old-list callbacks, including A -> search -> A within a few frames.
    canSaveScroll: () => active() && current.current.enabled && current.current.focused && !pending.current,
    onScrollBeginDrag: () => { if (active()) interrupt(); },
    onLoad: () => {
      if (!active()) return;
      dimensions.current.loaded = true;
      schedule();
    },
    onLayout: (event: LayoutChangeEvent) => {
      if (!active()) return;
      dimensions.current.viewport = event.nativeEvent.layout.height;
      schedule();
    },
    onContentSizeChange: (_width: number, height: number) => {
      if (!active()) return;
      dimensions.current.content = height;
      schedule();
    }
  };
}
