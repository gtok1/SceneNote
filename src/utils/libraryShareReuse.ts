import type { LibraryShareFilters } from "@/types/libraryShare";

export const LIBRARY_SHARE_FILTER_KEYS = ["statusFilter", "contentTypeFilter", "genreFilter", "ratingFilter", "searchQuery", "year", "sortOrder"] as const;

export type LibraryShareReuseCandidate = {
  id: string;
  title: string;
  item_count: number;
  created_at: string;
  filters: unknown;
  library_item_ids: string[] | null;
  expires_at: string | null;
};

/** Sharing the same ordered items with the same filters shows the same page, so reuse the owner's link (docs/160 D-10). */
export function pickReusableLibraryShare(
  candidates: readonly LibraryShareReuseCandidate[],
  input: { title: string; filters: LibraryShareFilters; libraryItemIds: readonly string[] },
  now: Date
): LibraryShareReuseCandidate | null {
  let newest: LibraryShareReuseCandidate | null = null;
  for (const candidate of candidates) {
    const { filters, library_item_ids: ids, expires_at: expiresAt } = candidate;
    if (candidate.title !== input.title || candidate.item_count !== input.libraryItemIds.length) continue;
    if (!Array.isArray(ids) || ids.length !== input.libraryItemIds.length ||
      !input.libraryItemIds.every((id, index) => ids[index] === id)) continue;
    if (!filters || typeof filters !== "object" || Array.isArray(filters)) continue;
    const stored = filters as Record<string, unknown>;
    if (!LIBRARY_SHARE_FILTER_KEYS.every(key => String(stored[key] ?? "") === String(input.filters[key] ?? ""))) continue;
    if (expiresAt !== null && !(Date.parse(expiresAt) > now.getTime())) continue;
    if (!newest || Date.parse(candidate.created_at) > Date.parse(newest.created_at)) newest = candidate;
  }
  return newest;
}

export const LIBRARY_SHARE_PREPARING_COPY = "공유 링크를 준비하고 있어요.";

export type LibraryShareResultStage = "ready" | "shared" | "copied" | "failed";

const createdMessages: Record<LibraryShareResultStage, string> = {
  ready: "공유 링크를 생성했어요.",
  shared: "공유 앱으로 보낼 준비를 마쳤어요.",
  copied: "공유 링크를 생성하고 클립보드에 복사했어요.",
  failed: "공유 링크를 만들었지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요."
};

const reusedMessages: Record<LibraryShareResultStage, string> = {
  ready: "같은 목록으로 만든 기존 링크를 찾았어요.",
  shared: "같은 목록으로 만든 기존 링크를 공유 앱으로 보낼 준비를 마쳤어요.",
  copied: "같은 목록으로 만든 기존 링크를 클립보드에 복사했어요.",
  failed: "같은 목록으로 만든 기존 링크를 찾았지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요."
};

export function libraryShareResultMessage(stage: LibraryShareResultStage, reused: boolean): string {
  return (reused ? reusedMessages : createdMessages)[stage];
}
