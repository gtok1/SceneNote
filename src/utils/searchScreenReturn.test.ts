import assert from "node:assert/strict";
import { test } from "node:test";
import { searchSeasonIdentity } from "./searchRecommendationPolicy";
import { searchFocusRowIsVisible, searchScreenReturnIntent, type SearchScreenDeparture } from "./searchScreenReturn";

const context = { owner: "owner-a", scope: "query/filter/view-a", routeKey: "search-route" };
const source = { entry: "web:source", pathname: "/search" };
const detail = { entry: "web:detail", pathname: "/content/tmdb:123" };
const make = (): SearchScreenDeparture => ({ ...context, sourceEntry: source.entry, sourcePath: source.pathname,
  targetIdentity: searchSeasonIdentity({ external_source: "tmdb", external_id: "123", content_type: "kdrama", season_number: 2 }), blurred: false });

test("132 search focus: capture alone and a route notification before history commit cannot restore", () => {
  const captured = make();
  assert.equal(searchScreenReturnIntent(captured, context, source, true), "wait");
  assert.equal(searchScreenReturnIntent(captured, context, source, false), "wait");
  assert.equal(searchScreenReturnIntent(captured, context, detail, true), "wait");
  assert.equal(searchScreenReturnIntent(null, context, source, true), "cancel");
});

test("132 search focus: actual blur then the exact original entry grants focus without a scroll target", () => {
  const captured = make();
  assert.equal(searchScreenReturnIntent(captured, context, detail, false), "departed");
  // External IDs may be URI-encoded in the browser while Expo exposes decoded paths.
  for (const pathname of ["/content/anilist%3A99213228", "/content/anilist:99213228"]) {
    assert.equal(searchScreenReturnIntent(captured, context, { ...detail, pathname }, false), "departed");
  }
  const departed = { ...captured, blurred: true };
  assert.equal(searchScreenReturnIntent(departed, context, detail, true), "wait");
  assert.equal(searchScreenReturnIntent(departed, context, source, true), "focus");
  assert.equal(captured.blurred, false);
});

test("132 search focus: another owner, query/filter/view or mounted route cancels authority", () => {
  const departed = { ...make(), blurred: true };
  for (const other of [{ ...context, owner: null }, { ...context, owner: "owner-b" },
    { ...context, scope: "another-query" }, { ...context, routeKey: "pasted-route" }]) {
    assert.equal(searchScreenReturnIntent(departed, other, source, true), "cancel");
  }
  assert.equal(searchScreenReturnIntent(departed, context, { ...source, entry: null }, true), "cancel");
});

test("132 search focus: pasted matching URL, another pathname and direct entry grant no focus", () => {
  const departed = { ...make(), blurred: true };
  assert.equal(searchScreenReturnIntent(departed, context, { ...source, entry: "web:new-entry" }, true), "wait");
  assert.equal(searchScreenReturnIntent(departed, context, { ...source, pathname: "/library" }, true), "wait");
  assert.equal(searchScreenReturnIntent(null, context, source, true), "cancel");
});

test("132 search focus: provider ID, media namespace and selected season remain distinct", () => {
  const target = { external_source: "tmdb", external_id: "123", content_type: "kdrama", season_number: 2 };
  const identity = searchSeasonIdentity(target);
  for (const other of [{ ...target, external_source: "anilist" }, { ...target, external_id: "124" },
    { ...target, content_type: "movie" }, { ...target, season_number: 1 }, { ...target, season_number: null }]) {
    assert.notEqual(searchSeasonIdentity(other), identity);
  }
  assert.equal(searchSeasonIdentity({ ...target }), identity);
});

test("132 search focus: layout visibility rejects missing, zero, nonfinite and offscreen cells", () => {
  assert.equal(searchFocusRowIsVisible(348.5, 180, 640), true);
  assert.equal(searchFocusRowIsVisible(-20, 100, 640), true);
  for (const args of [[640, 100, 640], [-100, 100, 640], [10, 0, 640], [10, 30, 0],
    [Number.NaN, 30, 640], [10, Number.POSITIVE_INFINITY, 640]] as const) assert.equal(searchFocusRowIsVisible(args[0], args[1], args[2]), false);
});
