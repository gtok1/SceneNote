import { test } from "node:test";
import assert from "node:assert/strict";
import { episodeScreenLocationCommitted, episodeScreenReturnTransition, type EpisodeScreenDeparture, type EpisodeScreenLocation } from "./episodeScreenReturn";
import { pinListRestoreOffset, resolvePinListAnchor } from "./pinListReturn";

const scope = { owner: "owner-a", contentId: "work-a", seasonId: "season-a" };
const source: EpisodeScreenLocation = { pathname: "/content/work-a/episodes", contentId: null, episodeId: null, entry: "source" };
const target: EpisodeScreenLocation = { pathname: "/content/work-a/pins", contentId: null, episodeId: "ep-31", entry: "pins-entry" };
const make = (): EpisodeScreenDeparture => ({ scope, routeKey: "list-route", sourceEntry: "source", targetEpisodeId: "ep-31", kind: "pins", detailEntry: null, phase: "departing", visit: 0,
  snapshot: { ids: ["ep-30", "ep-31", "ep-32"], anchorId: "ep-31", relativeY: 80, offset: 2800 } });

test("131 episode return: exact memory-route departure and pins Back/Forward grant one visit each", () => {
  const leaving = make(); const detail = episodeScreenReturnTransition(leaving, scope, "list-route", target); assert.ok(detail); assert.equal(detail.phase, "detail");
  const back = episodeScreenReturnTransition(detail, scope, "list-route", source); assert.ok(back); assert.equal(back.phase, "returned"); assert.equal(back.visit, 1);
  const forward = episodeScreenReturnTransition(back, scope, "list-route", target); assert.ok(forward); assert.equal(forward.visit, 2);
  const secondBack = episodeScreenReturnTransition(forward, scope, "list-route", source); assert.equal(secondBack?.phase, "returned"); assert.equal(secondBack?.visit, 2);
  assert.equal(leaving.phase, "departing");
});

test("131 episode return: owner, content, actual season, route and source entry boundaries reject reuse", () => {
  const detail = episodeScreenReturnTransition(make(), scope, "list-route", target)!;
  for (const other of [null, { ...scope, owner: "owner-b" }, { ...scope, contentId: "work-b" }, { ...scope, seasonId: "season-b" }]) assert.equal(episodeScreenReturnTransition(detail, other, "list-route", source), null);
  assert.equal(episodeScreenReturnTransition(detail, scope, "other-route", source), null);
  assert.equal(episodeScreenReturnTransition(detail, scope, "list-route", { ...source, entry: "pasted-same-url" }), null);
  assert.equal(episodeScreenReturnTransition(detail, scope, "list-route", { ...source, entry: null }), null);
});

test("131 episode return: unrelated, wrong episode and a newly pasted matching detail have no authority", () => {
  const detail = episodeScreenReturnTransition(make(), scope, "list-route", target)!;
  for (const other of [{ ...target, episodeId: "ep-32" }, { ...target, pathname: "/content/work-b/pins" }, { ...target, pathname: "/library" }, { ...target, entry: "new-detail-entry" }, { ...target, entry: "source" }]) assert.equal(episodeScreenReturnTransition(detail, scope, "list-route", other), null);
});

test("131 episode return: create requires the exact content and episode query pair", () => {
  const departure = { ...make(), kind: "create" as const };
  const create = { pathname: "/pins/new", contentId: "work-a", episodeId: "ep-31", entry: "create-entry" };
  const next = episodeScreenReturnTransition(departure, scope, "list-route", create); assert.equal(next?.phase, "detail");
  assert.equal(episodeScreenReturnTransition(departure, scope, "list-route", { ...create, contentId: "work-b" }), null);
  assert.equal(episodeScreenReturnTransition(departure, scope, "list-route", { ...create, episodeId: "ep-32" }), null);
});

test("131 episode return: stable IDs survive reorder and deleted anchors select the nearest old neighbour", () => {
  const snapshot = make().snapshot;
  assert.deepEqual(resolvePinListAnchor(snapshot, ["ep-32", "ep-31", "ep-30"]), { id: "ep-31", index: 1 });
  assert.deepEqual(resolvePinListAnchor(snapshot, ["ep-30", "ep-32"]), { id: "ep-32", index: 1 });
  assert.deepEqual(resolvePinListAnchor(snapshot, ["ep-30"]), { id: "ep-30", index: 0 });
  assert.equal(resolvePinListAnchor(snapshot, ["unrelated-new"]), null); assert.equal(resolvePinListAnchor(snapshot, []), null);
});

test("131 episode return: layout-ready offsets preserve relative Y and clamp only to available bounds", () => {
  const snapshot = make().snapshot;
  assert.equal(pinListRestoreOffset(snapshot, 2900, 20, 6000, 640), 2840);
  assert.equal(pinListRestoreOffset(snapshot, 5900, 20, 6000, 640), 5360);
  assert.equal(pinListRestoreOffset(snapshot, 2900, 20, 0, 640), null);
  assert.equal(pinListRestoreOffset(snapshot, 2900, 20, 6000, 0), null);
  assert.equal(pinListRestoreOffset(snapshot, Number.NaN, 20, 6000, 640), null);
});

test("131 episode return: wait for the browser URL to commit before observing a React route", () => {
  assert.equal(episodeScreenLocationCommitted(target, source), false);
  assert.equal(episodeScreenLocationCommitted(target, target), true);
  assert.equal(episodeScreenLocationCommitted(source, target), false);
  assert.equal(episodeScreenLocationCommitted(source, source), true);
});

test("131 episode return: same-path different episode and create content queries must also commit", () => {
  assert.equal(episodeScreenLocationCommitted(target, { ...target, episodeId: "ep-32" }), false);
  const create = { pathname: "/pins/new", contentId: "work-a", episodeId: "ep-31", entry: "create" };
  assert.equal(episodeScreenLocationCommitted(create, { ...create, contentId: "work-b" }), false);
  assert.equal(episodeScreenLocationCommitted(create, { ...create, episodeId: "ep-32" }), false);
  assert.equal(episodeScreenLocationCommitted(create, create), true);
});
