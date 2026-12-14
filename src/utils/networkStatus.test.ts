import assert from "node:assert/strict";
import { it } from "node:test";
import { onlineManager, QueryClient, QueryObserver } from "@tanstack/react-query";

import { createNetworkStatusListener, type NetworkStatusLike } from "./networkStatus";

function networkSource(read: () => Promise<NetworkStatusLike | null | undefined>) {
  let notify: ((state: NetworkStatusLike) => void) | undefined;
  let removals = 0;
  return {
    read,
    subscribe(listener: (state: NetworkStatusLike) => void) {
      notify = listener;
      return () => { removals++; };
    },
    // Keep the callback to exercise notifications already queued when a subscription ends.
    emit(state: NetworkStatusLike) { notify?.(state); },
    get removals() { return removals; }
  };
}

it("165 T-1① publishes the initial network state and reports later changes", async () => {
  const source = networkSource(async () => ({ isConnected: false }));
  const values: boolean[] = [];
  const stop = createNetworkStatusListener(source)(online => values.push(online));
  try {
    await Promise.resolve();
    assert.deepEqual(values, [false]);
    source.emit({ isConnected: true, isInternetReachable: null });
    source.emit({ isConnected: true, isInternetReachable: false });
    assert.deepEqual(values, [false, true, false]);
  } finally {
    stop();
  }
});

it("165 T-1② detaches once and ignores a queued notification and a late initial read", async () => {
  let finish!: (state: NetworkStatusLike) => void;
  const initial = new Promise<NetworkStatusLike>(resolve => { finish = resolve; });
  const source = networkSource(() => initial);
  const values: boolean[] = [];
  const stop = createNetworkStatusListener(source)(online => values.push(online));
  stop();
  source.emit({ isConnected: false });
  finish({ isConnected: true });
  await initial;
  assert.deepEqual(values, []);
  assert.equal(source.removals, 1);
});

it("165 T-1③ a rejected initial read leaves the current state alone", async () => {
  const source = networkSource(async () => { throw new Error("device read failed"); });
  const values: boolean[] = [];
  const stop = createNetworkStatusListener(source)(online => values.push(online));
  try {
    await Promise.resolve();
    assert.deepEqual(values, []);
    source.emit({ isInternetReachable: true });
    assert.deepEqual(values, [true]);
  } finally {
    stop();
  }
});

it("165 T-1④ an offline first query pauses and resumes once on reconnect without a screen", async () => {
  const source = networkSource(async () => ({ isConnected: false }));
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, gcTime: Infinity } } });
  let reads = 0;
  const observer = new QueryObserver(client, {
    queryKey: ["offline-first-read"],
    queryFn: async () => { reads++; return "saved record"; }
  });
  let unsubscribe: (() => void) | undefined;
  try {
    onlineManager.setEventListener(createNetworkStatusListener(source));
    client.mount();
    await Promise.resolve();
    const completed = new Promise<{ data: string }>(resolve => {
      unsubscribe = observer.subscribe(result => {
        if (result.isSuccess) resolve(result);
      });
    });
    assert.equal(observer.getCurrentResult().isPaused, true);
    assert.equal(reads, 0);
    source.emit({ isConnected: true });
    assert.equal((await completed).data, "saved record");
    assert.equal(reads, 1);
  } finally {
    unsubscribe?.();
    client.unmount();
    client.clear();
    onlineManager.setEventListener(() => undefined);
    onlineManager.setOnline(true);
  }
});

it("165 T-1⑤ a late initial read cannot overwrite a newer event", async () => {
  let finish!: (state: NetworkStatusLike) => void;
  const initial = new Promise<NetworkStatusLike>(resolve => { finish = resolve; });
  const source = networkSource(() => initial);
  const values: boolean[] = [];
  const stop = createNetworkStatusListener(source)(online => values.push(online));
  try {
    source.emit({ isConnected: true });
    finish({ isConnected: false });
    await initial;
    assert.deepEqual(values, [true]);
  } finally {
    stop();
  }
});
