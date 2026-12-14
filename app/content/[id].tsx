import { useHoldDeadline } from "@/hooks/useHoldDeadline";
import { moveFocusIfInside } from "@/utils/webFocus";
import { ReadRetryButton } from "@/components/common/ReadRetryButton";
import { getLibraryReturnTarget } from "@/stores/librarySearchReturnStore";
import { useAuthStore } from "@/stores/authStore";
import { PEOPLE_FEATURES_ENABLED, SUBSCRIBED_OTT_FEATURES_ENABLED } from "@/constants/features";
import { KeyboardAvoidingView, Linking, Platform, Text, useWindowDimensions, ScrollView, View, type GestureResponderEvent } from "react-native";
import { useHeaderHeight } from "@react-navigation/elements";
import { useIsFocused } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useQueryClient, type MutationFilters } from "@tanstack/react-query";

import { useLocalSearchParams, useRouter } from "expo-router";
import { useNetworkOnline } from "@/hooks/useNetworkOnline";
import { queryKeys } from "@/lib/query";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ScreenStateFrame } from "@/components/common/ScreenStateFrame";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { ContentReviewEditor } from "@/components/content/ContentReviewEditor";
import { EpisodeProgressCard } from "@/components/content/EpisodeProgressCard";
import { WatchProviderList } from "@/components/content/WatchProviderList";
import { WatchNowButton } from "@/components/content/WatchNowButton";
import { canDisplayWatchProviderAvailability, createLaftelSearchLink } from "@/utils/watchProviderDisplay";
import { pickSubscribedWatchAction } from "@/utils/subscribedOtt";
import { resolveWatchProviderMediaType, supportsWatchProviderLookup } from "@/utils/watchProviderLookup";
import { normalizeWatchStatuses } from "@/constants/status";
import { colors, spacing, typography } from "@/constants/theme";
import { useExternalContentDetail } from "@/hooks/useContentSearch";
import { useHydrated } from "@/hooks/useHydrated";
import {
  useAddToLibrary,
  useContent,
  useDeleteLibraryItem,
  useLibrary,
  useSeasons,
  useUpdateLibraryManualProgress,
  useUpdateLibraryWatchCount,
  useUpdateLibraryStatuses
} from "@/hooks/useLibrary";
import { useFavoritePeople } from "@/hooks/usePeople";
import { useWatchProviders } from "@/hooks/useWatchProviders";
import { useSubscribedOtts } from "@/hooks/useSubscribedOtts";
import { emptyWatchProviders } from "@/services/watchProviders";
import { useAppUIStore } from "@/stores/appUIStore";
import type { CastMember, SearchResult } from "@/types/content";
import type { WatchStatus } from "@/types/library";
import { resolveCastMemberPerson } from "@/utils/peopleScreen";
import { createDisplayGenreNames } from "@/utils/genre";
import { createCrewSummary } from "@/utils/contentCrew";
import { createAirDateLabel, createEpisodeCountLabel } from "@/utils/contentMetaDisplay";
import { resolveContentLibraryItem } from "@/utils/seasonLibraryMatch";
import { getProgressStatusSuggestion } from "@/utils/progressStatusSuggestion";
import { HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { getContentDetailLayout, createContentDetailMetaItems, createWatchStatusControlModel, contentDetailStatusSlot, contentDetailHeroLines, contentDetailSections, contentDetailSectionsHeld, contentDetailWatchActionPending, CONTENT_DETAIL_WATCH_HOLD_MS, progressDraftWatchedThrough, progressEpisodeCount, type ContentDetailSection } from "@/utils/contentDetailView";
import { createNextWatchStatuses, areSameWatchStatuses } from "@/utils/watchStatusSelection";
import { createLibraryDeleteConfirmCopy, LIBRARY_DELETE_ZONE_COPY } from "@/utils/libraryFeedbackCopy";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { ERROR_COPY } from "@/utils/errorCopy";
import { isUncachedReadPaused, READ_OFFLINE_MESSAGE } from "@/utils/readRetry";
import { confirmDestructive } from "@/utils/confirmDestructive";
import { ContentDetailHero } from "@/components/content/ContentDetailHero";
import { PosterViewer } from "@/components/content/PosterViewer";
import { usePosterViewer } from "@/hooks/usePosterViewer";
import { WatchStatusControl } from "@/components/content/WatchStatusControl";
import { ContentActionBar } from "@/components/content/ContentActionBar";
import { WatchCountCard } from "@/components/content/WatchCountCard";
import { ContentOverviewCard } from "@/components/content/ContentOverviewCard";
import { CastSection } from "@/components/content/CastSection";
import { LibraryDangerZone } from "@/components/content/LibraryDangerZone";
import { resolveWatchSeasonNumber } from "../../supabase/functions/_shared/watchProviderSeason";

function parseSeasonParam(value: string | undefined): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export default function ContentDetailScreen() {
  const params = useLocalSearchParams<{
    id: string;
    libraryItemId?: string;
    libraryReturn?: string;
    season?: string;
    source?: SearchResult["external_source"];
    externalId?: string;
    title?: string;
    originalTitle?: string;
    posterUrl?: string;
    overview?: string;
    contentType?: SearchResult["content_type"];
    airYear?: string;
    airDate?: string;
    endDate?: string;
    hasSeasons?: string;
    episodeCount?: string;
    status?: string;
    libraryType?: string;
    genre?: string;
    rating?: string;
    q?: string;
    year?: string;
    sort?: string;
    view?: string;
    focus?: string;
  }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const { poster, openPoster, closePoster } = usePosterViewer();
  const layout = getContentDetailLayout(width);
  const [columnsY, setColumnsY] = useState<number | null>(null);
  const [progressY, setProgressY] = useState<number | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const didFocusProgress = useRef(false);
  const highlightTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [progressHighlighted, setProgressHighlighted] = useState(false);
  const online = useNetworkOnline();
  const userId = useAuthStore(state => state.user?.id);
  const isExternal = Boolean(params.source && params.externalId);
  const content = useContent(isExternal ? undefined : params.id);
  const library = useLibrary("all");
  const addToLibrary = useAddToLibrary();
  const updateStatuses = useUpdateLibraryStatuses();
  const deleteLibraryItem = useDeleteLibraryItem();
  const favoritePeople = useFavoritePeople();
  const subscribedOtts = useSubscribedOtts();

  const dbContent = content.data;
  const dbDetailSource =
    !isExternal && dbContent?.source_api && dbContent.source_api !== "manual" ? dbContent.source_api : undefined;
  const detailSource = params.source ?? dbDetailSource;
  const detailExternalId = params.externalId ?? dbContent?.source_id;
  const externalDetail = useExternalContentDetail(
    detailSource,
    detailExternalId,
    (params.contentType ?? dbContent?.content_type) === "movie" ? "movie" : "tv"
  );
  const resolvedContentId = externalDetail.data?.content.content_id ?? params.id;
  const requestedSeason = parseSeasonParam(params.season);
  const libraryMatch = resolveContentLibraryItem(library.data ?? [], {
    contentId: resolvedContentId,
    libraryItemId: params.libraryItemId ?? null,
    seasonNumber: requestedSeason,
    externalSource: params.source ?? dbDetailSource,
    externalId: params.externalId ?? dbContent?.source_id,
    mediaType: (externalDetail.data?.content.content_type ?? params.contentType ?? dbContent?.content_type) === "movie" ? "movie" : "tv"
  });
  const libraryItem = libraryMatch.kind === "none" ? undefined : libraryMatch.item;
  const watchProviderSource = params.source ?? dbDetailSource;
  const watchProviderExternalId = params.externalId ?? dbContent?.source_id;
  const watchProviderHasSeasons = externalDetail.data?.content.has_seasons ??
    (params.hasSeasons === "true" ? true : params.hasSeasons === "false" ? false : null);
  const watchProviderMediaType = resolveWatchProviderMediaType({
    source: watchProviderSource,
    contentType: externalDetail.data?.content.content_type ?? params.contentType ?? dbContent?.content_type,
    hasSeasons: watchProviderHasSeasons
  });
  const watchProviderTitle = externalDetail.data?.content.title_primary ?? params.title ?? dbContent?.title_primary;
  const watchProviderOriginalTitle = externalDetail.data?.content.title_original ?? params.originalTitle ?? dbContent?.title_original ?? null;
  const watchProviderSeason = watchProviderSource ? resolveWatchSeasonNumber({
    source: watchProviderSource,
    mediaType: watchProviderMediaType,
    seasonNumber: requestedSeason ?? libraryItem?.season_number ?? null,
    titles: [watchProviderOriginalTitle, watchProviderTitle]
  }) : null;
  const requireWatchProviderSeason = watchProviderSeason !== null || (watchProviderMediaType === "tv" &&
    (watchProviderSource === "anilist" || (Boolean(params.libraryItemId) && !libraryItem)));
  const watchProviders = useWatchProviders({
    source: watchProviderSource,
    externalId: watchProviderExternalId,
    mediaType: watchProviderMediaType,
    title: watchProviderTitle,
    originalTitle: watchProviderOriginalTitle,
    airYear: externalDetail.data?.content.air_year ?? (params.airYear ? Number(params.airYear) : null) ?? dbContent?.air_year ?? null,
    airDate: externalDetail.data?.content.air_date ?? params.airDate ?? dbContent?.air_date ?? null,
    seasonNumber: watchProviderSeason,
    hasSeasons: watchProviderHasSeasons,
    metadataLoading: externalDetail.isLoading,
    seasonSelectionLoading: requestedSeason === null && library.isLoading && (!isExternal || Boolean(params.libraryItemId))
  });
  const seasons = useSeasons(libraryItem?.content_id);
  const selectedStatuses = normalizeWatchStatuses(libraryItem?.statuses ?? (libraryItem ? [libraryItem.status] : []));
  const addToast = useAppUIStore((state) => state.addToast);
  const updateWatchCount = useUpdateLibraryWatchCount();
  const updateManualProgress = useUpdateLibraryManualProgress();
  const isFocused = useIsFocused();
  const client = useQueryClient();
  const writeItemId = libraryItem?.library_item_id ?? null;
  const itemMutationFilters = useMemo<MutationFilters>(() => ({
    predicate: mutation => {
      const variables = mutation.state.variables;
      if (!writeItemId || !variables || typeof variables !== "object") return false;
      const input = variables as { libraryItemId?: unknown; watchCount?: unknown; statuses?: unknown; status?: unknown };
      return input.libraryItemId === writeItemId &&
        (typeof input.watchCount === "number" || Array.isArray(input.statuses) || typeof input.status === "string");
    }
  }), [writeItemId]);
  const subscribeItemWrites = useCallback((notify: () => void) => client.getMutationCache().subscribe(notify), [client]);
  const getPendingItemWrites = useCallback(() => client.isMutating(itemMutationFilters), [client, itemMutationFilters]);
  const getServerPendingItemWrites = useCallback(() => 0, []);
  const pendingItemMutations = useSyncExternalStore(subscribeItemWrites, getPendingItemWrites, getServerPendingItemWrites);
  const itemWriteKey = userId && libraryItem
    ? JSON.stringify([userId, libraryItem.library_item_id, libraryItem.content_id, libraryItem.season_number])
    : null;
  const itemWriteScope = useMemo(() => ({ key: itemWriteKey, owner: userId ?? null, routeId: params.id, focused: isFocused }),
    [itemWriteKey, userId, params.id, isFocused]);
  const currentItemWriteScope = useRef(itemWriteScope);
  currentItemWriteScope.current = itemWriteScope;
  const itemWriteLocks = useRef(new Map<string, symbol>());
  const [, updateWriteState] = useState(0);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const isCurrentItemWrite = (scope: typeof itemWriteScope) => {
    const auth = useAuthStore.getState();
    return mounted.current && scope.focused && currentItemWriteScope.current === scope &&
      Boolean(scope.owner) && !auth.isLoading && auth.user?.id === scope.owner;
  };
  const beginItemWrite = () => {
    if (!itemWriteScope.key || !isCurrentItemWrite(itemWriteScope) || itemWriteLocks.current.has(itemWriteScope.key) ||
        client.isMutating(itemMutationFilters) > 0) return null;
    const operation = { scope: itemWriteScope, token: Symbol("content-watch-write") };
    itemWriteLocks.current.set(itemWriteScope.key, operation.token);
    updateWriteState(value => value + 1);
    return operation;
  };
  const finishItemWrite = (operation: NonNullable<ReturnType<typeof beginItemWrite>>) => {
    const key = operation.scope.key;
    if (!key || itemWriteLocks.current.get(key) !== operation.token) return;
    itemWriteLocks.current.delete(key);
    if (mounted.current) updateWriteState(value => value + 1);
  };
  const itemWritePending = pendingItemMutations > 0 || Boolean(itemWriteScope.key && itemWriteLocks.current.has(itemWriteScope.key));
  const additionSource = params.source ?? dbDetailSource;
  const additionExternalId = params.externalId ?? dbContent?.source_id;
  const additionMediaType = (externalDetail.data?.content.content_type ?? params.contentType ?? dbContent?.content_type) === "movie" ? "movie" : "tv";
  const additionContext = JSON.stringify([userId ?? null, params.id, additionSource ?? null, additionExternalId ?? null, additionMediaType, requestedSeason]);
  const additionScope = useMemo(() => ({ owner: userId ?? null, context: additionContext, focused: isFocused }),
    [userId, additionContext, isFocused]);
  const currentAdditionScope = useRef(additionScope);
  currentAdditionScope.current = additionScope;
  const additionHeadingRef = useRef<Text>(null);
  const additionOperation = useRef<{ scope: typeof additionScope; token: symbol } | null>(null);
  const libraryReadOperation = useRef<{ scope: typeof additionScope; token: symbol } | null>(null);
  const [libraryRecoveryContext, setLibraryRecoveryContext] = useState<string | null>(null);
  useEffect(() => {
    if (library.isError) setLibraryRecoveryContext(additionContext);
  }, [additionContext, library.isError]);
  const isCurrentAdditionScope = (scope: typeof additionScope) => {
    const auth = useAuthStore.getState();
    return mounted.current && scope.focused && currentAdditionScope.current === scope &&
      Boolean(scope.owner) && !auth.isLoading && auth.user?.id === scope.owner;
  };
  const retryLibraryRead = async () => {
    if (!isCurrentAdditionScope(additionScope) || library.isFetching ||
        libraryReadOperation.current?.scope === additionScope) return;
    const queryKey = queryKeys.library.byStatus(additionScope.owner ?? "anonymous", "all");
    const query = client.getQueryCache().find({ queryKey, exact: true });
    if (!query) return;
    const operation = { scope: additionScope, token: Symbol("content-library-read") };
    libraryReadOperation.current = operation;
    setLibraryRecoveryContext(additionContext);
    try {
      if (isCurrentAdditionScope(operation.scope) && client.getQueryCache().find({ queryKey, exact: true }) === query) {
        await library.refetch({ cancelRefetch: false });
      }
    } finally {
      if (libraryReadOperation.current === operation) libraryReadOperation.current = null;
    }
  };
  const libraryAddReady = library.data !== undefined && !library.isError;
  const showLibraryRecovery = library.isError || libraryRecoveryContext === additionContext;
  const openLibraryList = () => {
    router.replace(getLibraryReturnTarget(userId, params.libraryReturn, params.id));
  };

  useEffect(() => () => {
    if (highlightTimer.current) clearTimeout(highlightTimer.current);
  }, []);

  const externalResult: SearchResult | null =
    isExternal && params.source && params.externalId
      ? {
          external_source: params.source,
          external_id: params.externalId,
          content_type: params.contentType ?? "other",
          title_primary: params.title ?? "제목 없음",
          title_original: params.originalTitle || null,
          poster_url: params.posterUrl || null,
          overview: params.overview || null,
          air_year: params.airYear ? Number(params.airYear) : null,
          air_date: params.airDate || null,
          end_date: params.endDate || null,
          has_seasons: params.hasSeasons === "true",
          episode_count: params.episodeCount ? Number(params.episodeCount) : null
        }
      : null;

  const statusSlot = contentDetailStatusSlot({
    isExternal: Boolean(externalResult),
    hasLibraryItem: Boolean(libraryItem),
    libraryLoaded: library.data !== undefined,
    libraryError: library.isError
  });
  const holdKey = `${userId ?? ""}|${params.id}|${params.libraryItemId ?? ""}`;
  const libraryHeld = contentDetailSectionsHeld({ slot: statusSlot, libraryPaused: library.isPaused });
  const watchActionPending = contentDetailWatchActionPending({
    offline: !online,
    subscriptionsLoading: subscribedOtts.isLoading,
    subscribedCount: subscribedOtts.groups.length,
    providersLoading: watchProviders.isLoading
  });
  const watchHoldExpired = useHoldDeadline(!libraryHeld && watchActionPending, CONTENT_DETAIL_WATCH_HOLD_MS, holdKey);
  const [releasedKey, setReleasedKey] = useState<string | null>(null);
  const sectionsHeld = contentDetailSectionsHeld({
    slot: statusSlot, libraryPaused: library.isPaused, watchActionPending, watchHoldExpired, released: releasedKey === holdKey
  });
  const detailCanRender = hydrated && !content.isLoading && !content.isError && Boolean(externalResult || dbContent);
  useEffect(() => {
    if (detailCanRender && !sectionsHeld) {
      if (releasedKey !== holdKey) setReleasedKey(holdKey);
    } else if (releasedKey !== null && releasedKey !== holdKey) {
      setReleasedKey(null);
    }
  }, [detailCanRender, sectionsHeld, holdKey, releasedKey]);
  const rawView = externalResult
    ? {
        title: externalDetail.data?.content.title_primary ?? externalResult.title_primary,
        originalTitle: externalDetail.data?.content.title_original ?? externalResult.title_original,
        posterUrl: externalDetail.data?.content.poster_url ?? externalResult.poster_url,
        overview:
          externalDetail.data?.content.localized_overview ??
          externalDetail.data?.content.overview ??
          externalResult.localized_overview ??
          externalResult.overview,
        contentType: externalDetail.data?.content.content_type ?? externalResult.content_type,
        airYear: externalDetail.data?.content.air_year ?? externalResult.air_year,
        airDate: externalDetail.data?.content.air_date ?? externalResult.air_date ?? null,
        endDate: externalDetail.data?.content.end_date ?? externalResult.end_date ?? null,
        hasSeasons: externalDetail.data?.content.has_seasons ?? externalResult.has_seasons,
        episodeCount: externalDetail.data?.content.episode_count ?? externalResult.episode_count,
        genres: externalDetail.data?.content.genres ?? externalResult.genres ?? [],
        cast: externalDetail.data?.content.cast ?? [],
        fromDb: externalDetail.data?.from_db ?? false
      }
    : dbContent
      ? {
          title: externalDetail.data?.content.title_primary ?? dbContent.title_primary,
          originalTitle: externalDetail.data?.content.title_original ?? dbContent.title_original,
          posterUrl: externalDetail.data?.content.poster_url ?? dbContent.poster_url,
          overview:
            externalDetail.data?.content.localized_overview ??
            externalDetail.data?.content.overview ??
            dbContent.overview,
          contentType: externalDetail.data?.content.content_type ?? dbContent.content_type,
          airYear: externalDetail.data?.content.air_year ?? dbContent.air_year,
          airDate: externalDetail.data?.content.air_date ?? dbContent.air_date,
          endDate: externalDetail.data?.content.end_date ?? dbContent.end_date,
          hasSeasons: externalDetail.data?.content.has_seasons ?? dbContent.content_type !== "movie",
          episodeCount: externalDetail.data?.content.episode_count ?? libraryItem?.episode_count ?? null,
          genres: externalDetail.data?.content.genres ?? dbContent.genres ?? libraryItem?.genres ?? [],
          cast: externalDetail.data?.content.cast ?? [],
          fromDb: externalDetail.data?.from_db ?? true
        }
      : null;
  const view = rawView
    ? {
        ...rawView,
        contentType: normalizeContentTypeFromCast(rawView.contentType, rawView.cast)
      }
    : null;

  const toggleStatus = async (status: WatchStatus, event?: GestureResponderEvent) => {
    if (libraryItem) {
      const nextStatuses = createNextWatchStatuses(selectedStatuses, status);
      if (areSameWatchStatuses(selectedStatuses, nextStatuses)) return;
      const operation = beginItemWrite();
      if (!operation) return;
      const completedRemoved = selectedStatuses.includes("completed") && !nextStatuses.includes("completed");
      try {
        await updateStatuses.mutateAsync({
          libraryItemId: libraryItem.library_item_id,
          statuses: nextStatuses,
          ...(completedRemoved ? { watchCount: 0 } : {})
        });
      } catch {
        if (isCurrentItemWrite(operation.scope)) addToast("상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.", "error");
      } finally {
        finishItemWrite(operation);
      }
      return;
    }

    const resultToAdd = externalDetail.data?.content ?? externalResult;
    if (!resultToAdd || !libraryAddReady || !isCurrentAdditionScope(additionScope) ||
        additionOperation.current?.scope === additionScope || addToLibrary.isPending) return;
    const operation = { scope: additionScope, token: Symbol("content-library-add") };
    additionOperation.current = operation;
    if (Platform.OS === "web" && event) {
      moveFocusIfInside(event.currentTarget, additionHeadingRef.current, document.activeElement);
    }
    try {
      const response = await addToLibrary.mutateAsync(
        { result: requestedSeason !== null ? { ...resultToAdd, season_number: requestedSeason } : resultToAdd, status },
      );
      if (isCurrentAdditionScope(operation.scope)) {
        router.replace({ pathname: "/content/[id]", params: { id: response.content_id, ...(params.season ? { season: params.season } : {}) } });
      }
    } catch {
      if (isCurrentAdditionScope(operation.scope)) addToast("내 목록에 추가하지 못했어요. 잠시 후 다시 시도해 주세요.", "error");
    } finally {
      if (additionOperation.current === operation) additionOperation.current = null;
    }
  };

  const removeFromLibrary = () => {
    if (!libraryItem) return;

    deleteLibraryItem.mutate(
      { libraryItemId: libraryItem.library_item_id },
      {
        onSuccess: () => { addToast("내 목록에서 삭제했어요.", "success"); openLibraryList(); },
        onError: (error) => addToast(userFacingErrorMessage(error, LIBRARY_DELETE_ZONE_COPY.errorFallback), "error")
      }
    );
  };

  const openCastMember = (member: CastMember) => {
    if (!view) return;
    const { source, category, key } = resolveCastMemberPerson(member, view.contentType === "anime");

    router.push({
      pathname: "/people/[id]",
      params: {
        id: key,
        source,
        externalId: String(member.id),
        category
      }
    });
  };

  const focusProgressCard = useCallback((y: number) => {
    if (params.focus !== "progress" || didFocusProgress.current) return;
    didFocusProgress.current = true;
    setProgressHighlighted(true);
    requestAnimationFrame(() => {
      scrollViewRef.current?.scrollTo({ y: Math.max(0, y - spacing.xl), animated: true });
    });
    highlightTimer.current = setTimeout(() => setProgressHighlighted(false), 1500);
  }, [params.focus]);

  useEffect(() => {
    if (columnsY !== null && progressY !== null) focusProgressCard(columnsY + progressY);
  }, [columnsY, progressY, focusProgressCard]);

  if (!hydrated || content.isLoading) return <ScreenStateFrame><LoadingSkeleton /></ScreenStateFrame>;
  if (content.isError) return <ScreenStateFrame><ErrorState message={userFacingErrorMessage(content.error, ERROR_COPY.contentLoad)} onRetry={() => content.refetch()} /></ScreenStateFrame>;
  if (isUncachedReadPaused(content)) return <ScreenStateFrame><ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => content.refetch()} /></ScreenStateFrame>;
  if (!view) return <ScreenStateFrame><EmptyState title="콘텐츠를 찾을 수 없어요" /></ScreenStateFrame>;

  const favoritePersonKeys = new Set(
    favoritePeople.data?.map((person) => `${person.source}:${person.external_id}`) ?? []
  );
  const resolvedEpisodeCount = view.episodeCount ?? libraryItem?.episode_count ?? null;
  const progressTotalEpisodes = progressEpisodeCount(libraryItem, resolvedEpisodeCount);
  const seasonEpisodeCounts = seasons.data?.map((season) => ({
    season_number: season.season_number,
    episode_count: season.episode_count,
  })) ?? libraryItem?.season_episode_counts ?? [];
  const progressLibraryItem = libraryItem
    ? { ...libraryItem, season_episode_counts: seasonEpisodeCounts }
    : null;
  const crew = createCrewSummary(externalDetail.data?.content.crew?.length ? externalDetail.data.content.crew
    : libraryItem?.crew?.length ? libraryItem.crew : dbContent?.crew);
  const heroLines = contentDetailHeroLines({
    hasDetailTarget: Boolean(detailSource && detailExternalId),
    detail: {
      hasData: externalDetail.data !== undefined,
      isError: externalDetail.isError,
      isPaused: externalDetail.isPaused
    },
    genresCount: createDisplayGenreNames(view.genres).length,
    crewText: crew.text
  });
  const airDateLabel = createAirDateLabel(view.airDate, view.airYear);
  const episodeLabel = createEpisodeCountLabel(resolvedEpisodeCount);

  const saveWatchCount = async (watchCount: number) => {
    if (!libraryItem) return;
    const operation = beginItemWrite();
    if (!operation) return;
    try {
      await updateWatchCount.mutateAsync({ libraryItemId: libraryItem.library_item_id, watchCount });
      if (isCurrentItemWrite(operation.scope)) addToast(`본 횟수를 ${watchCount}회로 저장했어요.`, "success");
    } catch (error) {
      if (isCurrentItemWrite(operation.scope)) addToast(userFacingErrorMessage(error, ERROR_COPY.watchCountSave), "error");
    } finally {
      finishItemWrite(operation);
    }
  };

  const refreshContentInformation = async () => {
    if (externalDetail.isFetching) return;
    try {
      await externalDetail.refresh();
      addToast("작품 정보를 다시 불러왔어요.", "success");
    } catch {
      addToast("작품 정보를 새로 불러오지 못했어요. 저장된 정보는 계속 볼 수 있어요.", "error");
    }
  };

  const openEpisodes = () => {
    if (!libraryItem) return;
    router.push({ pathname: "/content/[id]/episodes", params: { id: libraryItem.content_id, libraryItemId: libraryItem.library_item_id, ...(libraryItem.season_number != null ? { season: String(libraryItem.season_number) } : {}) } });
  };

  const saveManualProgress = (
    progress: { seasonNumber: number | null; episodeNumber: number } | null,
  ) => {
    if (!libraryItem) return;
    updateManualProgress.mutate(
      { libraryItemId: libraryItem.library_item_id, progress },
      {
        onSuccess: () => {
          if (!progress) return;
          const watchedThrough = progressDraftWatchedThrough(progressLibraryItem ?? libraryItem, progress);
          const suggestion = getProgressStatusSuggestion({
            statuses: libraryItem.statuses,
            absoluteWatchedThrough: watchedThrough,
            totalEpisodes: progressTotalEpisodes,
          });
          if (suggestion === "mark_completed") {
            addToast("모든 화를 봤어요. 완료로 표시할까요?", "info", { actionLabel: "완료로 표시", onAction: () => toggleStatus("completed"), durationMs: 8000 });
          } else if (suggestion === "mark_watching") {
            addToast("시청을 시작했어요. 보는 중으로 바꿀까요?", "info", {
              actionLabel: "보는 중으로 변경",
              onAction: () => toggleStatus("watching"),
              durationMs: 8000
            });
          }
        },
        onError: () => addToast("시청 진행을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.", "error"),
      },
    );
  };



  const confirmRemoveFromLibrary = () => {
    if (!libraryItem || deleteLibraryItem.isPending) return;
    const copy = createLibraryDeleteConfirmCopy(view.title);
    confirmDestructive({ title: copy.title, message: copy.message, confirmLabel: copy.confirmLabel, onConfirm: removeFromLibrary });
  };
  const statusPending = addToLibrary.isPending || itemWritePending || deleteLibraryItem.isPending;
  const laftelSearchUrl = view.contentType === "anime" ? createLaftelSearchLink(watchProviderTitle, watchProviderSeason) : null;
  const canShowWatchAvailability = canDisplayWatchProviderAvailability({ response: watchProviders.data, seasonNumber: watchProviderSeason, requireSeasonMatch: requireWatchProviderSeason });
  const watchAction = watchProviders.isLoading ? null : pickSubscribedWatchAction({
    providers: canShowWatchAvailability ? watchProviders.data.providers : emptyWatchProviders,
    subscribed: subscribedOtts.groups,
    laftelSearchUrl
  });
  const openWatchPlatform = () => {
    if (!watchAction) return;
    void Linking.openURL(watchAction.link).catch(() => addToast("시청 플랫폼을 열지 못했어요. 잠시 후 다시 시도해 주세요.", "error"));
  };
  const sections = contentDetailSections({ columns: layout.columns, inLibrary: Boolean(libraryItem), isSeries: view.contentType !== "movie", hasCast: view.cast.length > 0, peopleEnabled: PEOPLE_FEATURES_ENABLED });
  const renderSection = (key: ContentDetailSection) => {
    switch (key) {
      case "progress": return libraryItem ? <View key={key} onLayout={event => setProgressY(event.nativeEvent.layout.y)}>
        <EpisodeProgressCard highlighted={progressHighlighted}
          isSaving={updateManualProgress.isPending} isUnavailable={!libraryItem.manual_progress_available}
          item={progressLibraryItem ?? libraryItem} onOpenEpisodes={openEpisodes} onSave={saveManualProgress} totalEpisodes={progressTotalEpisodes} />
      </View> : null;
      case "watchCount": return libraryItem ? <WatchCountCard key={`${key}:${itemWriteKey}`} watchCount={libraryItem.watch_count} isCompleted={selectedStatuses.includes("completed")} isSaving={itemWritePending} onSave={saveWatchCount} /> : null;
      case "providers": return <WatchProviderList key={key} error={watchProviders.error} isLoading={watchProviders.isLoading} isRefreshing={watchProviders.isRefreshing}
        response={watchProviders.data} seasonNumber={watchProviderSeason} requireSeasonMatch={requireWatchProviderSeason}
        onRetry={watchProviderExternalId && supportsWatchProviderLookup({ source: watchProviderSource, mediaType: watchProviderMediaType }) ? watchProviders.refetch : null}
        laftelSearchUrl={laftelSearchUrl} subscribedOtts={subscribedOtts.groups} subscribedOttsReady={subscribedOtts.isReady}
        onOpenOttSettings={SUBSCRIBED_OTT_FEATURES_ENABLED ? () => router.push("/settings/subscribed-otts") : null} />;
      case "review": return libraryItem ? <ContentReviewEditor key={key} contentId={libraryItem.content_id} contentAirDate={view.airDate} contentEndDate={view.endDate} contentAirYear={view.airYear} firstWatchedAt={libraryItem.first_watched_at} lastWatchedAt={libraryItem.last_watched_at} libraryItemId={libraryItem.library_item_id} onSaved={({ existingReviewRetained }) => addToast(existingReviewRetained ? "본 시기만 저장했어요. 기존 별점과 후기는 그대로 남아 있어요." : "내 감상을 저장했어요.", "success")} /> : null;
      case "overview": return <ContentOverviewCard key={key} overview={view.overview} />;
      case "cast": return <CastSection key={key} cast={view.cast} isAnime={view.contentType === "anime"} favoriteKeys={favoritePersonKeys} columns={layout.mainWidth >= 520 ? 2 : 1} onOpen={openCastMember} />;
      case "danger": return <LibraryDangerZone key={key} pending={deleteLibraryItem.isPending} onDelete={confirmRemoveFromLibrary} />;
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={headerHeight} style={{ flex: 1 }}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled" ref={scrollViewRef} style={{ flex: 1, backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 24 + insets.bottom }}>
        <View style={{ width: "100%", maxWidth: HOME_CONTENT_MAX_WIDTH, alignSelf: "center", paddingLeft: Math.max(layout.gutter, insets.left), paddingRight: Math.max(layout.gutter, insets.right), paddingTop: spacing.lg, gap: layout.gap }}>
          <ContentDetailHero title={view.title} originalTitle={view.originalTitle} posterUrl={view.posterUrl}
            onOpenPoster={openPoster}
            metaItems={createContentDetailMetaItems({ contentType: view.contentType, airDateLabel, episodeLabel })}
            genresPlaceholder={heroLines.genres === "reserve"} crewPlaceholder={heroLines.crew === "reserve"}
            crewLine={crew.text || null} crewAccessibilityLabel={crew.accessibilityLabel}
            genres={view.genres} poster={layout.poster} warning={externalDetail.isError ? externalDetail.data || dbContent
              ? "작품 정보를 새로 불러오지 못해 저장된 정보로 표시하고 있어요."
              : "상세 정보 일부를 불러오지 못해 검색 결과 기준으로 표시해요." : null}>
            {statusSlot.kind === "control" || statusSlot.kind === "loading" ? (
              <WatchStatusControl model={createWatchStatusControlModel(statusSlot.kind === "loading" ? [] : selectedStatuses, statusSlot.inLibrary)}
                pending={statusPending} loading={statusSlot.kind === "loading"} onSelect={toggleStatus}
                {...(statusSlot.kind === "control" && !statusSlot.inLibrary ? { focusRef: additionHeadingRef } : {})} />
            ) : statusSlot.kind === "error" ? (
              <Text accessibilityLiveRegion="polite" style={[typography.caption, { color: colors.warning }]}>{statusSlot.message}</Text>
            ) : null}
            {statusSlot.kind !== "none" && showLibraryRecovery ? <ReadRetryButton subject="내 목록" isFetching={library.isFetching} onPress={() => void retryLibraryRead()} style={{ alignSelf: "flex-start" }} /> : null}
            {!externalResult || libraryItem ? <ContentActionBar isMovie={view.contentType === "movie"} pinCount={libraryItem?.pin_count}
              onOpenEpisodes={() => router.push({ pathname: "/content/[id]/episodes", params: { id: libraryItem?.content_id ?? params.id, ...(libraryItem ? { libraryItemId: libraryItem.library_item_id } : {}), ...(params.season ? { season: params.season } : {}) } })}
              onAddMoviePin={() => router.push({ pathname: "/pins/new", params: { contentId: libraryItem?.content_id ?? params.id } })}
              onOpenPins={() => router.push({ pathname: "/content/[id]/pins", params: { id: libraryItem?.content_id ?? params.id, ...(libraryItem ? { libraryItemId: libraryItem.library_item_id } : {}), ...(params.season ? { season: params.season } : {}) } })}
              onOpenList={openLibraryList} /> : null}
            {watchAction ? <WatchNowButton label={watchAction.label} icon={watchAction.kind === "laftel" ? "search" : "play"} onPress={openWatchPlatform} /> : null}
            {(params.source || dbDetailSource) && !sectionsHeld ? <ReadRetryButton subject="작품 정보" isFetching={externalDetail.isFetching} onPress={() => void refreshContentInformation()} disableWhileFetching style={{ alignSelf: "flex-start" }} /> : null}
          </ContentDetailHero>
          {sectionsHeld ? (
            <LoadingSkeleton accessibilityLabel="작품 상세를 불러오는 중이에요." count={2} variant="content-card" />
          ) : (
            <View onLayout={event => setColumnsY(event.nativeEvent.layout.y)} style={{ flexDirection: layout.columns === 2 ? "row" : "column", alignItems: layout.columns === 2 ? "flex-start" : "stretch", gap: layout.gap }}>
              <View style={{ width: layout.mainWidth, gap: layout.gap }}>{sections.main.map(renderSection)}</View>
              {sections.side.length ? <View style={{ width: layout.sideWidth, gap: layout.gap }}>{sections.side.map(renderSection)}</View> : null}
            </View>
          )}
        </View>
      </ScrollView>
      {poster ? <PosterViewer poster={poster} onClose={closePoster} /> : null}
    </KeyboardAvoidingView>
  );
}

function normalizeContentTypeFromCast(
  contentType: SearchResult["content_type"],
  cast: CastMember[]
): SearchResult["content_type"] {
  if (contentType === "movie" || contentType === "anime") return contentType;

  const voiceCastCount = cast.filter((member) => /\bvoice\b/i.test(member.character ?? "")).length;
  if (voiceCastCount >= 2) return "anime";

  return contentType;
}
