interface LibraryStatsCountRead {
  count: number | null;
  error: unknown;
}

interface LibraryStatsReads {
  total: LibraryStatsCountRead;
  completed: LibraryStatsCountRead;
  pins: LibraryStatsCountRead;
  tags: LibraryStatsCountRead;
}

function readCount({ count, error }: LibraryStatsCountRead): number {
  if (error != null || typeof count !== "number" || !Number.isSafeInteger(count) || count < 0) {
    throw new Error("감상 기록 요약을 불러오지 못했어요. 다시 시도해 주세요.");
  }
  return count;
}

export function readLibraryStatsCounts(reads: LibraryStatsReads): {
  total: number;
  completed: number;
  pins: number;
  tags: number;
} {
  return {
    total: readCount(reads.total),
    completed: readCount(reads.completed),
    pins: readCount(reads.pins),
    tags: readCount(reads.tags)
  };
}
