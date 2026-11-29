import assert from "node:assert/strict";
import { test } from "node:test";

const subject = "최근 핀";

test("153 T-1: full retry copy", async () => {
  const { getReadRetryCopy } = await import("./readRetry");
  assert.deepEqual(getReadRetryCopy({ subject, isFetching: false }), {
    accessibilityLabel: "최근 핀 다시 불러오기", text: "최근 핀 다시 불러오기"
  });
});

test("153 T-2: full pending copy keeps the accessible name", async () => {
  const { getReadRetryCopy } = await import("./readRetry");
  assert.deepEqual(getReadRetryCopy({ subject, isFetching: true }), {
    accessibilityLabel: "최근 핀 다시 불러오기", text: "최근 핀 불러오는 중…"
  });
});

test("153 T-3: compact copy keeps the accessible name in both states", async () => {
  const { getReadRetryCopy } = await import("./readRetry");
  const accessibilityLabel = "최근 핀 다시 불러오기";
  assert.deepEqual(getReadRetryCopy({ subject, isFetching: false, compact: true }), { accessibilityLabel, text: "다시 불러오기" });
  assert.deepEqual(getReadRetryCopy({ subject, isFetching: true, compact: true }), { accessibilityLabel, text: "불러오는 중…" });
});
