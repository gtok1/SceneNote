import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { canEditCachedRecommendationFeed, createRecommendationRequestScope } from "@/utils/searchRecommendationPolicy";
import { queryKeys } from "@/lib/query";
import {
  getPersonalizedRecommendations,
  recordPersonalizedRecommendationFeedback,
  type PersonalizedRecommendation,
  type PersonalizedRecommendationsRequest,
  type PersonalizedRecommendationsResponse
} from "@/services/personalizedRecommendations";
import { useAuthStore } from "@/stores/authStore";
import type { MediaTypeFilter } from "@/types/content";
import type { LibraryListItem } from "@/types/library";
import { isExcludedRecommendation, type RecommendationExclusions } from "@/utils/excludedThemes";
import {
  advanceRecommendationNoProgressStreak,
  appendRecommendationFeed,
  createRecommendationFeedState,
  countRecommendationDisplaySlots,
  decideEmptyRecommendationContinuation,
  getRecommendationRetryAction,
  MAX_AUTOMATIC_EMPTY_RECOMMENDATION_CONTINUATIONS,
  MAX_AUTOMATIC_EMPTY_RECOMMENDATION_DURATION_MS,
  PERSONALIZED_RECOMMENDATION_BATCH_SIZE,
  nextRecommendationBatchTarget,
  recommendationReplacementCursor,
  recommendationContinuationLimit,
  refillRecommendationFeedItem,
  removeRecommendationFeedItem,
  restoreRecommendationFeedItem,
  type RemovedFeedItem
} from "@/utils/recommendationFeed";
import {
  collectRecommendationSessionSeenIds,
  limitRecommendationRequestExclusions,
  rememberRecommendationSessionSeenIds
} from "@/utils/recommendationSession";
import {
  createRecommendationIdentityAliases,
  type RecommendationFeedback
} from "../../supabase/functions/_shared/recommendationEngine";
import { isUserActionableTheme } from "../../supabase/functions/_shared/recommendationThemes";
import { filterVisibleRecommendationCandidates, findVisibleRecommendationReplacement, summarizeRecommendationVisibility } from "@/utils/recommendationVisibility";
import { discoveryFilterKey, matchesDiscoveryFilters, normalizeDiscoveryFilters, type DiscoveryFilterInput } from "../../supabase/functions/_shared/discoveryFilters";
import { recommendationExclusionSignature } from "@/utils/recommendationPreferences";
import { isLatestRecommendationPolicyError } from "@/utils/latestRecommendationPolicy";

import { createTrailingScheduler, RECOMMENDATION_REFILL_DEBOUNCE_MS, shouldDeferRecommendationRefill } from "@/utils/recommendationAddFlow";

import {
  canStartAutomaticRecommendationInvocation,
  recordRecommendationInvocation,
  summarizeRecommendationInvocations,
  type RecommendationInvocationLog,
  type RecommendationInvocationReason
} from "@/utils/recommendationInvocationStats";

type RecommendationQueryKey = ReturnType<typeof queryKeys.recommendations.personalized>;

interface RecommendationMutationVariables {
  cacheKey: RecommendationQueryKey;
  mediaType: MediaTypeFilter;
  request: PersonalizedRecommendationsRequest;
  reason: RecommendationInvocationReason;
}

export type RecommendationRefillResult = "refilled" | "pending" | "exhausted" | "failed";

const INITIAL_LOADING_DEADLINE_MS = 15_000;
const MUTATION_LOADING_DEADLINE_MS = 15_000;
const EMPTY_LIBRARY_ITEMS: readonly LibraryListItem[] = [];
export function usePersonalizedRecommendations(
  mediaType: MediaTypeFilter,
  verifiedLibraryItems: readonly LibraryListItem[] | undefined,
  options: DiscoveryFilterInput & { canRequest: boolean; canInteract: boolean; exclusions?: RecommendationExclusions; additionsInFlight?: boolean; retainedIds?: readonly string[] }
) {
  const user = useAuthStore((state) => state.user);
  const queryClient = useQueryClient();
  const libraryItems = verifiedLibraryItems ?? EMPTY_LIBRARY_ITEMS;
  const exclusions = options.exclusions;
  const exclusionIdentity = recommendationExclusionSignature(exclusions);
  const discoveryFilters = useMemo(() => normalizeDiscoveryFilters({ year: options.year, genre: options.genre, country: options.country, genres: options.genres, countries: options.countries, mediaTypes: options.mediaTypes }), [options.year, options.genre, options.country, options.genres, options.countries, options.mediaTypes]);
  const discoveryIdentity = discoveryFilterKey(discoveryFilters);
  const cacheKey = useMemo(
    () => queryKeys.recommendations.personalized(user?.id ?? "anonymous", mediaType, exclusionIdentity, discoveryIdentity),
    [exclusionIdentity, discoveryIdentity, mediaType, user?.id]
  );
  const cacheIdentity = JSON.stringify(cacheKey);
  const currentCacheIdentity = useRef(cacheIdentity);
  currentCacheIdentity.current = cacheIdentity;
  const requestEnabled = Boolean(user && options.canRequest);
  const interactionEnabled = Boolean(user && options.canInteract);
  // Each user/filter/activation receives a distinct request lifetime.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const scope = useMemo(() => createRecommendationRequestScope(), [cacheIdentity, requestEnabled]);
  const currentScope = useRef(scope);
  currentScope.current = scope;
  const currentInteractionEnabled = useRef(interactionEnabled);
  currentInteractionEnabled.current = interactionEnabled;
  const isCurrent = () => currentInteractionEnabled.current && scope.isActive() && currentScope.current === scope;
  const canEditCachedFeed = () => canEditCachedRecommendationFeed({
    userId: user?.id,
    currentUserId: useAuthStore.getState().user?.id,
    cacheIdentity,
    currentCacheIdentity: currentCacheIdentity.current,
    scopeActive: currentScope.current.isActive()
  });
  useEffect(() => () => {
    scope.close();
    if (requestEnabled) void queryClient.cancelQueries({ queryKey: cacheKey, exact: true });
  }, [scope, requestEnabled, queryClient, cacheKey]);
  const [timedOutCacheIdentity, setTimedOutCacheIdentity] = useState<string | null>(null);
  const initialLoadingTimedOut = timedOutCacheIdentity === cacheIdentity;
  const [emptyContinuationStopped, setEmptyContinuationStopped] = useState(false);
  const [refreshErrors, setRefreshErrors] = useState<Partial<Record<MediaTypeFilter, string | null>>>({});
  const [refillErrors, setRefillErrors] = useState<Partial<Record<MediaTypeFilter, string | null>>>({});
  const [loadMoreErrors, setLoadMoreErrors] = useState<Partial<Record<MediaTypeFilter, string | null>>>({});
  const lastFailedRefills = useRef(
    new Map<MediaTypeFilter, RemovedFeedItem<PersonalizedRecommendation>>()
  );
  const refillScheduler = useRef<ReturnType<typeof createTrailingScheduler> | null>(null);
  if (!refillScheduler.current) {
    refillScheduler.current = createTrailingScheduler(RECOMMENDATION_REFILL_DEBOUNCE_MS, {
      set: (run, ms) => setTimeout(run, ms),
      clear: handle => clearTimeout(handle as ReturnType<typeof setTimeout>)
    });
  }
  const [scheduledRefillPending, setScheduledRefillPending] = useState(false);
  const scheduledRefillRunner = useRef<() => Promise<void>>(async () => {});
  useEffect(() => {
    setScheduledRefillPending(false);
    return () => refillScheduler.current?.cancel();
  }, [scope]);
  const scheduleRefill = () => {
    if (!isCurrent()) return;
    setScheduledRefillPending(true);
    refillScheduler.current?.schedule(() => {
      if (!isCurrent()) return;
      setScheduledRefillPending(false);
      void scheduledRefillRunner.current();
    });
  };
  const refreshInFlight = useRef(false);
  const refillInFlight = useRef(false);
  const loadMoreInFlight = useRef(false);
  const [requestSettlementRevision, setRequestSettlementRevision] = useState(0);
  const emptyContinuationAttempts = useRef(0);
  const emptyContinuationStartedAt = useRef<number | null>(null);
  const emptyContinuationNoProgressStreak = useRef(0);
  const uncountedInitialPageScope = useRef<typeof scope | null>(null);
  const invocationLog = useRef<RecommendationInvocationLog>({ scope: cacheIdentity, entries: [] });
  const initialRequestReason = useRef<{ scope: string; reason: "resume" | "refresh" } | null>(null);
  const recordInvocation = (reason: RecommendationInvocationReason, identity = cacheIdentity) => {
    invocationLog.current = recordRecommendationInvocation(invocationLog.current, identity, reason, Date.now());
    if (__DEV__) console.info("recommendation invocations", JSON.stringify(summarizeRecommendationInvocations(invocationLog.current)));
  };
  const automaticInvocationAllowed = useCallback(() =>
    canStartAutomaticRecommendationInvocation(invocationLog.current, cacheIdentity, Date.now()), [cacheIdentity]);
  const fetchMutation = ({ request, reason, cacheKey: requestCacheKey }: RecommendationMutationVariables) => {
    recordInvocation(reason, JSON.stringify(requestCacheKey));
    return getPersonalizedRecommendations(request);
  };

  const recommendationQuery = useQuery({
    queryKey: cacheKey,
    queryFn: ({ signal }) => {
      const reason = initialRequestReason.current?.scope === cacheIdentity ? initialRequestReason.current.reason : "initial";
      initialRequestReason.current = null;
      recordInvocation(reason);
      emptyContinuationAttempts.current = 1;
      emptyContinuationStartedAt.current = Date.now();
      emptyContinuationNoProgressStreak.current = 0;
      uncountedInitialPageScope.current = null;
      return getPersonalizedRecommendations(
        createRequest({
          ...discoveryFilters,
          userId: user?.id ?? "anonymous",
          cursor: null,
          excludeIds: [],
          limit: PERSONALIZED_RECOMMENDATION_BATCH_SIZE,
          mediaType,
          signal
        })
      ).then((next) => {
        if (!signal.aborted && scope.isActive() && currentScope.current === scope) {
          uncountedInitialPageScope.current = scope;
        }
        return next;
      });
    },
    enabled: current => requestEnabled && !isLatestRecommendationPolicyError(current.state.error),
    retry: 0,
    staleTime: 10 * 60_000,
    // Cached pages include the scan cursor. Lifecycle refetches must not start
    // over at page one and repeat provider work; refresh is an explicit action.
    refetchOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false
  });
  // The server can start its own library read immediately. Keep its candidates
  // private to the query cache until we can verify them against the local library.
  const verifiedData = verifiedLibraryItems === undefined ? undefined : recommendationQuery.data;

  const refreshMutation = useMutation({
    mutationFn: fetchMutation
  });
  const refillMutation = useMutation({
    mutationFn: fetchMutation
  });
  const loadMoreMutation = useMutation({
    mutationFn: fetchMutation
  });

  useEffect(() => {
    setTimedOutCacheIdentity(null);
    setEmptyContinuationStopped(false);
    const firstInvocation = invocationLog.current.scope === cacheIdentity
      ? invocationLog.current.entries.at(-1) : undefined;
    const initialStarted = firstInvocation && ["initial", "resume", "refresh"].includes(firstInvocation.reason);
    emptyContinuationAttempts.current = initialStarted ? 1 : 0;
    emptyContinuationStartedAt.current = initialStarted ? firstInvocation.atMs : null;
    emptyContinuationNoProgressStreak.current = 0;
    setRefreshErrors({}); setRefillErrors({}); setLoadMoreErrors({});
    lastFailedRefills.current.clear();
  }, [cacheIdentity]);

  useEffect(() => {
    if (!requestEnabled || !recommendationQuery.isLoading || recommendationQuery.data || initialLoadingTimedOut) return;
    const timeoutId = setTimeout(() => {
      setTimedOutCacheIdentity(cacheIdentity);
      void queryClient.cancelQueries({ queryKey: cacheKey, exact: true });
    }, INITIAL_LOADING_DEADLINE_MS);
    return () => clearTimeout(timeoutId);
  }, [requestEnabled, cacheIdentity, cacheKey, initialLoadingTimedOut, queryClient, recommendationQuery.data, recommendationQuery.isLoading]);

  useEffect(() => {
    if (!interactionEnabled || !user || !verifiedData?.items.length) return;
    const items = verifiedData.items.filter((item) =>
      (!exclusions || !isExcludedRecommendation(item, exclusions)) && matchesDiscoveryFilters(item, discoveryFilters)
    );
    rememberRecommendationSessionSeenIds(
      user.id,
      collectRecommendationSessionSeenIds(items)
    );
  }, [interactionEnabled, verifiedData?.items, user, exclusions, discoveryFilters]);

  const countDisplayedRecommendations = (items: readonly PersonalizedRecommendation[]) =>
    countRecommendationDisplaySlots(
      filterVisibleRecommendationCandidates(items, libraryItems, exclusions ?? null, discoveryFilters)
        .map(item => item.canonical_id),
      options.retainedIds ?? []
    );

  const refresh = async (restartFromBeginning = false): Promise<boolean> => {
    if (
      !isCurrent() || !user ||
      refreshMutation.isPending ||
      refillMutation.isPending ||
      loadMoreMutation.isPending ||
      refreshInFlight.current ||
      refillInFlight.current ||
      loadMoreInFlight.current
    ) {
      return false;
    }

    setRecommendationBatchTarget(PERSONALIZED_RECOMMENDATION_BATCH_SIZE);
    refillScheduler.current?.cancel();
    setScheduledRefillPending(false);
    refreshInFlight.current = true;
    emptyContinuationAttempts.current = 0;
    emptyContinuationStartedAt.current = null;
    emptyContinuationNoProgressStreak.current = 0;
    setEmptyContinuationStopped(false);

    try {
      await queryClient.cancelQueries({ queryKey: cacheKey, exact: true });
      if (!isCurrent()) return false;
      const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
      if (!current) {
        setTimedOutCacheIdentity(null);
        initialRequestReason.current = { scope: cacheIdentity, reason: "refresh" };
        const result = await recommendationQuery.refetch();
        return Boolean(result.data);
      }

      rememberRecommendationSessionSeenIds(
        user.id,
        collectRecommendationSessionSeenIds(current.items)
      );

      const controller = scope.controller();
      const request = createRequest({
        ...discoveryFilters,
        userId: user.id,
        cursor: recommendationReplacementCursor(current.next_cursor, restartFromBeginning),
        excludeIds: collectRecommendationSessionSeenIds(current.items),
        limit: PERSONALIZED_RECOMMENDATION_BATCH_SIZE,
        mediaType,
        signal: controller.signal
      });
      const variables = { cacheKey, mediaType, request, reason: "refresh" as const };
      setRefreshError(mediaType, null);

      try {
        emptyContinuationAttempts.current = 1;
        emptyContinuationStartedAt.current = Date.now();
        const next = await runWithDeadline(
          refreshMutation.mutateAsync(variables),
          MUTATION_LOADING_DEADLINE_MS,
          () => {
            controller.abort();
            refreshMutation.reset();
          }
        );
        scope.release(controller);
        if (!isCurrent()) return false;
        emptyContinuationNoProgressStreak.current = advanceRecommendationNoProgressStreak(
          0, 0, countDisplayedRecommendations(next.items)
        );
        queryClient.setQueryData(cacheKey, next);
        rememberRecommendationSessionSeenIds(
          user.id,
          collectRecommendationSessionSeenIds(next.items)
        );
        lastFailedRefills.current.delete(mediaType);
        setRefillError(mediaType, null);
        setLoadMoreError(mediaType, null);
        return true;
      } catch (error) {
        if (!isCurrent()) return false;
        scope.release(controller);
        setRefreshError(mediaType, toErrorMessage(error, "새 추천을 불러오지 못했어요"));
        return false;
      }
    } finally {
      refreshInFlight.current = false;
      setRequestSettlementRevision((revision) => revision + 1);
    }
  };

  const removeOptimistically = (
    recommendationId: string
  ): RemovedFeedItem<PersonalizedRecommendation> | null => {
    if (!canEditCachedFeed()) return null;
    const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
    if (!current) return null;

    const removal = removeRecommendationFeedItem(
      createRecommendationFeedState({
        items: current.items,
        cursor: current.next_cursor,
        isExhausted: current.is_exhausted,
        broadened: current.broadened
      }),
      (item) => item.canonical_id,
      recommendationId
    );

    if (!removal.removed) return null;
    queryClient.setQueryData<PersonalizedRecommendationsResponse>(cacheKey, {
      ...current,
      items: removal.state.items
    });
    setRefillError(mediaType, null);
    return removal.removed;
  };

  const restore = (removed: RemovedFeedItem<PersonalizedRecommendation>) => {
    if (!canEditCachedFeed()) return;
    const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
    if (!current) return;

    const restored = restoreRecommendationFeedItem(
      createRecommendationFeedState({
        items: current.items,
        cursor: current.next_cursor,
        isExhausted: current.is_exhausted,
        broadened: current.broadened
      }),
      removed
    );
    queryClient.setQueryData<PersonalizedRecommendationsResponse>(cacheKey, {
      ...current,
      items: restored.items
    });
    lastFailedRefills.current.delete(mediaType);
    setRefillError(mediaType, null);
  };

  const refill = async (
    removed: RemovedFeedItem<PersonalizedRecommendation>
  ): Promise<RecommendationRefillResult> => {
    if (
      !isCurrent() || !user ||
      refillMutation.isPending ||
      refreshMutation.isPending ||
      loadMoreMutation.isPending ||
      refillInFlight.current ||
      refreshInFlight.current ||
      loadMoreInFlight.current
    ) {
      return "failed";
    }

    refillInFlight.current = true;

    try {
      await queryClient.cancelQueries({ queryKey: cacheKey, exact: true });
      if (!isCurrent()) return "failed";
      const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
      if (!current) return "failed";
      if (getRecommendationRetryAction(current) === "complete") return "exhausted";

      const removedIds = collectRecommendationSessionSeenIds([removed.item]);
      rememberRecommendationSessionSeenIds(user.id, [
        ...collectRecommendationSessionSeenIds(current.items),
        ...removedIds
      ]);

      const controller = scope.controller();
      const request = createRequest({
        ...discoveryFilters,
        userId: user.id,
        cursor: current.next_cursor,
        excludeIds: [
          ...collectRecommendationSessionSeenIds(current.items),
          ...removedIds
        ],
        limit: 1,
        mediaType,
        signal: controller.signal
      });
      const variables = { cacheKey, mediaType, request, reason: "refill" as const };
      setRefillError(mediaType, null);

      try {
        const next = await runWithDeadline(
          refillMutation.mutateAsync(variables),
          MUTATION_LOADING_DEADLINE_MS,
          () => {
            controller.abort();
            refillMutation.reset();
          }
        );
        scope.release(controller);
        if (!isCurrent()) return "failed";
        const replacement = findVisibleRecommendationReplacement(
          next.items, [...current.items, removed.item], libraryItems, exclusions ?? null, discoveryFilters
        );

        if (!replacement) {
          const appended = appendRecommendationFeed(
            createRecommendationFeedState({ items: current.items }),
            { items: next.items },
            (item) => item.canonical_id,
            createRecommendationIdentityAliases
          );
          queryClient.setQueryData<PersonalizedRecommendationsResponse>(cacheKey, {
            ...current,
            items: appended.items,
            next_cursor: next.next_cursor,
            has_more: next.has_more,
            is_exhausted: next.is_exhausted,
            broadened: next.broadened,
            partial: current.partial || next.partial,
            filter_limited: Boolean(current.filter_limited || next.filter_limited),
            unsupported_filter: next.unsupported_filter ?? null,
            failed_sources: Array.from(new Set([...current.failed_sources, ...next.failed_sources]))
          });
          lastFailedRefills.current.delete(mediaType);
          // The normal, bounded fill effect continues from this cursor. A raw
          // item hidden by account filters is never reported as a filled slot.
          return getRecommendationRetryAction(next) === "continue" ? "pending" : "exhausted";
        }

        const refilled = refillRecommendationFeedItem(
          createRecommendationFeedState({
            items: current.items,
            cursor: next.next_cursor,
            isExhausted: next.is_exhausted,
            broadened: next.broadened
          }),
          removed,
          replacement
        );
        queryClient.setQueryData<PersonalizedRecommendationsResponse>(cacheKey, {
          ...current,
          items: refilled.items,
          next_cursor: next.next_cursor,
          has_more: next.has_more,
          is_exhausted: next.is_exhausted,
          broadened: next.broadened,
          profile_mode: next.profile_mode,
          partial: current.partial || next.partial,
          filter_limited: Boolean(current.filter_limited || next.filter_limited),
          unsupported_filter: next.unsupported_filter ?? null,
          failed_sources: Array.from(new Set([...current.failed_sources, ...next.failed_sources]))
        });
        rememberRecommendationSessionSeenIds(
          user.id,
          collectRecommendationSessionSeenIds([replacement])
        );
        lastFailedRefills.current.delete(mediaType);
        return "refilled";
      } catch (error) {
        if (!isCurrent()) return "failed";
        scope.release(controller);
        lastFailedRefills.current.set(mediaType, removed);
        setRefillError(mediaType, toErrorMessage(error, "새 추천 한 작품을 불러오지 못했어요"));
        return "failed";
      }
    } finally {
      refillInFlight.current = false;
      setRequestSettlementRevision((revision) => revision + 1);
    }
  };

  const runScheduledRefill = async (): Promise<void> => {
    if (!isCurrent() || !user) return;
    if (options.additionsInFlight || recommendationQuery.isFetching ||
      refreshMutation.isPending || loadMoreMutation.isPending || refillMutation.isPending ||
      refreshInFlight.current || loadMoreInFlight.current || refillInFlight.current) {
      scheduleRefill();
      return;
    }
    const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
    if (!current || current.unsupported_filter || getRecommendationRetryAction(current) !== "continue") return;
    if (!automaticInvocationAllowed()) {
      setEmptyContinuationStopped(true);
      return;
    }
    setRefillError(mediaType, null);
    // A successful action group starts one full batch, just like scrolling.
    // Short/empty responses continue toward that same target in the effect below.
    await loadNextBatch("action_batch");
  };
  scheduledRefillRunner.current = runScheduledRefill;

  const retryRefill = async (): Promise<RecommendationRefillResult> => {
    const removed = lastFailedRefills.current.get(mediaType);
    if (!removed) return "failed";
    return refill(removed);
  };

  const loadMore = async (
    limit = PERSONALIZED_RECOMMENDATION_BATCH_SIZE,
    reason: RecommendationInvocationReason = "continuation"
  ): Promise<boolean> => {
    if (
      !isCurrent() || !user ||
      recommendationQuery.isFetching ||
      refreshMutation.isPending ||
      refillMutation.isPending ||
      loadMoreMutation.isPending ||
      refreshInFlight.current ||
      refillInFlight.current ||
      loadMoreInFlight.current
    ) {
      return false;
    }

    const requestTarget = batchTargetRef.current.key === cacheIdentity
      ? batchTargetRef.current.target
      : PERSONALIZED_RECOMMENDATION_BATCH_SIZE;
    loadMoreInFlight.current = true;
    setEmptyContinuationStopped(false);
    setLoadMoreError(mediaType, null);
    let requestController: AbortController | null = null;
    try {
      await queryClient.cancelQueries({ queryKey: cacheKey, exact: true });
      if (!isCurrent()) return false;
      const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
      if (getRecommendationRetryAction(current) !== "continue" || !current) return false;

      if ((reason === "continuation" || reason === "action_batch") && !automaticInvocationAllowed()) {
        setEmptyContinuationStopped(true);
        return false;
      }
      const deadlineMs = getLoadMoreDeadlineMs();
      if (deadlineMs < MUTATION_LOADING_DEADLINE_MS) {
        setEmptyContinuationStopped(true);
        return false;
      }
      const controller = scope.controller();
      requestController = controller;
      const request = createRequest({
        ...discoveryFilters,
        userId: user.id,
        cursor: current.next_cursor,
        excludeIds: collectRecommendationSessionSeenIds(current.items),
        limit,
        mediaType,
        signal: controller.signal
      });
      const next = await runWithDeadline(
        loadMoreMutation.mutateAsync({ cacheKey, mediaType, request, reason }),
        deadlineMs,
        () => {
          controller.abort();
          loadMoreMutation.reset();
        }
      );
      if (!isCurrent()) return false;
      let appendedItemCount = 0;
      let previousVisibleCount = countDisplayedRecommendations(current.items);
      let nextVisibleCount = previousVisibleCount;
      queryClient.setQueryData<PersonalizedRecommendationsResponse>(cacheKey, (latest) => {
        const base = latest ?? current;
        const appended = appendRecommendationFeed(
          createRecommendationFeedState({
            items: base.items,
            cursor: base.next_cursor,
            isExhausted: base.is_exhausted,
            broadened: base.broadened
          }),
          {
            items: next.items,
            cursor: next.next_cursor,
            isExhausted: next.is_exhausted,
            broadened: next.broadened
          },
          (item) => item.canonical_id,
          createRecommendationIdentityAliases
        );
        appendedItemCount = appended.items.length - base.items.length;
        previousVisibleCount = countDisplayedRecommendations(base.items);
        nextVisibleCount = countDisplayedRecommendations(appended.items);
        return {
          ...base,
          ...next,
          items: appended.items,
          next_cursor: appended.cursor,
          broadened: appended.broadened,
          is_exhausted: appended.isExhausted,
          partial: base.partial || next.partial,
          filter_limited: Boolean(base.filter_limited || next.filter_limited),
          unsupported_filter: next.unsupported_filter ?? null,
          failed_sources: Array.from(new Set([...base.failed_sources, ...next.failed_sources])),
          warnings: Array.from(new Set([...base.warnings, ...next.warnings]))
        };
      });
      if (__DEV__) {
        const hidden = summarizeRecommendationVisibility(next.items, libraryItems, exclusions ?? null, discoveryFilters);
        console.info("recommendation batch", JSON.stringify({
          requested: limit,
          serverItems: next.items.length,
          appended: appendedItemCount,
          duplicates: next.items.length - appendedItemCount,
          hidden: {
            registered: hidden.registered,
            excluded: hidden.excluded,
            unverifiableTmdb: hidden.unverifiableTmdb
          },
          visibleBefore: previousVisibleCount,
          visibleAfter: nextVisibleCount,
          target: requestTarget
        }));
      }
      emptyContinuationNoProgressStreak.current = advanceRecommendationNoProgressStreak(
        emptyContinuationNoProgressStreak.current,
        previousVisibleCount,
        nextVisibleCount
      );
      rememberRecommendationSessionSeenIds(user.id, collectRecommendationSessionSeenIds(next.items));

      if (next.has_more && !next.is_exhausted && next.next_cursor === current.next_cursor) {
        setLoadMoreError(mediaType, "다음 추천으로 이동하지 못했습니다. 다시 시도해 주세요.");
      }

      return appendedItemCount > 0;
    } catch (error) {
      if (!isCurrent()) return false;
      setLoadMoreError(mediaType, toErrorMessage(error, "다음 추천을 불러오지 못했습니다"));
      return false;
    } finally {
      if (requestController) scope.release(requestController);
      loadMoreInFlight.current = false;
      setRequestSettlementRevision((revision) => revision + 1);
    }
  };

  const loadMoreRef = useRef(loadMore);
  loadMoreRef.current = loadMore;

  const visibleRecommendationCount = countDisplayedRecommendations(verifiedData?.items ?? []);
  const [batchTarget, setBatchTarget] = useState(() => ({
    key: cacheIdentity, target: PERSONALIZED_RECOMMENDATION_BATCH_SIZE
  }));
  const batchTargetRef = useRef(batchTarget);
  batchTargetRef.current = batchTarget;
  const setRecommendationBatchTarget = (target: number) => {
    const next = { key: cacheIdentity, target };
    batchTargetRef.current = next;
    setBatchTarget(next);
  };
  const visibleTarget = batchTarget.key === cacheIdentity
    ? batchTarget.target
    : PERSONALIZED_RECOMMENDATION_BATCH_SIZE;
  const loadNextBatch = async (reason: "scroll_batch" | "action_batch" = "scroll_batch"): Promise<boolean> => {
    if (!isCurrent() || !user || options.additionsInFlight || refillScheduler.current?.isPending() ||
      recommendationQuery.isFetching || refreshMutation.isPending || refillMutation.isPending || loadMoreMutation.isPending ||
      refreshInFlight.current || refillInFlight.current || loadMoreInFlight.current) return false;
    const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
    if (!current || current.unsupported_filter || getRecommendationRetryAction(current) !== "continue") return false;
    if (reason === "action_batch" && !automaticInvocationAllowed()) {
      setEmptyContinuationStopped(true);
      return false;
    }
    const currentTarget = batchTargetRef.current.key === cacheIdentity
      ? batchTargetRef.current.target
      : PERSONALIZED_RECOMMENDATION_BATCH_SIZE;
    const target = nextRecommendationBatchTarget(countDisplayedRecommendations(current.items), currentTarget);
    setRecommendationBatchTarget(target);
    emptyContinuationAttempts.current = 1;
    emptyContinuationStartedAt.current = Date.now();
    emptyContinuationNoProgressStreak.current = 0;
    setEmptyContinuationStopped(false);
    setLoadMoreError(mediaType, null);
    return loadMore(PERSONALIZED_RECOMMENDATION_BATCH_SIZE, reason);
  };
  const deferAutomaticRefill = shouldDeferRecommendationRefill({
    additionsInFlight: options.additionsInFlight ?? false,
    scheduled: scheduledRefillPending
  });
  const initialPageNeedsCount = uncountedInitialPageScope.current === scope && Boolean(verifiedData);
  const noProgressStreak = initialPageNeedsCount
    ? advanceRecommendationNoProgressStreak(0, 0, visibleRecommendationCount)
    : emptyContinuationNoProgressStreak.current;
  const continuationDecision = decideEmptyRecommendationContinuation({
    unsupportedFilter: Boolean(verifiedData?.unsupported_filter),
    hasData: Boolean(verifiedData),
    itemCount: visibleRecommendationCount,
    targetItemCount: visibleTarget,
    isLoading:
      deferAutomaticRefill || recommendationQuery.isFetching ||
      refreshMutation.isPending ||
      refillMutation.isPending ||
      loadMoreMutation.isPending ||
      refreshInFlight.current ||
      refillInFlight.current ||
      loadMoreInFlight.current,
    hasError: Boolean(loadMoreErrors[mediaType]),
    hasMore: verifiedData?.has_more ?? false,
    nextCursor: verifiedData?.next_cursor ?? null,
    isExhausted: verifiedData?.is_exhausted ?? false,
    continuationAttempts: emptyContinuationAttempts.current,
    consecutiveNoProgressAttempts: noProgressStreak,
    maxContinuationAttempts: MAX_AUTOMATIC_EMPTY_RECOMMENDATION_CONTINUATIONS,
    elapsedMs:
      emptyContinuationStartedAt.current === null
        ? 0
        : Date.now() - emptyContinuationStartedAt.current,
    maxDurationMs: MAX_AUTOMATIC_EMPTY_RECOMMENDATION_DURATION_MS
  });

  const emptyContinuationDecision = continuationDecision === "continue" && !automaticInvocationAllowed()
    ? "stopped" : continuationDecision;

  useEffect(() => {
    if (!interactionEnabled || deferAutomaticRefill) return;
    if (initialPageNeedsCount) {
      // Use the locally eligible count, even if the response arrived first.
      emptyContinuationNoProgressStreak.current = noProgressStreak;
      uncountedInitialPageScope.current = null;
    }
    if (emptyContinuationDecision === "idle") {
      // No-data loading is also idle in the shared decision function. Keep
      // the first in-flight request in this batch's six-attempt budget.
      if ((!recommendationQuery.data && recommendationQuery.isFetching) || refreshInFlight.current) return;
      emptyContinuationAttempts.current = 0;
      emptyContinuationStartedAt.current = null;
      emptyContinuationNoProgressStreak.current = 0;
      if (automaticInvocationAllowed()) setEmptyContinuationStopped(false);
      return;
    }
    if (emptyContinuationDecision === "loading") {
      setEmptyContinuationStopped(false);
      return;
    }
    if (emptyContinuationDecision === "stopped") {
      setEmptyContinuationStopped(true);
      return;
    }
    if (refreshInFlight.current || refillInFlight.current || loadMoreInFlight.current) return;

    if (!automaticInvocationAllowed()) {
      setEmptyContinuationStopped(true);
      return;
    }
    emptyContinuationStartedAt.current ??= Date.now();
    emptyContinuationAttempts.current += 1;
    setEmptyContinuationStopped(false);
    void loadMoreRef.current(recommendationContinuationLimit(visibleRecommendationCount, visibleTarget));
    // Mutation observers/cache updates may render before the async finally
    // releases its ref lock. Re-evaluate after settlement even when visible
    // count and decision are unchanged, so a short page cannot remain stuck.
  }, [interactionEnabled, deferAutomaticRefill, emptyContinuationDecision, visibleRecommendationCount, visibleTarget, requestSettlementRevision, automaticInvocationAllowed, recommendationQuery.data, recommendationQuery.isFetching, initialPageNeedsCount, noProgressStreak]);

  const feedbackInFlight = useRef(false);
  const submitFeedback = async (
    item: PersonalizedRecommendation,
    input: { targetType: "content" | "theme"; targetKey: string; action: "more" | "less" | "exclude" | "not_interested"; remove: boolean }
  ): Promise<RecommendationRefillResult | "saved"> => {
    if (!isCurrent() || feedbackInFlight.current) throw new Error("지금은 추천 피드백을 저장할 수 없습니다. 연결 상태를 확인해 주세요.");
    feedbackInFlight.current = true;
    const removed = input.remove ? removeOptimistically(item.canonical_id) : null;
    try {
      const feedback: RecommendationFeedback[] = [{
        target_type: input.targetType,
        target_key: input.targetKey,
        action: input.action,
        source_content_id: item.canonical_id,
        weight: 1
      }];
      if (input.action === "more" && input.targetType === "content") {
        feedback.push(...(item.themes ?? [])
          .filter(isUserActionableTheme)
          .slice(0, 3)
          .map((theme) => ({
            target_type: "theme" as const,
            target_key: `${theme.family}:${theme.key}`,
            action: "more" as const,
            source_content_id: item.canonical_id,
            weight: theme.centrality
          })));
      }
      recordInvocation("feedback");
      await recordPersonalizedRecommendationFeedback(feedback);
      if (!isCurrent()) return "saved";
      if (removed) return refill(removed);
      return "saved";
    } catch (error) {
      if (removed) restore(removed);
      throw error;
    } finally { feedbackInFlight.current = false; }
  };
  const refreshVariables = refreshMutation.variables;
  const refillVariables = refillMutation.variables;
  const loadMoreVariables = loadMoreMutation.variables;
  const initialTimeoutError = initialLoadingTimedOut
    ? new Error(
        `추천 조회가 ${INITIAL_LOADING_DEADLINE_MS / 1_000}초를 초과해 중단되었습니다. 다시 시도해 주세요.`
      )
    : null;

  const retryInitial = async () => {
    if (!isCurrent()) return { data: undefined };
    const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
    if (current) {
      if (getRecommendationRetryAction(current) === "continue") await retryEmptyContinuation();
      return { data: queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey) };
    }
    setTimedOutCacheIdentity(null);
    setEmptyContinuationStopped(false);
    emptyContinuationAttempts.current = 0;
    emptyContinuationStartedAt.current = null;
    emptyContinuationNoProgressStreak.current = 0;
    initialRequestReason.current = { scope: cacheIdentity, reason: "resume" };
    return recommendationQuery.refetch();
  };

  const retryEmptyContinuation = async (): Promise<boolean> => {
    if (!isCurrent()) return false;
    const current = queryClient.getQueryData<PersonalizedRecommendationsResponse>(cacheKey);
    const action = getRecommendationRetryAction(current);
    if (action === "complete") return false;
    setEmptyContinuationStopped(false);
    emptyContinuationAttempts.current = 1;
    emptyContinuationStartedAt.current = Date.now();
    emptyContinuationNoProgressStreak.current = 0;
    if (action === "continue") {
      return loadMore(PERSONALIZED_RECOMMENDATION_BATCH_SIZE, "resume");
    }
    const result = await retryInitial();
    return Boolean(result.data);
  };

  return {
    ...recommendationQuery,
    data: verifiedData,
    error: verifiedLibraryItems === undefined ? null : initialTimeoutError ?? recommendationQuery.error,
    isError: verifiedLibraryItems !== undefined && (recommendationQuery.isError || initialLoadingTimedOut),
    refetch: retryInitial,
    recommendations: verifiedData?.items ?? [],
    isInitialLoading: requestEnabled && recommendationQuery.isLoading && !initialLoadingTimedOut,
    isRefreshing:
      refreshMutation.isPending && JSON.stringify(refreshVariables?.cacheKey) === cacheIdentity,
    isRefilling:
      refillMutation.isPending && JSON.stringify(refillVariables?.cacheKey) === cacheIdentity,
    isLoadingMore:
      loadMoreMutation.isPending && JSON.stringify(loadMoreVariables?.cacheKey) === cacheIdentity,
    isBatchScheduled: scheduledRefillPending,
    refreshError: refreshErrors[mediaType] ?? null,
    refillError: refillErrors[mediaType] ?? null,
    loadMoreError: loadMoreErrors[mediaType] ?? null,
    emptyContinuationStopped,
    unsupportedFilter: verifiedData?.unsupported_filter ?? null,
    currentRecommendationIds:
      collectRecommendationSessionSeenIds(verifiedData?.items ?? []),
    recommendationCursor: verifiedData?.next_cursor ?? null,
    isExhausted: getRecommendationRetryAction(verifiedData) === "complete",
    refresh: () => refresh(),
    restart: () => refresh(true),
    removeOptimistically,
    restore,
    refill,
    scheduleRefill,
    retryRefill,
    loadMore,
    loadNextBatch,
    visibleTarget,
    continuationDecision: emptyContinuationDecision,
    visibleCount: visibleRecommendationCount,
    retryEmptyContinuation,
    submitFeedback
  };

  function setRefreshError(targetMediaType: MediaTypeFilter, message: string | null) {
    setRefreshErrors((current) => ({ ...current, [targetMediaType]: message }));
  }

  function setRefillError(targetMediaType: MediaTypeFilter, message: string | null) {
    setRefillErrors((current) => ({ ...current, [targetMediaType]: message }));
  }

  function setLoadMoreError(targetMediaType: MediaTypeFilter, message: string | null) {
    setLoadMoreErrors((current) => ({ ...current, [targetMediaType]: message }));
  }

  function getLoadMoreDeadlineMs(): number {
    if (emptyContinuationStartedAt.current === null) return MUTATION_LOADING_DEADLINE_MS;
    const remainingMs =
      MAX_AUTOMATIC_EMPTY_RECOMMENDATION_DURATION_MS -
      (Date.now() - emptyContinuationStartedAt.current);
    return Math.min(MUTATION_LOADING_DEADLINE_MS, Math.max(0, remainingMs));
  }
}

function createRequest(
  request: PersonalizedRecommendationsRequest
): PersonalizedRecommendationsRequest {
  return {
    ...request,
    excludeIds: limitRecommendationRequestExclusions(request.excludeIds)
  };
}

function toErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message.trim() ? error.message : fallback;
}

async function runWithDeadline<T>(
  promise: Promise<T>,
  timeoutMs: number,
  onTimeout: () => void
): Promise<T> {
  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_resolve, reject) => {
        timeoutId = setTimeout(() => {
          onTimeout();
          reject(new Error("추천 조회 시간이 초과되었습니다. 다시 시도해 주세요."));
        }, timeoutMs);
      })
    ]);
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}
