import assert from "node:assert/strict";
import { it } from "node:test";
import { onlineManager, QueryClient, QueryObserver } from "@tanstack/react-query";

import { isInitialPinListReadPaused, shouldPreservePinListRetryFocus } from "./pinListReadState";

it("111: a first offline pin read stays recoverable through retry and reconnect", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let reads = 0;
  const observer = new QueryObserver(client, {
    queryKey: ["pins", "synthetic-owner", "synthetic-episode"],
    queryFn: async () => { reads += 1; return [{ id: "existing-pin" }]; }
  });
  client.mount();
  onlineManager.setOnline(false);
  const unsubscribe = observer.subscribe(() => {});
  try {
    const initial = observer.getCurrentResult();
    assert.equal(initial.isLoading, false);
    assert.equal(initial.isPaused, true);
    assert.equal(isInitialPinListReadPaused(initial), true);
    assert.equal(shouldPreservePinListRetryFocus(initial), false);
    assert.equal(reads, 0);
    const pending = observer.refetch();
    assert.equal(isInitialPinListReadPaused(observer.getCurrentResult()), true);
    assert.equal(reads, 0, "An offline retry must not force a request");
    onlineManager.setOnline(true);
    const resumed = await pending;
    assert.deepEqual(resumed.data, [{ id: "existing-pin" }]);
    assert.equal(reads, 1, "Reconnect resumes the original read once");
    assert.equal(isInitialPinListReadPaused(resumed), false);
  } finally {
    unsubscribe();
    client.unmount();
    client.clear();
    onlineManager.setOnline(true);
  }
});

for (const cached of [[], [{ id: "cached-pin" }]]) {
  it(`111: an offline cached ${cached.length ? "pin" : "empty list"} remains readable`, () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
    const queryKey = ["pins", "synthetic-owner", "cached-episode"];
    client.setQueryData(queryKey, cached);
    let reads = 0;
    const observer = new QueryObserver(client, {
      queryKey,
      queryFn: async () => { reads += 1; return cached; },
      staleTime: 0
    });
    onlineManager.setOnline(false);
    const unsubscribe = observer.subscribe(() => {});
    try {
      const result = observer.getCurrentResult();
      assert.equal(result.isPaused, true);
      assert.deepEqual(result.data, cached);
      assert.equal(isInitialPinListReadPaused(result), false);
      assert.equal(shouldPreservePinListRetryFocus(result), false);
      assert.equal(reads, 0);
    } finally {
      unsubscribe();
      client.clear();
      onlineManager.setOnline(true);
    }
  });
}

it("112: retry focus ownership excludes loading and cached error results", async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  const queryKey = ["pins", "synthetic-owner", "retry-focus"];
  let mode: "error" | "hold" = "error";
  let release!: () => void;
  const gate = new Promise<void>(resolve => { release = resolve; });
  const observer = new QueryObserver(client, {
    queryKey,
    queryFn: async (): Promise<{ id: string }[]> => {
      if (mode === "error") throw new Error("synthetic list read failure");
      await gate;
      return [];
    }
  });
  const unsubscribe = observer.subscribe(() => {});
  try {
    const failed = await observer.refetch();
    assert.equal(failed.isError, true);
    assert.equal(shouldPreservePinListRetryFocus(failed), true);
    mode = "hold";
    const pending = observer.refetch();
    assert.equal(observer.getCurrentResult().isLoading, true);
    assert.equal(shouldPreservePinListRetryFocus(observer.getCurrentResult()), false);
    release();
    assert.equal(shouldPreservePinListRetryFocus(await pending), false);
    mode = "error";
    for (const cached of [[], [{ id: "cached-pin" }]]) {
      client.setQueryData(queryKey, cached);
      const cachedError = await observer.refetch();
      assert.equal(cachedError.isError, true);
      assert.deepEqual(cachedError.data, cached);
      assert.equal(shouldPreservePinListRetryFocus(cachedError), false);
    }
  } finally {
    release();
    unsubscribe();
    client.clear();
  }
});
