import assert from "node:assert/strict";
import { test } from "node:test";

test("153 T-4: moves focus once without scrolling", async () => {
  const { moveFocusIfInside } = await import("./webFocus");
  const activeElement = {};
  const calls: unknown[] = [];
  const container = { contains(node: unknown) { assert.equal(this, container); return node === activeElement; } };
  const target = { focus(options: unknown) { assert.equal(this, target); calls.push(options); } };
  assert.equal(moveFocusIfInside(container, target, activeElement), true);
  assert.deepEqual(calls, [{ preventScroll: true }]);
});

test("153 T-5: never moves focus from outside", async () => {
  const { moveFocusIfInside } = await import("./webFocus");
  assert.equal(moveFocusIfInside({ contains: () => false }, { focus: () => assert.fail("focus called") }, {}), false);
});

test("153 T-6: missing or invalid container cannot throw", async () => {
  const { moveFocusIfInside } = await import("./webFocus");
  for (const container of [null, {}, { contains: true }, { contains: () => { throw new Error("Not a node"); } }]) {
    assert.equal(moveFocusIfInside(container, { focus: () => assert.fail("focus called") }, {}), false);
  }
});

test("153 T-7: missing or invalid target cannot throw", async () => {
  const { moveFocusIfInside } = await import("./webFocus");
  for (const target of [null, {}, { focus: true }, { focus: () => { throw new Error("Cannot focus"); } }]) {
    assert.equal(moveFocusIfInside({ contains: () => true }, target, {}), false);
  }
});
