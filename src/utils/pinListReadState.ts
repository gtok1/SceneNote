/** Only an uncached, online retry will replace its focused error button. */
export function shouldPreservePinListRetryFocus(query: { data: unknown; isError: boolean; isPaused: boolean }): boolean {
  return query.data === undefined && query.isError && !query.isPaused;
}
