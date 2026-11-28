import {
  appendVerifiedTitleAliases, getVerifiedTitleAliasTargets, isVerifiedTitleResult,
  type VerifiedTitleAlias
} from "./verifiedTitleAliases.ts";
import type { ExternalSource, SearchResult } from "./adapters/types.ts";

interface AliasLookupIO {
  read(reference: VerifiedTitleAlias): Promise<unknown>;
  write(reference: VerifiedTitleAlias, result: SearchResult): Promise<void>;
  lookup(reference: VerifiedTitleAlias, signal: AbortSignal): Promise<SearchResult | null>;
  deadlineMs: number;
  signal?: AbortSignal;
  now?: () => number;
}

/** Supplement missing exact identities even when the primary search returned unrelated cards.
 * Only positive, revalidated public provider metadata is cached; never an empty/error result.
 */
export async function resolveVerifiedTitleAliases(input: {
  query: string; page: number; sources: readonly ExternalSource[]; primaryResults: readonly SearchResult[];
}, io: AliasLookupIO): Promise<{
  results: SearchResult[]; successfulSources: ExternalSource[]; failedSources: ExternalSource[];
  lookupCount: number; cacheHits: number;
}> {
  const references = getVerifiedTitleAliasTargets(input.query, input.sources, input.page);
  const primary = appendVerifiedTitleAliases(input.primaryResults, references);
  const successful = new Set<ExternalSource>(), failed = new Set<ExternalSource>();
  let lookupCount = 0, cacheHits = 0;
  const additions = await Promise.all(references.map(async reference => {
    if (primary.some(result => isVerifiedTitleResult(result, reference))) return null;
    let cached: unknown;
    try { cached = await io.read(reference); } catch { cached = null; }
    if (isVerifiedTitleResult(cached, reference)) {
      cacheHits++; successful.add(reference.source); return cached;
    }
    const remaining = Math.min(5000, io.deadlineMs - (io.now ?? Date.now)() - 250);
    if (io.signal?.aborted || remaining < 250) { failed.add(reference.source); return null; }
    const controller = new AbortController();
    const abort = () => controller.abort();
    io.signal?.addEventListener("abort", abort, { once: true });
    let rejectAborted!: () => void;
    const aborted = new Promise<never>((_, reject) => {
      rejectAborted = () => reject(new Error("Alias lookup aborted"));
      controller.signal.addEventListener("abort", rejectAborted, { once: true });
    });
    const timer = setTimeout(abort, remaining);
    try {
      lookupCount++;
      const result = await Promise.race([io.lookup(reference, controller.signal), aborted]);
      if (!isVerifiedTitleResult(result, reference)) { failed.add(reference.source); return null; }
      successful.add(reference.source);
      try { await io.write(reference, result); } catch { /* Public cache is best effort, not the result. */ }
      return result;
    } catch {
      failed.add(reference.source); return null;
    } finally {
      clearTimeout(timer);
      io.signal?.removeEventListener("abort", abort);
      controller.signal.removeEventListener("abort", rejectAborted);
    }
  }));
  return {
    results: [...primary, ...appendVerifiedTitleAliases(additions.filter((row): row is SearchResult => row !== null), references)],
    successfulSources: [...successful], failedSources: [...failed], lookupCount, cacheHits
  };
}
