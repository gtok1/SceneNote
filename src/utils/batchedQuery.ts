interface QueryPage<T> {
  data: T[] | null;
  error: { message: string } | null;
}

const BATCH_CONCURRENCY = 4;

/** Keep PostgREST URLs bounded; batches run 4 at a time; result order and all-or-nothing are unchanged (docs/159 D-3). */
export async function readBatchedRows<T>(
  ids: readonly string[],
  readPage: (ids: string[], from: number, to: number) => PromiseLike<QueryPage<T>>,
  batchSize = 100,
  pageSize = 1000
): Promise<QueryPage<T>> {
  if (!Number.isInteger(batchSize) || batchSize < 1 || !Number.isInteger(pageSize) || pageSize < 1) {
    throw new Error("Invalid query batch or page size");
  }
  const uniqueIds = [...new Set(ids)];
  const batchCount = Math.ceil(uniqueIds.length / batchSize);
  const results: T[][] = [];
  const errors: { message: string }[] = [];
  let thrown: { cause: unknown } | undefined;
  let nextIndex = 0;
  let stopped = false;

  async function readBatches() {
    try {
      while (!stopped && nextIndex < batchCount) {
        const index = nextIndex++;
        const offset = index * batchSize;
        const batch = uniqueIds.slice(offset, offset + batchSize);
        const result: T[] = [];
        results[index] = result;
        for (let from = 0; !stopped; from += pageSize) {
          const page = await readPage(batch, from, from + pageSize - 1);
          if (page.error) {
            errors[index] = page.error;
            stopped = true;
            return;
          }
          const rows = page.data ?? [];
          result.push(...rows);
          if (rows.length < pageSize) break;
        }
      }
    } catch (cause) {
      stopped = true;
      thrown ??= { cause };
    }
  }
  await Promise.all(Array.from({ length: Math.min(batchCount, BATCH_CONCURRENCY) }, readBatches));
  if (thrown) throw thrown.cause;
  const error = errors.find(Boolean);
  return error ? { data: null, error } : { data: results.flat(), error: null };
}

/** Read one query to completion; never return a truncated success at the safety limit (docs/72 D-1). */
export async function readAllRows<T>(
  readPage: (from: number, to: number) => PromiseLike<QueryPage<T>>,
  options: { pageSize?: number; maxPages?: number; rowKey?: (row: T) => string | null | undefined } = {}
): Promise<QueryPage<T>> {
  const { pageSize = 1000, maxPages = 50, rowKey } = options;
  if (!Number.isInteger(pageSize) || pageSize < 1 || !Number.isInteger(maxPages) || maxPages < 1) {
    throw new Error("Invalid query page size");
  }

  const data: T[] = [];
  const seen = new Set<string>();
  for (let pageIndex = 0; pageIndex < maxPages; pageIndex += 1) {
    const from = pageIndex * pageSize;
    const page = await readPage(from, from + pageSize - 1);
    if (page.error) return { data: null, error: page.error };
    const rows = page.data ?? [];
    for (const row of rows) {
      const key = rowKey?.(row);
      if (key) {
        if (seen.has(key)) continue;
        seen.add(key);
      }
      data.push(row);
    }
    if (rows.length < pageSize) return { data, error: null };
  }
  return { data: null, error: { message: "ROW_LIMIT_EXCEEDED" } };
}
