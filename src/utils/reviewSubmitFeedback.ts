import { isReviewContentDirty } from "./reviewDraft";
import type { ReviewDraft, WatchDateParts } from "./reviewDraft";

export type ReviewSubmitFeedback = {
  kind: "date";
  scope: "first" | "last" | "range";
  message: string;
  firstWatchedDate: WatchDateParts;
  lastWatchedDate: WatchDateParts;
} | {
  kind: "persistent";
  message: string;
  savedReview?: ReviewDraft;
};

function sameRawDate(left: WatchDateParts, right: WatchDateParts): boolean {
  return left.year === right.year && left.month === right.month && left.day === right.day;
}

export function reviewSubmitFeedbackMessage(error: ReviewSubmitFeedback | null, current: ReviewDraft): string | null {
  if (!error) return null;

  if (error.kind === "date") {
    const sameFirst = sameRawDate(current.firstWatchedDate, error.firstWatchedDate);
    const sameLast = sameRawDate(current.lastWatchedDate, error.lastWatchedDate);
    const unchanged = error.scope === "first" ? sameFirst : error.scope === "last" ? sameLast : sameFirst && sameLast;
    return unchanged ? error.message : null;
  }

  if (!error.savedReview) return error.message;
  const prefix = isReviewContentDirty(current, error.savedReview)
    ? "앞서 저장한 감상은 남아 있어요. 새로 고친 감상은 아직 저장하지 않았어요. "
    : "별점과 후기는 저장된 상태예요. ";
  return prefix + error.message;
}
