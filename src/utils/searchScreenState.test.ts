import { test } from "node:test";
import assert from "node:assert/strict";
import { isComposingSubmitBlocked, keywordSearchInputPhase, keywordSearchRetryPlan, shouldAutoFetchNextSearchPage } from "./searchScreenState";

test("132 keyword retry: a completed replacement starts the new query before the debounce", () => {
  assert.equal(keywordSearchRetryPlan("새 작품", "이전 작품"), "new-query");
  assert.equal(keywordSearchRetryPlan("  새 작품  ", "이전 작품"), "new-query");
  assert.equal(keywordSearchRetryPlan("새 작품", ""), "new-query");
});

test("132 keyword retry: the same request retries only its failed search areas", () => {
  assert.equal(keywordSearchRetryPlan("고양이", "고양이"), "failed-only");
  assert.equal(keywordSearchRetryPlan("  고양이\t", "고양이"), "failed-only");
  assert.equal(keywordSearchRetryPlan("two words", "two words"), "failed-only");
});

test("132 keyword retry: clearing or shortening the input does not retry the old request", () => {
  for (const raw of ["", " ", "\t\n ", "가", " a ", "ㄱ"]) {
    assert.equal(keywordSearchRetryPlan(raw, "이전 작품"), "none", JSON.stringify(raw));
    assert.equal(keywordSearchRetryPlan(raw, ""), "none", JSON.stringify(raw));
  }
});

test("132 keyword retry: composing Hangul retains an existing valid request", () => {
  for (const raw of ["새ㄱ", "새ᄀ", "ㄱㄴ", "  새ㄱ  "]) {
    assert.equal(keywordSearchRetryPlan(raw, "이전 작품"), "failed-only", raw);
  }
});

test("132 keyword retry: initial composing input still has no request to retry", () => {
  for (const raw of ["새ㄱ", "새ᄀ", "ㄱㄴ", "  새ㄱ  "]) {
    assert.equal(keywordSearchRetryPlan(raw, ""), "none", raw);
  }
});

test("132 keyword retry: case, punctuation and inner whitespace are not new normalization rules", () => {
  for (const [raw, requested] of [
    ["Fate/stay night", "fate/stay night"],
    ["Fate stay night", "Fate/stay night"],
    ["two  words", "two words"],
    ["新作!", "新作"]
  ]) assert.equal(keywordSearchRetryPlan(raw!, requested!), "new-query");
});

test("132 keyword retry: after the replacement is flushed it becomes a failed-only retry", () => {
  assert.equal(keywordSearchRetryPlan("새 작품", "이전 작품"), "new-query");
  // Parent runSearch has now flushed the completed value; a later Retry must not search twice.
  assert.equal(keywordSearchRetryPlan("새 작품", "새 작품"), "failed-only");
  assert.equal(keywordSearchRetryPlan("새 작품ㄱ", "새 작품"), "failed-only");
  assert.equal(keywordSearchRetryPlan("", "새 작품"), "none");
});

test("132 input phase: initial incomplete Hangul is composing rather than a completed empty result", () => {
  for (const raw of ["가ㄴ", "ㄱㄴ", "가ᄀ", "  가ㄴ  "]) assert.equal(keywordSearchInputPhase(raw, ""), "composing", raw);
});

test("164 T-5: only the unfinished input that was submitted shows the composing hint", () => {
  assert.equal(isComposingSubmitBlocked("다ㄴ", "다ㄴ"), true);
  assert.equal(isComposingSubmitBlocked("  다ㄴ ", "다ㄴ"), true);
  assert.equal(isComposingSubmitBlocked("다나", "다ㄴ"), false);
  assert.equal(isComposingSubmitBlocked("다ㄴ", null), false);
  assert.equal(isComposingSubmitBlocked("ㄴ", "ㄴ"), false);
  assert.equal(isComposingSubmitBlocked("다나", "다나"), false);
});

test("132 input phase: a completed initial query waits for its debounced request", () => {
  for (const raw of ["가나", "  新作  ", "new query"]) assert.equal(keywordSearchInputPhase(raw, ""), "debouncing", raw);
});

test("132 input phase: an existing request retains its previous results through composition or replacement", () => {
  assert.equal(keywordSearchInputPhase("새ㄱ", "이전 작품"), null);
  assert.equal(keywordSearchInputPhase("새 작품", "이전 작품"), null);
  assert.equal(keywordSearchInputPhase("이전 작품", "이전 작품"), null);
});

test("132 input phase: empty or short raw input leaves the existing short-input UI in charge", () => {
  for (const raw of ["", " ", "\t\n", "가", " a ", "ㄱ"]) {
    assert.equal(keywordSearchInputPhase(raw, ""), null, JSON.stringify(raw));
    assert.equal(keywordSearchInputPhase(raw, "이전 작품"), null, JSON.stringify(raw));
  }
});

test("132 input phase and Retry agree as the initial completed value becomes the active request", () => {
  assert.equal(keywordSearchInputPhase("가ㄴ", ""), "composing");
  assert.equal(keywordSearchRetryPlan("가ㄴ", ""), "none");
  assert.equal(keywordSearchInputPhase("가나", ""), "debouncing");
  assert.equal(keywordSearchRetryPlan("가나", ""), "new-query");
  assert.equal(keywordSearchInputPhase("가나", "가나"), null);
  assert.equal(keywordSearchRetryPlan("가나", "가나"), "failed-only");
});

test("156 T-1: keyword paging requires all eight auto-fetch conditions", () => {
  const ready = {
    similarityMode: false, focused: true, online: true, hasSearchInput: true, hasSearchQuery: true,
    hasNextPage: true, isFetchingNextPage: false, isFetchNextPageError: false
  };
  assert.equal(shouldAutoFetchNextSearchPage(ready), true, "ready");
  for (const [key, value] of Object.entries(ready)) {
    assert.equal(shouldAutoFetchNextSearchPage({ ...ready, [key]: !value }), false, key);
  }
});
