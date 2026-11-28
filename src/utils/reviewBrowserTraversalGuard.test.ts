import assert from "node:assert/strict";
import { it } from "node:test";
import { guardReviewBrowserTraversal } from "./reviewBrowserTraversalGuard";

const current = "https://fixture.invalid/content/work?season=1";
function traversal(fields: Record<string, unknown> = {}, cancelable = true) {
  return Object.assign(new Event("navigate", { cancelable }), {
    navigationType: "traverse", destination: { sameDocument: true, url: "https://fixture.invalid/library" },
    hashChange: false, ...fields
  });
}
function setup({ allow = false, focused = true } = {}) {
  const target = new EventTarget();
  let confirmations = 0;
  const cleanup = guardReviewBrowserTraversal(target, {
    currentUrl: () => current, isFocused: () => focused,
    confirmLeave: () => { confirmations++; return allow; }
  });
  return { target, cleanup, get confirmations() { return confirmations; } };
}
it("114 T-1: cancel blocks the original traversal without replacing its state", () => {
  const guard = setup(), event = traversal();
  assert.equal(guard.target.dispatchEvent(event), false);
  assert.equal(event.defaultPrevented, true); assert.equal(guard.confirmations, 1);
});
it("114 T-2: discard allows the original traversal once without dispatching a second event", () => {
  const guard = setup({ allow: true }), event = traversal();
  assert.equal(guard.target.dispatchEvent(event), true);
  assert.equal(event.defaultPrevented, false); assert.equal(guard.confirmations, 1);
});
it("114 T-3: noncancellable traversals are not presented as protected", () => {
  const guard = setup(), event = traversal({}, false);
  guard.target.dispatchEvent(event); assert.equal(event.defaultPrevented, false); assert.equal(guard.confirmations, 0);
});
it("114 T-4: push replace and reload retain their existing handling", () => {
  const guard = setup();
  for (const navigationType of ["push", "replace", "reload"]) {
    const event = traversal({ navigationType }); guard.target.dispatchEvent(event); assert.equal(event.defaultPrevented, false);
  }
  assert.equal(guard.confirmations, 0);
});
it("114 T-5: a background editor never blocks another screen", () => {
  const guard = setup({ focused: false }), event = traversal(); guard.target.dispatchEvent(event);
  assert.equal(event.defaultPrevented, false); assert.equal(guard.confirmations, 0);
});
it("114 T-6: same-document hashes and the same editor address do not ask", () => {
  const guard = setup();
  for (const fields of [{ hashChange: true }, { destination: { sameDocument: true, url: current + "#memo" } }]) {
    const event = traversal(fields); guard.target.dispatchEvent(event); assert.equal(event.defaultPrevented, false);
  }
  assert.equal(guard.confirmations, 0);
});
it("114 T-7: another document origin or invalid destination is left to existing guards", () => {
  const guard = setup();
  for (const destination of [{ sameDocument: false, url: "https://fixture.invalid/library" },
    { sameDocument: true, url: "https://outside.invalid/" }, { sameDocument: true, url: "not-a-url" }, {}]) {
    const event = traversal({ destination }); guard.target.dispatchEvent(event); assert.equal(event.defaultPrevented, false);
  }
  assert.equal(guard.confirmations, 0);
});
it("114 T-8: query scope changes can require the same discard decision", () => {
  const guard = setup(), event = traversal({ destination: { sameDocument: true, url: "https://fixture.invalid/content/work?season=2" } });
  guard.target.dispatchEvent(event); assert.equal(event.defaultPrevented, true); assert.equal(guard.confirmations, 1);
});
it("114 T-9: cleanup removes only this editor listener", () => {
  const guard = setup(); let other = 0; guard.target.addEventListener("navigate", () => other++); guard.cleanup();
  const event = traversal(); guard.target.dispatchEvent(event);
  assert.equal(event.defaultPrevented, false); assert.equal(guard.confirmations, 0); assert.equal(other, 1);
});
it("114 T-10: an unsupported navigation API installs no replacement history mechanism", () => {
  const cleanup = guardReviewBrowserTraversal(undefined, {
    currentUrl: () => { throw new Error("must not read"); }, isFocused: () => true, confirmLeave: () => false
  });
  assert.doesNotThrow(cleanup);
});
