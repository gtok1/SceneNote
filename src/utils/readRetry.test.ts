import assert from "node:assert/strict";
import { test } from "node:test";
import { needsReadRecovery, readRecoveryVisible } from "./readRetry";

const subject = "최근 핀";

test("164 T-3 only a paused first read without cached data needs the offline message", async () => {
  const { isUncachedReadPaused, READ_OFFLINE_MESSAGE } = await import("./readRetry");
  assert.equal(isUncachedReadPaused({ isPaused: true, data: undefined }), true);
  assert.equal(isUncachedReadPaused({ isPaused: true, data: [] }), false);
  assert.equal(isUncachedReadPaused({ isPaused: false, data: undefined }), false);
  assert.equal(READ_OFFLINE_MESSAGE, "인터넷 연결을 확인한 뒤 다시 시도해 주세요.");
});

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

test("155 T-7: restart copy keeps the action name when fetching, in compact and full buttons", async () => {
  const { getReadRetryCopy } = await import("./readRetry");
  const accessibilityLabel = "최신 추천 처음부터 다시 찾기";
  const cases = [
    { compact: true, isFetching: false, text: "처음부터 다시 찾기" },
    { compact: true, isFetching: true, text: "다시 찾는 중…" },
    { compact: false, isFetching: false, text: accessibilityLabel },
    { compact: false, isFetching: true, text: "최신 추천 다시 찾는 중…" }
  ];
  for (const { compact, isFetching, text } of cases) {
    assert.deepEqual(getReadRetryCopy({ subject: "최신 추천", restart: true, compact, isFetching }), { accessibilityLabel, text });
  }
});

test("160 T-14 recovery needs and visit visibility", () => {
  for (const [isError, isPaused, data, expected] of [
    [true, false, [], true], [false, true, undefined, true], [false, true, [], false],
    [false, false, undefined, false], [true, true, undefined, true]
  ] as const) assert.equal(needsReadRecovery({ isError, isPaused, data }), expected);
  for (const [needsRecovery, stickyScope, scopeKey, expected] of [
    [true, null, "a", true], [false, "a", "a", true], [false, "a", "b", false],
    [false, null, "a", false], [false, null, null, false], [true, null, null, true]
  ] as const) assert.equal(readRecoveryVisible({ needsRecovery, stickyScope, scopeKey }), expected);
});
