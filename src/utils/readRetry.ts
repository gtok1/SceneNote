export function getReadRetryCopy({ subject, isFetching, compact = false, restart = false }: {
  subject: string;
  isFetching: boolean;
  compact?: boolean;
  restart?: boolean;
}): { accessibilityLabel: string; text: string } {
  const action = restart ? "처음부터 다시 찾기" : "다시 불러오기";
  const accessibilityLabel = `${subject} ${action}`;
  const pendingLabel = restart ? "다시 찾는 중…" : "불러오는 중…";
  return {
    accessibilityLabel,
    text: compact
      ? (isFetching ? pendingLabel : action)
      : (isFetching ? `${subject} ${pendingLabel}` : accessibilityLabel)
  };
}

export const READ_OFFLINE_MESSAGE = "인터넷 연결을 확인한 뒤 다시 시도해 주세요.";

/** A first read paused offline has no answer yet (docs/164 D-3). */
export function isUncachedReadPaused(query: { isPaused: boolean; data: unknown }): boolean {
  return query.isPaused && query.data === undefined;
}

/** A read needs a visible recovery control only after an error or an uncached offline pause (docs/160 D-9). */
export function needsReadRecovery(query: { isError: boolean; isPaused: boolean; data: unknown }): boolean {
  return query.isError || isUncachedReadPaused(query);
}

export function readRecoveryVisible(input: { needsRecovery: boolean; stickyScope: string | null; scopeKey: string | null }): boolean {
  return input.needsRecovery || (input.scopeKey !== null && input.stickyScope === input.scopeKey);
}
