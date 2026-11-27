import assert from "node:assert/strict";
import { it } from "node:test";
import { QueryClient } from "@tanstack/react-query";

import { queryKeys } from "../lib/query";

const saved = { id: "pin-one", memo: "saved" };

it("PIN-D1: editing retains the last loaded pin during optimistic removal", async () => {
  const state = await import("./pinDetailState");
  assert.equal(state.pinForDetail(null, saved, "pin-one", true), saved);
});

it("PIN-D2: a last-loaded pin never leaks into a different pin route", async () => {
  const state = await import("./pinDetailState");
  assert.equal(state.pinForDetail(undefined, saved, "pin-two", true), null);
});

it("PIN-D3: a missing pin outside editing uses the recoverable empty state", async () => {
  const state = await import("./pinDetailState");
  assert.equal(state.pinForDetail(null, saved, "pin-one", false), null);
});

it("PIN-D4: freshly loaded data replaces the retained pin", async () => {
  const state = await import("./pinDetailState");
  const updated = { ...saved, memo: "updated" };
  assert.equal(state.pinForDetail(updated, saved, "pin-one", true), updated);
});

it("pin detail caches are isolated per account and refreshed with that account's pins", async () => {
  const client = new QueryClient();
  try {
    const first = queryKeys.pins.single("user-one", saved.id);
    const second = queryKeys.pins.single("user-two", saved.id);
    client.setQueryData(first, saved);
    assert.equal(client.getQueryData(second), undefined);
    client.setQueryData(second, null);
    await client.invalidateQueries({ queryKey: queryKeys.pins.all("user-one") });
    assert.equal(client.getQueryState(first)?.isInvalidated, true);
    assert.equal(client.getQueryState(second)?.isInvalidated, false);
  } finally {
    client.clear();
  }
});
