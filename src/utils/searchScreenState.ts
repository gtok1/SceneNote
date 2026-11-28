import { hasComposingHangulJamo, nextSearchRequestQuery } from "./searchRequestQuery";

export type KeywordSearchRetryPlan = "none" | "new-query" | "failed-only";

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
