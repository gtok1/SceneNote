import assert from "node:assert/strict";
import { it } from "node:test";

import type { ReviewDraft } from "./reviewDraft";
import { reviewSubmitFeedbackMessage, type ReviewSubmitFeedback } from "./reviewSubmitFeedback";

const draft = (): ReviewDraft => ({
  rating: 4.5,
  oneLineReview: "저장된 한줄 후기",
  body: "저장된 소감",
  isSpoiler: false,
  firstWatchedDate: { year: "2025", month: "06", day: "07" },
  lastWatchedDate: { year: "2025", month: "07", day: "08" }
});

function dateFeedback(
  scope: "first" | "last" | "range",
  snapshot = draft()
): Extract<ReviewSubmitFeedback, { kind: "date" }> {
  return {
    kind: "date",
    scope,
    message: "해당 본 시기를 확인해 주세요.",
    firstWatchedDate: { ...snapshot.firstWatchedDate },
    lastWatchedDate: { ...snapshot.lastWatchedDate }
  };
}

it("123: no submit feedback produces no message", () => {
  assert.equal(reviewSubmitFeedbackMessage(null, draft()), null);
});

it("123: first-date feedback follows exact first-date values and survives unrelated edits", () => {
  const current = draft(), error = dateFeedback("first", current);
  assert.notStrictEqual(current.firstWatchedDate, error.firstWatchedDate);
  assert.equal(reviewSubmitFeedbackMessage(error, current), error.message);
  assert.equal(reviewSubmitFeedbackMessage(error, {
    ...current,
    body: "아직 저장하지 않은 소감",
    lastWatchedDate: { year: "2026", month: "12", day: "31" }
  }), error.message);
  for (const edit of [{ year: "2026" }, { month: "08" }, { day: "09" }]) {
    assert.equal(reviewSubmitFeedbackMessage(error, {
      ...current, firstWatchedDate: { ...current.firstWatchedDate, ...edit }
    }), null);
  }
  assert.equal(reviewSubmitFeedbackMessage(error, draft()), error.message);
});

it("123: last-date feedback survives first-date edits and returns when last-date raw input is restored", () => {
  const current = draft(), error = dateFeedback("last", current);
  assert.equal(reviewSubmitFeedbackMessage(error, {
    ...current, rating: 8.5, firstWatchedDate: { year: "2024", month: "01", day: "01" }
  }), error.message);
  for (const edit of [{ year: "2026" }, { month: "08" }, { day: "09" }]) {
    assert.equal(reviewSubmitFeedbackMessage(error, {
      ...current, lastWatchedDate: { ...current.lastWatchedDate, ...edit }
    }), null);
  }
  assert.equal(reviewSubmitFeedbackMessage(error, structuredClone(current)), error.message);
});

it("123: date-order feedback depends on both dates but not on review edits", () => {
  const current = draft(), error = dateFeedback("range", current);
  assert.equal(reviewSubmitFeedbackMessage(error, { ...current, oneLineReview: "고친 후기", isSpoiler: true }), error.message);
  assert.equal(reviewSubmitFeedbackMessage(error, {
    ...current, firstWatchedDate: { ...current.firstWatchedDate, day: "06" }
  }), null);
  assert.equal(reviewSubmitFeedbackMessage(error, {
    ...current, lastWatchedDate: { ...current.lastWatchedDate, day: "09" }
  }), null);
  assert.equal(reviewSubmitFeedbackMessage(error, structuredClone(current)), error.message);
});

it("123: changing invalid raw dates hides only the old feedback without validating the new date", () => {
  const current = { ...draft(), firstWatchedDate: { year: "2025", month: "13", day: "" } };
  const error = dateFeedback("first", current);
  const stillInvalid = { ...current, firstWatchedDate: { ...current.firstWatchedDate, month: "14" } };
  assert.equal(reviewSubmitFeedbackMessage(error, stillInvalid), null);
  assert.equal(stillInvalid.firstWatchedDate.month, "14");
  assert.equal(reviewSubmitFeedbackMessage(error, current), error.message);
  const rawError = dateFeedback("first", { ...current, firstWatchedDate: { year: "2025", month: "01", day: "01" } });
  assert.equal(reviewSubmitFeedbackMessage(rawError, {
    ...current, firstWatchedDate: { year: "2025", month: "1", day: "01" }
  }), null);
});

it("123: partial-save feedback distinguishes each unsaved review edit and a restored saved review", () => {
  const savedReview = draft();
  const message = "본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요.";
  const error: ReviewSubmitFeedback = { kind: "persistent", message, savedReview };
  const savedPrefix = "별점과 후기는 저장된 상태예요. ";
  const editedPrefix = "앞서 저장한 감상은 남아 있어요. 새로 고친 감상은 아직 저장하지 않았어요. ";
  assert.equal(reviewSubmitFeedbackMessage(error, structuredClone(savedReview)), savedPrefix + message);
  assert.equal(reviewSubmitFeedbackMessage(error, {
    ...savedReview, lastWatchedDate: { year: "2026", month: "11", day: "27" }
  }), savedPrefix + message);
  for (const edit of [
    { rating: 5.5 },
    { oneLineReview: `${savedReview.oneLineReview} ` },
    { body: "새로 고친 소감" },
    { isSpoiler: true }
  ]) {
    assert.equal(reviewSubmitFeedbackMessage(error, { ...savedReview, ...edit }), editedPrefix + message);
    assert.equal(reviewSubmitFeedbackMessage(error, draft()), savedPrefix + message);
  }
});

it("123: persistent offline and timeout details remain unchanged through local edits", () => {
  const timeout = "응답이 늦어 저장 결과를 확인하지 못했어요. 연결을 확인한 뒤 다시 저장해 주세요.";
  const current = { ...draft(), rating: null, body: "", firstWatchedDate: { year: "", month: "13", day: "" } };
  for (const message of ["오프라인 상태예요. 연결을 확인한 뒤 다시 저장해 주세요.", timeout]) {
    assert.equal(reviewSubmitFeedbackMessage({ kind: "persistent", message }, current), message);
  }
  assert.equal(reviewSubmitFeedbackMessage({ kind: "persistent", message: timeout, savedReview: draft() }, draft()),
    "별점과 후기는 저장된 상태예요. " + timeout);
  assert.equal(reviewSubmitFeedbackMessage({ kind: "persistent", message: timeout, savedReview: draft() }, current),
    "앞서 저장한 감상은 남아 있어요. 새로 고친 감상은 아직 저장하지 않았어요. " + timeout);
});

it("123: deriving feedback does not mutate current input or error snapshots", () => {
  const current = draft(), savedReview = structuredClone(current);
  const dateError = dateFeedback("range", current);
  const persistent: ReviewSubmitFeedback = { kind: "persistent", message: "날짜 저장 결과를 확인해 주세요.", savedReview };
  const before = structuredClone({ current, dateError, persistent });
  for (const value of [current, savedReview]) {
    Object.freeze(value.firstWatchedDate); Object.freeze(value.lastWatchedDate); Object.freeze(value);
  }
  Object.freeze(dateError.firstWatchedDate); Object.freeze(dateError.lastWatchedDate); Object.freeze(dateError);
  Object.freeze(persistent);
  assert.equal(reviewSubmitFeedbackMessage(dateError, current), dateError.message);
  assert.ok(reviewSubmitFeedbackMessage(persistent, current)?.startsWith("별점과 후기는 저장된 상태예요. "));
  assert.deepEqual({ current, dateError, persistent }, before);
});
