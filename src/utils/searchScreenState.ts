import { hasComposingHangulJamo, nextSearchRequestQuery } from "./searchRequestQuery";

export type KeywordSearchRetryPlan = "none" | "new-query" | "failed-only";

/** 직전 다음 페이지 요청이 실패했으면 자동으로 다시 요청하지 않는다. 실패 뒤 요청은 화면의 재시도 버튼만 한다(docs/156 D-2). */
export function shouldAutoFetchNextSearchPage(input: {
  similarityMode: boolean;
  focused: boolean;
  online: boolean;
  hasSearchInput: boolean;
  hasSearchQuery: boolean;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  isFetchNextPageError: boolean;
}): boolean {
  return !input.similarityMode && input.focused && input.online && input.hasSearchInput && input.hasSearchQuery
    && input.hasNextPage && !input.isFetchingNextPage && !input.isFetchNextPageError;
}

/** Retry the failed request unless the completed input now names a different request. */
export function keywordSearchRetryPlan(rawQuery: string, requestQuery: string): KeywordSearchRetryPlan {
  const next = nextSearchRequestQuery(requestQuery, rawQuery);
  if (next.length < 2) return "none";
  return next === requestQuery ? "failed-only" : "new-query";
}

export type KeywordSearchInputPhase = "composing" | "debouncing" | null;

/** Initial input has no settled result yet; an existing valid request keeps its previous UI. */
export function keywordSearchInputPhase(rawQuery: string, requestQuery: string): KeywordSearchInputPhase {
  const raw = rawQuery.trim();
  if (raw.length < 2 || requestQuery.trim().length >= 2) return null;
  return hasComposingHangulJamo(raw) ? "composing" : "debouncing";
}

/** Explain a refused submit while its unfinished input is still displayed (docs/164 D-4). */
export function isComposingSubmitBlocked(rawQuery: string, blockedQuery: string | null): boolean {
  const raw = rawQuery.trim();
  return blockedQuery !== null && blockedQuery.trim() === raw && raw.length >= 2 && hasComposingHangulJamo(raw);
}
