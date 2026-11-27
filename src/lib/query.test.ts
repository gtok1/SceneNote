import assert from "node:assert/strict";
import { afterEach, test } from "node:test";

import { queryClient, queryKeys } from "./query";

afterEach(() => queryClient.clear());

test("episode pin caches isolate both the work and episode within an account", () => {
  const original = [{ id: "b-pin", memo: "B 1화" }];
  queryClient.setQueryData(queryKeys.pins.byEpisode("user", "B", "b1"), original);
  assert.equal(queryClient.getQueryData(queryKeys.pins.byEpisode("user", "A", "b1")), undefined);
  assert.equal(queryClient.getQueryData(queryKeys.pins.byEpisode("user", "B", "b2")), undefined);
  assert.equal(queryClient.getQueryData(queryKeys.pins.byEpisode("other", "B", "b1")), undefined);
  assert.deepEqual(queryClient.getQueryData(queryKeys.pins.byEpisode("user", "B", "b1")), original);
});

test("episode pin invalidation reaches the matching work and episode", async () => {
  const target = queryKeys.pins.byEpisode("user", "A", "a1");
  const neighbors = [
    queryKeys.pins.byEpisode("user", "A", "a2"),
    queryKeys.pins.byEpisode("user", "B", "a1"),
    queryKeys.pins.byEpisode("other", "A", "a1")
  ];
  for (const key of [target, ...neighbors]) queryClient.setQueryData(key, []);
  await queryClient.invalidateQueries({ queryKey: target, refetchType: "none" });
  assert.equal(queryClient.getQueryState(target)?.isInvalidated, true);
  for (const key of neighbors) assert.equal(queryClient.getQueryState(key)?.isInvalidated, false);
});
