import assert from "node:assert/strict";
import { describe, it } from "node:test";

import {
  pinListHistoryEntry,
  pinListLeafKey,
  pinListRestoreOffset,
  pinListRouteTransition,
  pinListScrollAnchorId,
  resolvePinListAnchor,
  type PinListDeparture,
  type PinListSnapshot
} from "./pinListReturn";

const owner = "10000000-0000-4000-8000-000000000001";
const contentId = "20000000-0000-4000-8000-000000000001";
const otherContentId = "20000000-0000-4000-8000-000000000002";
const episodeId = "30000000-0000-4000-8000-000000000001";
const otherEpisodeId = "30000000-0000-4000-8000-000000000002";
const pinId = "40000000-0000-4000-8000-000000000001";
const otherPinId = "40000000-0000-4000-8000-000000000002";
const snapshot = (patch: Partial<PinListSnapshot> = {}): PinListSnapshot => ({
  ids: ["a", "b", "c", "d", "e"], anchorId: "c", relativeY: 20, offset: 2366, ...patch
});
const departure = (patch: Partial<PinListDeparture> = {}): PinListDeparture => ({
  scope: { owner, contentId, episodeId }, epoch: 3, sourceEntry: "web:source-entry",
  targetPinId: pinId, detailEntry: null, snapshot: snapshot(), visit: 0,
  phase: "departing", kind: "pin", ...patch
});
const listRoute = (entry = "web:source-entry") => ({ pathname: `/content/${contentId}/pins`, episodeId, entry });
const detailRoute = (entry = "web:detail-entry") => ({ pathname: `/pins/${pinId}`, episodeId: undefined, entry });
const toDetail = () => {
  const value = pinListRouteTransition(departure(), detailRoute());
  assert.ok(value);
  return value;
};

it("163 T-1 retains a visible anchor and falls back when it is absent or outside the viewport", () => {
  const input = {
    currentAnchorId: "opened", currentAnchorTop: 100, currentAnchorHeight: 98,
    viewportHeight: 600, firstVisibleId: "first"
  };
  const cases: [Partial<Parameters<typeof pinListScrollAnchorId>[0]>, string | null][] = [
    [{}, "opened"], [{ currentAnchorTop: -50 }, "opened"],
    [{ currentAnchorTop: -98 }, "first"], [{ currentAnchorTop: 600 }, "first"],
    [{ currentAnchorTop: null }, "first"], [{ currentAnchorId: null }, "first"],
    [{ currentAnchorTop: NaN }, "first"], [{ viewportHeight: 0 }, "first"],
    [{ currentAnchorHeight: 0 }, "first"], [{ currentAnchorId: null, firstVisibleId: null }, null]
  ];
  for (const [patch, expected] of cases) {
    assert.equal(pinListScrollAnchorId({ ...input, ...patch }), expected);
  }
});

describe("107 pin list anchor and measured offset", () => {
  it("locates the exact pin ID at its current index after insertion or reorder", () => {
    assert.deepEqual(resolvePinListAnchor(snapshot(), ["x", "e", "c", "a"]), { id: "c", index: 2 });
    assert.deepEqual(resolvePinListAnchor(snapshot(), ["c", "b", "a"]), { id: "c", index: 0 });
  });

  it("chooses the nearest surviving original neighbour with next winning a distance tie", () => {
    assert.deepEqual(resolvePinListAnchor(snapshot(), ["b", "d"]), { id: "d", index: 1 });
    assert.deepEqual(resolvePinListAnchor(snapshot(), ["a", "b", "e"]), { id: "b", index: 1 });
    assert.deepEqual(resolvePinListAnchor(snapshot(), ["a", "e"]), { id: "e", index: 1 });
  });

  it("does not substitute a newly inserted pin when every old pin disappeared", () => {
    assert.equal(resolvePinListAnchor(snapshot(), ["new-1", "new-2"]), null);
    assert.equal(resolvePinListAnchor(snapshot(), []), null);
    assert.equal(resolvePinListAnchor(snapshot({ anchorId: null }), ["a"]), null);
    assert.equal(resolvePinListAnchor(snapshot({ anchorId: "not-in-snapshot" }), ["a"]), null);
  });

  it("uses measured layout and the recorded relative Y rather than the old pixel offset", () => {
    assert.equal(pinListRestoreOffset(snapshot(), 500, 80, 2000, 600), 560);
    assert.equal(pinListRestoreOffset(snapshot({ offset: 9999 }), 500, 80, 2000, 600), 560);
    assert.equal(pinListRestoreOffset(snapshot({ relativeY: -30 }), 500, 80, 2000, 600), 610);
    assert.equal(pinListRestoreOffset(snapshot({ relativeY: 0 }), 0, 0, 2000, 600), 0);
  });

  it("waits for positive viewport/content measurements and rejects non-finite or negative layout inputs", () => {
    const valid = [500, 80, 2000, 600];
    for (let index = 0; index < valid.length; index++) {
      for (const invalid of [NaN, Infinity, -Infinity, -1]) {
        const values = [...valid]; values[index] = invalid;
        assert.equal(pinListRestoreOffset(snapshot(), values[0]!, values[1]!, values[2]!, values[3]!), null);
      }
    }
    assert.equal(pinListRestoreOffset(snapshot(), 500, 80, 0, 600), null);
    assert.equal(pinListRestoreOffset(snapshot(), 500, 80, 2000, 0), null);
    for (const relativeY of [NaN, Infinity, -Infinity]) {
      assert.equal(pinListRestoreOffset(snapshot({ relativeY }), 500, 80, 2000, 600), null);
    }
  });

  it("clamps the restored offset at both ends of a shorter or resized list", () => {
    assert.equal(pinListRestoreOffset(snapshot({ relativeY: 900 }), 10, 0, 2000, 600), 0);
    assert.equal(pinListRestoreOffset(snapshot({ relativeY: -900 }), 1800, 0, 2000, 600), 1400);
    assert.equal(pinListRestoreOffset(snapshot(), 500, 0, 300, 600), 0);
  });
});

describe("107 exact navigation departure lifetime", () => {
  it("does not declare a return while the original list is still departing", () => {
    const original = departure();
    assert.equal(pinListRouteTransition(original, listRoute()), original);
    assert.equal(original.phase, "departing");
    assert.equal(original.detailEntry, null);
  });

  it("binds the first actual detail entry and returns only to the exact source entry", () => {
    const original = departure();
    const detail = pinListRouteTransition(original, detailRoute());
    assert.ok(detail);
    assert.equal(detail.phase, "detail");
    assert.equal(detail.detailEntry, "web:detail-entry");
    assert.equal(detail.visit, 1);
    assert.equal(detail.epoch, original.epoch);
    assert.deepEqual(detail.scope, original.scope);
    const returned = pinListRouteTransition(detail, listRoute());
    assert.ok(returned);
    assert.equal(returned.phase, "returned");
    assert.equal(returned.visit, 1);
    assert.equal(pinListRouteTransition(detail, listRoute("web:unrelated-source")), null);
    assert.equal(original.phase, "departing");
  });

  it("treats repeated observations as the same visit and a real forward entry as a new visit", () => {
    const detail = toDetail();
    assert.equal(pinListRouteTransition(detail, detailRoute()), detail);
    const returned = pinListRouteTransition(detail, listRoute());
    assert.ok(returned);
    assert.equal(pinListRouteTransition(returned, listRoute()), returned);
    const forwarded = pinListRouteTransition(returned, detailRoute());
    assert.ok(forwarded);
    assert.equal(forwarded.phase, "detail");
    assert.equal(forwarded.visit, 2);
    assert.equal(pinListRouteTransition(returned, detailRoute("web:new-pasted-entry")), null);
  });

  it("rejects direct-looking routes with missing or contradictory entry evidence", () => {
    assert.equal(pinListRouteTransition(departure(), { ...detailRoute(), entry: null }), null);
    assert.equal(pinListRouteTransition(departure(), { ...listRoute(), entry: null }), null);
    assert.equal(pinListRouteTransition(departure(), detailRoute("web:source-entry")), null);
    assert.equal(pinListRouteTransition(toDetail(), detailRoute("web:unrelated-detail")), null);
  });

  it("does not return a pin departure through another work, episode, root tab or external route", () => {
    const detail = toDetail();
    for (const route of [
      { ...listRoute(), pathname: `/content/${otherContentId}/pins` },
      { ...listRoute(), episodeId: otherEpisodeId }, { ...listRoute(), episodeId: null },
      { ...listRoute(), episodeId: [episodeId] }, { ...detailRoute(), pathname: `/pins/${otherPinId}` },
      { ...listRoute(), pathname: "/pins" }, { ...listRoute(), pathname: "/profile" },
      { ...listRoute(), pathname: `https://outside.invalid/content/${contentId}/pins` }
    ]) assert.equal(pinListRouteTransition(detail, route), null);
  });

  it("allows only the owned work and actual episode for create-screen departures", () => {
    const original = departure({ kind: "create", targetPinId: null });
    const route = { pathname: "/pins/new", contentId, episodeId, entry: "web:create-entry" };
    const create = pinListRouteTransition(original, route);
    assert.ok(create);
    assert.equal(create.phase, "detail");
    assert.equal(create.detailEntry, "web:create-entry");
    assert.equal(pinListRouteTransition(create, listRoute())?.phase, "returned");
    for (const patch of [{ contentId: otherContentId }, { contentId: [contentId] },
      { episodeId: otherEpisodeId }, { episodeId: null }, { pathname: `/pins/${pinId}` }]) {
      assert.equal(pinListRouteTransition(original, { ...route, ...patch }), null);
    }
  });

  it("normalizes only missing movie episode query values for the same source entry", () => {
    const original = departure({ scope: { owner, contentId, episodeId: null } });
    const detail = pinListRouteTransition(original, detailRoute());
    assert.ok(detail);
    for (const episode of [null, undefined, ""]) {
      assert.equal(pinListRouteTransition(detail, { ...listRoute(), episodeId: episode })?.phase, "returned");
    }
    assert.equal(pinListRouteTransition(detail, { ...listRoute(), episodeId }), null);
  });

  it("accepts bounded web entry identities without treating arbitrary structures as evidence", () => {
    assert.equal(pinListHistoryEntry("entry-id"), "web:entry-id");
    assert.equal(pinListHistoryEntry(0), "web:0");
    for (const value of [null, undefined, "", "a".repeat(201), {}, ["entry-id"], NaN, Infinity]) {
      assert.equal(pinListHistoryEntry(value), null);
    }
  });

  it("selects the actual nested native route key rather than a sibling or parent", () => {
    const state = { index: 1, routes: [
      { key: "unselected" },
      { key: "parent", state: { index: 0, routes: [{ key: "detail" }, { key: "other" }] } }
    ] };
    assert.equal(pinListLeafKey(state), "native:detail");
    assert.equal(pinListLeafKey({ routes: [{ key: "first" }, { key: "last" }] }), "native:last");
    assert.equal(pinListLeafKey({ index: 9, routes: [{ key: "first" }] }), null);
    for (const value of [null, undefined, {}, [], { routes: [] }]) assert.equal(pinListLeafKey(value), null);
  });
});
