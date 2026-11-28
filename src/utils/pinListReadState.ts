export const PIN_LIST_OFFLINE_MESSAGE = "인터넷 연결을 확인한 뒤 다시 시도해 주세요.";

/** An unanswered list is different from a successfully loaded empty list. */
export function isInitialPinListReadPaused(query: { data: unknown; isPaused: boolean }): boolean {
  return query.isPaused && query.data === undefined;
}

/** Only an uncached, online retry will replace its focused error button. */
export function shouldPreservePinListRetryFocus(query: { data: unknown; isError: boolean; isPaused: boolean }): boolean {
  return query.data === undefined && query.isError && !query.isPaused;
}
