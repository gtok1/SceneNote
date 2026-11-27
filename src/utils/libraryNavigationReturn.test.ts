import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  emptyLibraryNavigation,
  libraryReturnToken,
  readLibraryNavigation,
  readLibrarySnapshot,
  type LibraryNavigationSession
} from "./libraryNavigationReturn";
import { createLibraryRouteParams } from "./libraryRouteParams";
import type { LibrarySearchSnapshot } from "./librarySearchReturn";

const owner = "synthetic-owner-a";
const otherOwner = "synthetic-owner-b";
const token = "r-synthetic-return-001";
const filters = {
  statusFilter: "watching" as const,
  contentTypeFilter: "anime" as const,
  genreFilter: "all",
  ratingFilter: "all" as const,
  searchQuery: "합성%25 + /?#",
  year: "2026",
  sortOrder: "oldest" as const
};
const scope = (query = filters.searchQuery, account = owner) => JSON.stringify([
  "library", account, { ...filters, searchQuery: query }, "detail", 4, 1
]);
const snapshot = (): LibrarySearchSnapshot => ({
  context: scope(""),
  scope: scope(),
  position: { offset: 2366.5, itemCount: 24 },
  anchor: { id: "synthetic-library-item-11", index: 10, within: -20 }
});
const session = (): LibraryNavigationSession => ({
  ...emptyLibraryNavigation(owner),
  origin: { ...snapshot(), scope: scope("") },
  departures: {
    [token]: {
      contentId: "11111111-1111-4111-8111-111111111111",
      params: createLibraryRouteParams(filters, "detail"),
      snapshot: snapshot()
    }
  }
});
const read = (value: unknown, account = owner) => readLibraryNavigation(JSON.stringify(value), account);

describe("104 library navigation tab snapshot validation", () => {
  it("round-trips this account's search origin and departure without decoding title text again", () => {
    const original = session();
    const restored = read(original);
    assert.deepEqual(restored, original);
    assert.equal(restored.departures[token]?.params.q, filters.searchQuery);
    assert.equal(restored.departures[token]?.snapshot.anchor?.within, -20);
  });

  it("starts empty for absent tab storage and another account", () => {
    assert.deepEqual(readLibraryNavigation(null, owner), emptyLibraryNavigation(owner));
    assert.deepEqual(readLibraryNavigation("", owner), emptyLibraryNavigation(owner));
    assert.deepEqual(read(session(), otherOwner), emptyLibraryNavigation(otherOwner));
  });

  it("restores an active latch only with a validated departure for this account", () => {
    const original = { ...session(), activeToken: token };
    assert.deepEqual(read(original), original);
    assert.deepEqual(read(original, otherOwner), emptyLibraryNavigation(otherOwner));
  });

  it("keeps history records inactive when the latch is absent, malformed or unknown", () => {
    for (const activeToken of [undefined, null, [token], { token }, "r-synthetic-absent-002",
      "https://outside.invalid/" + token, "__proto__"]) {
      const value = session();
      const restored = read({ ...value, activeToken });
      assert.equal(restored.activeToken, null);
      assert.deepEqual(restored.departures, value.departures);
    }
  });

  it("cannot activate a departure rejected by account or identity validation", () => {
    for (const patch of [
      { contentId: "https://outside.invalid/collect" },
      { snapshot: { ...snapshot(), scope: scope(filters.searchQuery, otherOwner) } }
    ]) {
      const value = session();
      const restored = read({ ...value, activeToken: token,
        departures: { [token]: { ...value.departures[token], ...patch } } });
      assert.equal(restored.activeToken, null);
      assert.deepEqual(restored.departures, {});
    }
  });

  it("rejects corrupt, oversized, unsupported-version and missing-schema sessions", () => {
    for (const raw of ["not-json", "{".repeat(500001)]) {
      assert.deepEqual(readLibraryNavigation(raw, owner), emptyLibraryNavigation(owner));
    }
    for (const value of [null, [], {}, { ...session(), version: 2 },
      { ...session(), owner: null }, { ...session(), departures: [] }]) {
      assert.deepEqual(read(value), emptyLibraryNavigation(owner));
    }
  });

  it("accepts only bounded opaque return tokens, never addresses or structured values", () => {
    assert.equal(libraryReturnToken(token), token);
    for (const value of [undefined, null, 1, [token], { token }, "", "r-short", "R-synthetic-return-001",
      "r-" + "a".repeat(81), "https://outside.invalid/" + token, "//outside.invalid/" + token,
      token + "/../other", token + "?q=x", token + "#x", token + "%2f", "__proto__"]) {
      assert.equal(libraryReturnToken(value), null, String(value));
    }
  });

  it("rejects snapshots with foreign account keys or non-library serialized scopes", () => {
    const original = snapshot();
    for (const patch of [
      { context: scope("", otherOwner) }, { scope: scope(filters.searchQuery, otherOwner) },
      { context: "not-json" }, { scope: JSON.stringify(["pins", owner, filters, "detail", 4, 1]) },
      { context: JSON.stringify(["library", owner]) }, { scope: "{}" }, { context: "x".repeat(16001) }
    ]) assert.equal(readLibrarySnapshot({ ...original, ...patch }, owner), null);
  });

  it("rejects non-finite, negative, excessive or fractional position counts", () => {
    for (const offset of [NaN, Infinity, -Infinity, -1, 10000001, "2366"]) {
      assert.equal(readLibrarySnapshot({ ...snapshot(), position: { offset, itemCount: 24 } }, owner), null);
    }
    for (const itemCount of [NaN, Infinity, -1, 1.5, 100001, "24"]) {
      assert.equal(readLibrarySnapshot({ ...snapshot(), position: { offset: 2366, itemCount } }, owner), null);
    }
  });

  it("validates anchor identity and index while allowing a partly visible row", () => {
    assert.notEqual(readLibrarySnapshot(snapshot(), owner), null);
    assert.notEqual(readLibrarySnapshot({ ...snapshot(), anchor: null }, owner), null);
    for (const anchor of [undefined, [], { id: "", index: 0, within: 0 },
      { id: "a".repeat(201), index: 0, within: 0 }, { id: "a", index: -1, within: 0 },
      { id: "a", index: 0.5, within: 0 }, { id: "a", index: 100001, within: 0 },
      { id: "a", index: 1, within: NaN }, { id: "a", index: 1, within: Infinity },
      { id: "a", index: 1, within: 10000001 }]) {
      assert.equal(readLibrarySnapshot({ ...snapshot(), anchor }, owner), null);
    }
  });

  it("rejects malformed typed scope payloads before they can become a saved origin", () => {
    for (const payload of [
      ["library", owner, null, "detail", 4, 1],
      ["library", owner, { ...filters, year: "26" }, "detail", 4, 1],
      ["library", owner, filters, "external-view", 4, 1],
      ["library", owner, filters, "detail", -1, 1],
      ["library", owner, filters, "detail", 4, 0]
    ]) {
      assert.equal(readLibrarySnapshot({ ...snapshot(), scope: JSON.stringify(payload) }, owner), null,
        JSON.stringify(payload));
    }
  });

  it("rejects context and scope that disagree on a non-search filter", () => {
    const context = JSON.stringify([
      "library", owner, { ...filters, searchQuery: "", statusFilter: "completed" }, "detail", 4, 1
    ]);
    assert.equal(readLibrarySnapshot({ ...snapshot(), context }, owner), null);
  });

  it("rejects context and scope that disagree on the view mode", () => {
    const context = JSON.stringify(["library", owner, { ...filters, searchQuery: "" }, "gallery", 4, 1]);
    assert.equal(readLibrarySnapshot({ ...snapshot(), context }, owner), null);
  });

  it("rejects context and scope that disagree on the page size", () => {
    const context = JSON.stringify(["library", owner, { ...filters, searchQuery: "" }, "detail", 8, 1]);
    assert.equal(readLibrarySnapshot({ ...snapshot(), context }, owner), null);
  });

  it("rejects context and scope that disagree on the font scale", () => {
    const context = JSON.stringify(["library", owner, { ...filters, searchQuery: "" }, "detail", 4, 1.3]);
    assert.equal(readLibrarySnapshot({ ...snapshot(), context }, owner), null);
  });

  it("drops departures whose params disagree with their saved list scope", () => {
    for (const patch of [{ q: "different" }, { status: "completed" }, { libraryType: "kdrama" },
      { rating: "11" }, { year: "26" }, { sort: "invalid" }, { view: "external-view" }]) {
      const value = session();
      Object.assign(value.departures[token]!.params, patch);
      assert.deepEqual(read(value).departures, {});
    }
  });

  it("rejects structured or excessive param values", () => {
    for (const q of [1, ["synthetic"], { q: "synthetic" }, "a".repeat(2001)]) {
      const value = session();
      assert.deepEqual(read({ ...value, departures: {
        [token]: { ...value.departures[token], params: { ...value.departures[token]!.params, q } }
      } }).departures, {});
    }
  });

  it("does not restore unknown navigation destinations from route params", () => {
    const value = session();
    value.departures[token]!.params.returnTo = "https://outside.invalid/collect";
    value.departures[token]!.params.pathname = "//outside.invalid/collect";
    const restored = read(value).departures[token];
    assert.ok(restored);
    assert.deepEqual(restored.params, createLibraryRouteParams(filters, "detail"));
  });

  it("rejects addresses and path traversal used as departure content identity", () => {
    for (const contentId of ["https://outside.invalid/collect", "//outside.invalid/collect", "/library", "../content/other"]) {
      const value = session();
      value.departures[token]!.contentId = contentId;
      assert.deepEqual(read(value).departures, {}, contentId);
    }
  });

  it("keeps at most the ten most recent departure tokens", () => {
    const original = session();
    const departure = original.departures[token]!;
    original.departures = Object.fromEntries(Array.from({ length: 12 }, (_, i) => [
      `r-synthetic-return-${String(i).padStart(3, "0")}`, departure
    ]));
    const restored = read(original);
    assert.equal(Object.keys(restored.departures).length, 10);
    assert.equal(restored.departures["r-synthetic-return-000"], undefined);
    assert.ok(restored.departures["r-synthetic-return-011"]);
  });

  it("ignores a malformed sibling entry without losing a valid departure", () => {
    const value = session();
    assert.deepEqual(read({ ...value, departures: {
      "not-a-token": value.departures[token],
      "r-synthetic-invalid-002": null,
      ...value.departures
    } }).departures, value.departures);
  });

  it("rejects an invalid origin without discarding an independent valid departure", () => {
    const value = session();
    const restored = read({ ...value, origin: { ...value.origin, scope: scope("", otherOwner) } });
    assert.equal(restored.origin, null);
    assert.deepEqual(restored.departures, value.departures);
  });
});
