import assert from "node:assert/strict";
import { it } from "node:test";
import {
  captureLibraryRowAnchor,
  getLibrarySearchTransition,
  getLibrarySearchRestoreCount,
  resolveLibrarySearchOffset,
  type LibrarySearchOffsetInput,
  type LibrarySearchSnapshot,
  type LibrarySearchTransitionInput
} from "./librarySearchReturn";

const snapshot = (patch: Partial<LibrarySearchSnapshot> = {}): LibrarySearchSnapshot => ({
  context: "watching/latest/genre-all",
  scope: "library/without-query",
  position: { offset: 5750, itemCount: 32 },
  anchor: { id: "book-24", index: 23, within: 50 },
  ...patch
});
const transition = (patch: Partial<LibrarySearchTransitionInput> = {}): LibrarySearchTransitionInput => ({
  fromQuery: "",
  toQuery: "별빛",
  context: "watching/latest/genre-all",
  nextContext: "watching/latest/genre-all",
  capture: () => snapshot(),
  ...patch
});
const offsetInput = (patch: Partial<LibrarySearchOffsetInput> = {}): LibrarySearchOffsetInput => ({
  ids: Array.from({ length: 32 }, (_, index) => "book-" + (index + 1)),
  visibleCount: 32,
  ready: true,
  contentHeight: 8000,
  viewportHeight: 600,
  firstItemOffset: 16,
  getLayout: index => ({ y: index * 240, height: 240 }),
  ...patch
});
const mustNotCapture = () => { throw new Error("must not recapture a search origin"); };

const captureInput = {
  items: ["a", "b", "c", "d"].map(library_item_id => ({ library_item_id })),
  firstIndex: 2, visibleCount: 4, offsetInList: 345, openedItemId: "c",
  getLayout: (index: number) => ({ y: Math.floor(index / 2) * 240, height: 240 })
};

it("keeps the visible gallery neighbor at the same height when the opened title leaves the filter", () => {
  const anchor = captureLibraryRowAnchor(captureInput);
  assert.deepEqual(anchor, { id: "d", index: 3, within: 105 });
  assert.deepEqual(resolveLibrarySearchOffset(snapshot({ anchor }), offsetInput({
    ids: ["a", "b", "d"], visibleCount: 3, firstItemOffset: 0, getLayout: captureInput.getLayout
  })), { anchorId: "d", offset: 345 });
});

it("keeps the first visible item for search, other opened titles and single-column rows", () => {
  const first = { id: "c", index: 2, within: 105 };
  assert.deepEqual(captureLibraryRowAnchor({ ...captureInput, openedItemId: undefined }), first);
  assert.deepEqual(captureLibraryRowAnchor({ ...captureInput, openedItemId: "d" }), first);
  assert.deepEqual(captureLibraryRowAnchor({ ...captureInput,
    getLayout: index => ({ y: index * 120, height: 120 })
  }), first);
});

it("uses only a rendered, visible neighbor with a layout on the same row", () => {
  const first = { id: "c", index: 2, within: 105 };
  assert.deepEqual(captureLibraryRowAnchor({ ...captureInput, visibleCount: 3,
    getLayout: index => { assert.equal(index, 2); return captureInput.getLayout(index); }
  }), first);
  assert.deepEqual(captureLibraryRowAnchor({ ...captureInput,
    getLayout: index => index === 2 ? captureInput.getLayout(index) : undefined
  }), first);
  assert.deepEqual(captureLibraryRowAnchor({ ...captureInput,
    getLayout: index => ({ y: 240, height: index === 2 ? 240 : 80 })
  }), first);
});

it("captures the first nonblank query and copies the origin values", () => {
  const original = snapshot();
  const result = getLibrarySearchTransition(null, transition({ capture: () => original }));
  assert.deepEqual(result, { origin: original, restore: null });
  assert.notEqual(result.origin, original);
  assert.notEqual(result.origin?.position, original.position);
  assert.notEqual(result.origin?.anchor, original.anchor);
  original.position.offset = 0;
  if (original.anchor) original.anchor.within = 0;
  assert.equal(result.origin?.position.offset, 5750);
  assert.equal(result.origin?.anchor?.within, 50);
});

it("whitespace-only edits neither capture nor restore", () => {
  assert.deepEqual(getLibrarySearchTransition(null, transition({
    fromQuery: " ", toQuery: "  ", capture: mustNotCapture
  })), { origin: null, restore: null });
});

it("consecutive queries keep the first origin despite result scrolling", () => {
  const origin = snapshot();
  const changedResultPosition = snapshot({ position: { offset: 120, itemCount: 4 } });
  const result = getLibrarySearchTransition(origin, transition({
    fromQuery: "별빛", toQuery: "다른 검색", capture: () => changedResultPosition
  }));
  assert.equal(result.origin, origin);
  assert.equal(result.origin.position.offset, 5750);
  assert.equal(result.restore, null);
});

it("clearing a search consumes its origin exactly once", () => {
  const origin = snapshot();
  const cleared = getLibrarySearchTransition(origin, transition({
    fromQuery: "별빛", toQuery: " ", capture: mustNotCapture
  }));
  assert.equal(cleared.restore, origin);
  assert.equal(cleared.origin, null);
  assert.deepEqual(getLibrarySearchTransition(cleared.origin, transition({
    fromQuery: " ", toQuery: "", capture: mustNotCapture
  })), { origin: null, restore: null });
});

it("a later new search captures its current position rather than the consumed one", () => {
  const later = snapshot({ position: { offset: 210, itemCount: 8 }, anchor: null });
  const result = getLibrarySearchTransition(null, transition({ capture: () => later }));
  assert.equal(result.origin?.position.offset, 210);
  assert.equal(result.origin?.anchor, null);
});

it("changed sort, filters, status, account, or view discard the old origin", () => {
  for (const nextContext of ["watching/oldest/genre-all", "watching/latest/action",
    "completed/latest/genre-all", "another-account", "detail-view"]) {
    assert.deepEqual(getLibrarySearchTransition(snapshot(), transition({
      fromQuery: "별빛", toQuery: "", nextContext, capture: mustNotCapture
    })), { origin: null, restore: null });
  }
});

it("simultaneously starting a query and changing context does not capture the old list", () => {
  assert.deepEqual(getLibrarySearchTransition(null, transition({
    nextContext: "new-filter", capture: mustNotCapture
  })), { origin: null, restore: null });
});

it("context-mismatched origins and captures cannot restore into a different list", () => {
  assert.deepEqual(getLibrarySearchTransition(snapshot({ context: "old" }), transition({
    fromQuery: "별빛", toQuery: "", capture: mustNotCapture
  })), { origin: null, restore: null });
  assert.deepEqual(getLibrarySearchTransition(null, transition({
    capture: () => snapshot({ context: "old" })
  })), { origin: null, restore: null });
});

it("an initial deep-linked search or invalidated tab origin is not invented", () => {
  assert.deepEqual(getLibrarySearchTransition(null, transition({
    fromQuery: "별빛", toQuery: "다음 검색", capture: mustNotCapture
  })), { origin: null, restore: null });
  assert.deepEqual(getLibrarySearchTransition(null, transition({
    fromQuery: "다음 검색", toQuery: "", capture: mustNotCapture
  })), { origin: null, restore: null });
});

it("unavailable capture preserves the search without a restoration request", () => {
  assert.deepEqual(getLibrarySearchTransition(null, transition({ capture: () => null })),
    { origin: null, restore: null });
});

it("restore count includes a surviving anchor beyond the saved page", () => {
  const origin = snapshot({ position: { offset: 100, itemCount: 2 } });
  assert.equal(getLibrarySearchRestoreCount(origin, ["a", "b", "c", "book-24"]), 4);
});

it("restore count caps the saved page and a deleted anchor by the remaining total", () => {
  assert.equal(getLibrarySearchRestoreCount(snapshot(), ["a", "b", "c"]), 3);
  assert.equal(getLibrarySearchRestoreCount(snapshot({
    position: { offset: 50, itemCount: 1 },
    anchor: { id: "deleted", index: 1, within: 20 }
  }), ["a", "b", "c"]), 2);
});

it("restore count respects the minimum page without exceeding the list", () => {
  const origin = snapshot({ position: { offset: 0, itemCount: 0 }, anchor: null });
  const ids = Array.from({ length: 20 }, (_, index) => "item-" + index);
  assert.equal(getLibrarySearchRestoreCount(origin, ids), 0);
  assert.equal(getLibrarySearchRestoreCount(origin, ids, 4), 4);
  assert.equal(getLibrarySearchRestoreCount(origin, ids, 100), 20);
});

it("empty lists need no restored items regardless of the old page or minimum", () => {
  assert.equal(getLibrarySearchRestoreCount(snapshot(), [], 100), 0);
});

it("waits for loading and current geometry, including a temporarily empty response", () => {
  assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput({ ready: false })), null);
  assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput({ ready: false, ids: [] })), null);
  for (const patch of [{ contentHeight: 0 }, { viewportHeight: 0 },
    { contentHeight: Number.NaN }, { viewportHeight: Number.POSITIVE_INFINITY }]) {
    assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput(patch)), null);
  }
});

it("waits for the saved pagination and a ready anchor layout", () => {
  assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput({ visibleCount: 8 })), null);
  assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput({ getLayout: () => undefined })), null);
  assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput({
    getLayout: () => ({ y: 100, height: 0 })
  })), null);
});

it("restores a surviving anchor at its new index with its within-row offset", () => {
  const ids = ["book-24", ...offsetInput().ids.filter(id => id !== "book-24")];
  assert.deepEqual(resolveLibrarySearchOffset(snapshot(), offsetInput({ ids })),
    { offset: 66, anchorId: "book-24" });
});

it("waits if a surviving anchor moved beyond the saved page", () => {
  const ids = ["a", "b", "c", "book-24"];
  const origin = snapshot({ position: { offset: 100, itemCount: 2 } });
  assert.equal(resolveLibrarySearchOffset(origin, offsetInput({ ids, visibleCount: 2 })), null);
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({ ids, visibleCount: 4 })),
    { offset: 786, anchorId: "book-24" });
});

it("deleted anchors use the nearest surviving index at the row start", () => {
  const ids = ["a", "b", "c"];
  const origin = snapshot({ anchor: { id: "deleted", index: 1, within: 100 } });
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({ ids, visibleCount: 3 })),
    { offset: 256, anchorId: "b" });
  assert.deepEqual(resolveLibrarySearchOffset(snapshot(), offsetInput({ ids, visibleCount: 3 })),
    { offset: 496, anchorId: "c" });
});

it("a shorter final list caps saved pagination instead of waiting forever", () => {
  const ids = ["a", "b", "c"];
  assert.equal(resolveLibrarySearchOffset(snapshot(), offsetInput({ ids, visibleCount: 2 })), null);
  assert.deepEqual(resolveLibrarySearchOffset(snapshot(), offsetInput({ ids, visibleCount: 3 })),
    { offset: 496, anchorId: "c" });
});

it("a loaded empty list finishes at zero without requesting any layout", () => {
  assert.deepEqual(resolveLibrarySearchOffset(snapshot(), offsetInput({
    ids: [], visibleCount: 0, contentHeight: 0, viewportHeight: 0,
    getLayout: () => { throw new Error("empty list has no item layout"); }
  })), { offset: 0, anchorId: null });
});

it("clamps an anchor within a resized row and the current scroll range", () => {
  const origin = snapshot({ anchor: { id: "book-1", index: 0, within: 900 } });
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({
    getLayout: () => ({ y: 700, height: 80 })
  })), { offset: 795, anchorId: "book-1" });
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({
    contentHeight: 1000, viewportHeight: 600, getLayout: () => ({ y: 700, height: 80 })
  })), { offset: 400, anchorId: "book-1" });
});

it("offset-only fallback waits for data and clamps to the current list", () => {
  const origin = snapshot({ anchor: null });
  assert.equal(resolveLibrarySearchOffset(origin, offsetInput({ visibleCount: 0 })), null);
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({
    contentHeight: 1000, viewportHeight: 600
  })), { offset: 400, anchorId: null });
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({
    contentHeight: 200, viewportHeight: 600
  })), { offset: 0, anchorId: null });
});

it("does not mutate frozen snapshot, ID, or layout inputs", () => {
  const origin = snapshot();
  Object.freeze(origin.position);
  Object.freeze(origin.anchor);
  Object.freeze(origin);
  const ids = Object.freeze(["book-24"]);
  const layout = Object.freeze({ y: 20, height: 200 });
  assert.deepEqual(resolveLibrarySearchOffset(origin, offsetInput({
    ids, visibleCount: 1, getLayout: () => layout
  })), { offset: 86, anchorId: "book-24" });
  assert.equal(origin.position.offset, 5750);
  assert.equal(origin.anchor?.within, 50);
});
