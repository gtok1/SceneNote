import assert from "node:assert/strict";
import { it } from "node:test";

import { manualListReturnFor, manualListRouteTransition, type ManualListDeparture } from "./manualListReturn";

const targetId = "70000000-0000-4000-8000-000000127001";
const detailPath = `/library/manual/${targetId}`;
const listEntry = "web:manual-list-a", detailEntry = "web:manual-detail-a";
const departure = (): ManualListDeparture => ({
  owner: "owner-a",
  sourceEntry: listEntry,
  targetId,
  detailEntry: null,
  query: "  합성 작품  ",
  snapshot: { ids: [targetId, "70000000-0000-4000-8000-000000127002"], anchorId: targetId, relativeY: 24, offset: 6500 },
  visit: 0,
  phase: "departing"
});
const atDetail = (value = departure()) => manualListRouteTransition(value, { pathname: detailPath, entry: detailEntry })!;
const returned = (value = atDetail()) => manualListRouteTransition(value, { pathname: "/library/manual", entry: listEntry })!;

it("127: a real departure binds its first distinct detail entry and preserves owner query and geometry", () => {
  const source = departure(), detail = atDetail(source);
  assert.deepEqual(detail, { ...source, detailEntry, visit: 1, phase: "detail" });
  assert.strictEqual(detail.snapshot, source.snapshot);
  assert.equal(source.detailEntry, null);
  assert.equal(source.phase, "departing");
});

it("127: repeated observations of the same detail do not create new visits", () => {
  const detail = atDetail();
  assert.strictEqual(manualListRouteTransition(detail, { pathname: detailPath, entry: detailEntry }), detail);
  assert.equal(detail.visit, 1);
});

it("127: only a committed detail visit makes the original list entry a returned list", () => {
  const source = departure();
  assert.strictEqual(manualListRouteTransition(source, { pathname: "/library/manual", entry: listEntry }), source);
  assert.equal(manualListReturnFor(source, source.owner, listEntry), null);
  const detail = atDetail(source), back = returned(detail);
  assert.equal(back.phase, "returned");
  assert.equal(back.visit, 1);
  assert.strictEqual(manualListRouteTransition(back, { pathname: "/library/manual", entry: listEntry }), back);
  assert.strictEqual(manualListReturnFor(back, back.owner, listEntry), back);
});

it("127: browser Forward to the bound detail and Back support another independently identified visit", () => {
  const firstReturn = returned();
  const forward = atDetail(firstReturn);
  assert.equal(forward.phase, "detail");
  assert.equal(forward.visit, 2);
  assert.equal(forward.detailEntry, detailEntry);
  assert.equal(manualListReturnFor(forward, forward.owner, listEntry), null);
  const secondReturn = returned(forward);
  assert.equal(secondReturn.visit, 2);
  assert.equal(secondReturn.phase, "returned");
  assert.strictEqual(secondReturn.snapshot, firstReturn.snapshot);
});

it("127: the same list or detail URL under a different history entry is not authorized", () => {
  const detail = atDetail();
  assert.equal(manualListRouteTransition(detail, { pathname: "/library/manual", entry: "web:unrelated-list" }), null);
  assert.equal(manualListRouteTransition(detail, { pathname: detailPath, entry: "web:pasted-detail" }), null);
  assert.equal(manualListRouteTransition(departure(), { pathname: detailPath, entry: listEntry }), null);
  assert.equal(manualListRouteTransition(returned(), { pathname: detailPath, entry: "web:new-detail" }), null);
});

it("127: other UUID new unrelated external and trailing-slash paths clear the departure", () => {
  const detail = atDetail();
  for (const pathname of [
    "/library/manual/70000000-0000-4000-8000-000000127002",
    "/library/manual/new", "/library/manual/", `${detailPath}/`, "/library", "/",
    `https://example.invalid${detailPath}`
  ]) assert.equal(manualListRouteTransition(detail, { pathname, entry: detailEntry }), null);
});

it("127: missing history entries or a cleared departure cannot authorize direct entry restoration", () => {
  for (const pathname of ["/library/manual", detailPath]) {
    assert.equal(manualListRouteTransition(atDetail(), { pathname, entry: null }), null);
  }
  const cleared = manualListRouteTransition(atDetail(), { pathname: "/", entry: "web:home" });
  assert.equal(manualListReturnFor(cleared, "owner-a", listEntry), null);
  assert.equal(manualListReturnFor(null, "owner-a", listEntry), null);
  assert.equal(manualListReturnFor(returned(), "owner-a", null), null);
});

it("127: a returned snapshot is isolated to its exact owner and source entry", () => {
  const back = returned();
  assert.equal(manualListReturnFor(back, "owner-b", listEntry), null);
  assert.equal(manualListReturnFor(back, "owner-a", detailEntry), null);
  assert.equal(manualListReturnFor(back, "", listEntry), null);
  assert.strictEqual(manualListReturnFor(back, "owner-a", listEntry), back);
});

it("127: route transitions do not mutate frozen departure metadata or its private raw query", () => {
  const source = departure(), before = structuredClone(source);
  Object.freeze(source.snapshot.ids); Object.freeze(source.snapshot); Object.freeze(source);
  const detail = atDetail(source), back = returned(detail);
  assert.deepEqual(source, before);
  assert.equal(back.query, "  합성 작품  ");
  assert.equal(back.owner, source.owner);
  assert.equal(back.targetId, targetId);
  assert.strictEqual(back.snapshot, source.snapshot);
});

it("127: a bound detail authorizes only its verified original list return", async () => {
  const { manualListDetailFor } = await import("./manualListReturn");
  const detail = atDetail();
  assert.strictEqual(manualListDetailFor(detail, "owner-a", targetId, detailEntry), detail);
  assert.equal(detail.visit, 1);
  assert.equal(detail.query, "  합성 작품  ");
});

it("127: another owner target entry or missing entry cannot use detail return authority", async () => {
  const { manualListDetailFor } = await import("./manualListReturn");
  const detail = atDetail();
  assert.equal(manualListDetailFor(detail, "owner-b", targetId, detailEntry), null);
  assert.equal(manualListDetailFor(detail, "owner-a", "70000000-0000-4000-8000-000000127002", detailEntry), null);
  assert.equal(manualListDetailFor(detail, "owner-a", targetId, "web:pasted-detail"), null);
  assert.equal(manualListDetailFor(detail, "owner-a", targetId, listEntry), null);
  assert.equal(manualListDetailFor(detail, "owner-a", targetId, null), null);
});

it("127: direct entry unbound detail and non-detail phases have no original list return authority", async () => {
  const { manualListDetailFor } = await import("./manualListReturn");
  assert.equal(manualListDetailFor(null, "owner-a", targetId, detailEntry), null);
  assert.equal(manualListDetailFor(departure(), "owner-a", targetId, detailEntry), null);
  assert.equal(manualListDetailFor(returned(), "owner-a", targetId, detailEntry), null);
  const unbound: ManualListDeparture = { ...departure(), phase: "detail", detailEntry: null };
  assert.equal(manualListDetailFor(unbound, "owner-a", targetId, null), null);
});
