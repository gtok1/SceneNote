export function getReadRetryCopy({ subject, isFetching, compact = false }: {
  subject: string;
  isFetching: boolean;
  compact?: boolean;
}): { accessibilityLabel: string; text: string } {
  const accessibilityLabel = `${subject} 다시 불러오기`;
  const pendingLabel = "불러오는 중…";
  return {
    accessibilityLabel,
    text: compact
      ? (isFetching ? pendingLabel : "다시 불러오기")
      : (isFetching ? `${subject} ${pendingLabel}` : accessibilityLabel)
  };
}
