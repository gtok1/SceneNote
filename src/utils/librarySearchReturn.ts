import type { ListScrollPosition } from "./listScrollPosition";

export interface LibrarySearchSnapshot {
  context: string;
  scope: string;
  position: ListScrollPosition;
  anchor: { id: string; index: number; within: number } | null;
}

export interface LibrarySearchTransitionInput {
  fromQuery: string;
  toQuery: string;
  context: string;
  nextContext: string;
  capture: () => LibrarySearchSnapshot | null;
}

/** A search owns one immutable origin; its result scrolling cannot replace it. */
export function getLibrarySearchTransition(
  origin: LibrarySearchSnapshot | null,
  input: LibrarySearchTransitionInput
): { origin: LibrarySearchSnapshot | null; restore: LibrarySearchSnapshot | null } {
  if (input.context !== input.nextContext) return { origin: null, restore: null };
  const saved = origin?.context === input.context ? origin : null;
  const wasSearching = input.fromQuery.trim().length > 0;
  const isSearching = input.toQuery.trim().length > 0;

  if (!wasSearching && isSearching) {
    const captured = input.capture();
    return {
      origin: captured?.context === input.context ? {
        ...captured,
        position: { ...captured.position },
        anchor: captured.anchor ? { ...captured.anchor } : null
      } : null,
      restore: null
    };
  }
  if (wasSearching && !isSearching) return { origin: null, restore: saved };
  return { origin: wasSearching && isSearching ? saved : null, restore: null };
}

export interface LibrarySearchOffsetInput {
  ids: readonly string[];
  visibleCount: number;
  ready: boolean;
  contentHeight: number;
  viewportHeight: number;
  firstItemOffset: number;
  getLayout: (index: number) => { y: number; height: number } | undefined;
}

/** Keep a visible sibling as the anchor if opening the first tile could remove it from this row. */
export function captureLibraryRowAnchor(input: {
  items: readonly { library_item_id: string }[];
  firstIndex: number;
  visibleCount: number;
  offsetInList: number;
  openedItemId: string | undefined;
  getLayout: LibrarySearchOffsetInput["getLayout"];
}): LibrarySearchSnapshot["anchor"] {
  const { items, firstIndex, visibleCount, offsetInList, openedItemId, getLayout } = input;
  const first = items[firstIndex];
  if (!first || firstIndex >= visibleCount) return null;
  const layout = getLayout(firstIndex);
  if (!layout) return null;

  const within = offsetInList - layout.y;
  const nextIndex = firstIndex + 1;
  const next = items[nextIndex];
  if (first.library_item_id === openedItemId && next && nextIndex < visibleCount) {
    const sibling = getLayout(nextIndex);
    if (sibling && sibling.y === layout.y && sibling.height > Math.max(0, within)) {
      return { id: next.library_item_id, index: nextIndex, within };
    }
  }
  return { id: first.library_item_id, index: firstIndex, within };
}

const count = (value: number) => Number.isFinite(value) ? Math.max(0, Math.floor(value)) : 0;
const nonnegative = (value: number) => Number.isFinite(value) ? Math.max(0, value) : 0;

/** Reveal enough of the current list for the origin or its surviving neighbor. */
export function getLibrarySearchRestoreCount(
  snapshot: LibrarySearchSnapshot,
  ids: readonly string[],
  minimumCount = 0
): number {
  const existingIndex = snapshot.anchor ? ids.indexOf(snapshot.anchor.id) : -1;
  const anchorIndex = snapshot.anchor && ids.length
    ? existingIndex >= 0 ? existingIndex : Math.min(count(snapshot.anchor.index), ids.length - 1)
    : -1;
  return Math.min(ids.length,
    Math.max(count(snapshot.position.itemCount), anchorIndex + 1, count(minimumCount)));
}

/** Resolve only against the final current context's data and available layouts. */
export function resolveLibrarySearchOffset(
  snapshot: LibrarySearchSnapshot,
  input: LibrarySearchOffsetInput
): { offset: number; anchorId: string | null } | null {
  if (!input.ready) return null;
  if (input.ids.length === 0) return { offset: 0, anchorId: null };
  if (!Number.isFinite(input.contentHeight) || input.contentHeight <= 0 ||
      !Number.isFinite(input.viewportHeight) || input.viewportHeight <= 0) return null;

  const existingIndex = snapshot.anchor ? input.ids.indexOf(snapshot.anchor.id) : -1;
  const anchorIndex = snapshot.anchor
    ? existingIndex >= 0 ? existingIndex : Math.min(count(snapshot.anchor.index), input.ids.length - 1)
    : null;
  const requiredCount = getLibrarySearchRestoreCount(snapshot, input.ids, 1);
  if (count(input.visibleCount) < requiredCount) return null;

  let offset = nonnegative(snapshot.position.offset);
  let anchorId: string | null = null;
  if (anchorIndex !== null) {
    const layout = input.getLayout(anchorIndex);
    if (!layout || !Number.isFinite(layout.y) ||
        !Number.isFinite(layout.height) || layout.height <= 0) return null;
    const within = existingIndex >= 0 && snapshot.anchor
      ? Math.min(nonnegative(snapshot.anchor.within), Math.max(0, layout.height - 1))
      : 0;
    offset = layout.y + (Number.isFinite(input.firstItemOffset) ? input.firstItemOffset : 0) + within;
    anchorId = input.ids[anchorIndex] ?? null;
  }
  return {
    offset: Math.min(Math.max(0, offset), Math.max(0, input.contentHeight - input.viewportHeight)),
    anchorId
  };
}
