import assert from "node:assert/strict";
import { it } from "node:test";

import { readLibraryStatsCounts } from "./libraryStatsRead";

const sourceKeys = ["total", "completed", "pins", "tags"] as const;
const failureMessage = "감상 기록 요약을 불러오지 못했어요. 다시 시도해 주세요.";
const successfulReads = () => ({
  total: { count: 12, error: null },
  completed: { count: 4, error: null },
  pins: { count: 7, error: null },
  tags: { count: 2, error: null }
});

it("135 count: successful zero counts remain genuine zeroes", () => {
  const reads = {
    total: { count: 0, error: null }, completed: { count: 0, error: null },
    pins: { count: 0, error: null }, tags: { count: 0, error: null }
  };
  assert.deepEqual(readLibraryStatsCounts(reads), { total: 0, completed: 0, pins: 0, tags: 0 });
});

it("135 count: confirmed values are preserved without inferring relationships", () => {
  const reads = successfulReads();
  reads.total.count = 1;
  assert.deepEqual(readLibraryStatsCounts(reads), { total: 1, completed: 4, pins: 7, tags: 2 });
});

for (const key of sourceKeys) {
  it(`135 count: ${key} errors reject the complete summary and hide raw details`, () => {
    const reads = { ...successfulReads(), [key]: { count: 7, error: { message: "private database detail", code: "XX000" } } };
    assert.throws(() => readLibraryStatsCounts(reads), { name: "Error", message: failureMessage });
  });

  it(`135 count: ${key} unknown count rejects instead of becoming zero`, () => {
    const reads = { ...successfulReads(), [key]: { count: null, error: null } };
    assert.throws(() => readLibraryStatsCounts(reads), { message: failureMessage });
  });
}

for (const count of [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1]) {
  it(`135 count: invalid count ${String(count)} is not a successful count`, () => {
    const reads = successfulReads();
    reads.pins.count = count;
    assert.throws(() => readLibraryStatsCounts(reads), { message: failureMessage });
  });
}

it("135 count: non-nullish error values are rejected even when falsy", () => {
  for (const error of [false, 0, ""]) {
    const reads = { ...successfulReads(), pins: { count: 7, error } };
    assert.throws(() => readLibraryStatsCounts(reads), { message: failureMessage });
  }
});

it("135 count: successful and failed reads are not mutated", () => {
  const reads = successfulReads();
  const before = structuredClone(reads);
  for (const read of Object.values(reads)) Object.freeze(read);
  Object.freeze(reads);
  assert.deepEqual(readLibraryStatsCounts(reads), { total: 12, completed: 4, pins: 7, tags: 2 });
  assert.deepEqual(reads, before);

  const failed = Object.freeze({ ...reads, tags: Object.freeze({ count: null, error: null }) });
  assert.throws(() => readLibraryStatsCounts(failed), { message: failureMessage });
  assert.deepEqual(failed.tags, { count: null, error: null });
});
