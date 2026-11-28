import { useIsFocused } from "@react-navigation/native";
import { EXTENDED_FEATURES_ENABLED, MANUAL_CONTENT_ENABLED, SHARE_FEATURES_ENABLED } from "@/constants/features";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useModalFocus } from "@/hooks/useModalFocus";
import { KeyboardAvoidingView, Platform ,
  Modal,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  useWindowDimensions,
  View
} from "react-native";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Ionicons } from "@expo/vector-icons";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useNetworkState } from "expo-network";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { GenreFilterChips } from "@/components/common/GenreFilterChips";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { YearSelect } from "@/components/common/YearSelect";
import { ContentCard } from "@/components/content/ContentCard";
import { ContentGalleryCard } from "@/components/content/ContentGalleryCard";
import { EpisodeProgressCard } from "@/components/content/EpisodeProgressCard";
import { LibraryFilterBottomSheet } from "@/components/library/LibraryFilterBottomSheet";
import { LibraryStatusFilter as LibraryStatusFilterBar } from "@/components/library/LibraryStatusFilter";
import { normalizeWatchStatuses, WATCH_STATUS_LABEL } from "@/constants/status";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useLibrary, useUpdateLibraryManualProgress, useUpdateLibraryStatuses } from "@/hooks/useLibrary";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { useHydrated } from "@/hooks/useHydrated";
import { useLibraryRouteParams } from "@/hooks/useLibraryRouteParams";
import { queryKeys } from "@/lib/query";
import { buildLibraryShareUrl, createLibraryShare, getLibraryShareOrigin, LIBRARY_SHARE_LINKS_AVAILABLE, shareLibraryUrl } from "@/services/libraryShare";
import { useLibraryUiStore } from "@/stores/libraryUiStore";
import { useAuthStore } from "@/stores/authStore";
import { useAppUIStore } from "@/stores/appUIStore";
import { getSavedListPosition } from "@/stores/listScrollStore";
import { useListScrollRestoration } from "@/hooks/useListScrollRestoration";
import { getLibraryDeparture, rememberLibraryDeparture, retireLibraryDepartures } from "@/stores/librarySearchReturnStore";
import { useLibrarySearchReturn } from "@/hooks/useLibrarySearchReturn";
import type { LibraryListItem, LibraryStatusFilter, WatchStatus } from "@/types/library";
import { LIBRARY_RECENT_WATCHED_HELP, LIBRARY_SORT_OPTIONS, type LibrarySortOrder } from "@/utils/librarySort";
import { progressDraftWatchedThrough } from "@/utils/contentDetailView";
import { ALL_GENRE_FILTER } from "@/utils/genre";
import { getHomeLayout, HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import {
  CONTENT_TYPE_FILTERS,
  CONTENT_TYPE_LABELS,
  DEFAULT_LIBRARY_SHEET_FILTERS,
  createLibraryShareTitle,
  filterLibraryItems,
  parseGenreFilters,
  RATING_FILTERS,
  STATUS_FILTERS,
  type ContentTypeFilter,
  type LibrarySheetFilterState,
  type RatingFilter
} from "@/utils/libraryFilters";
import { createLibraryRouteParams, parseLibraryRouteParams } from "@/utils/libraryRouteParams";
import { getLibraryResponsiveLayout } from "@/utils/libraryResponsive";
import { LIBRARY_SHARE_MANAGEMENT_COPY } from "@/utils/libraryShareManagement";
import { getProgressStatusSuggestion } from "@/utils/progressStatusSuggestion";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { ERROR_COPY } from "@/utils/errorCopy";
import { selectionAriaProps } from "@/utils/selectionAria";
import { PIN_LIST_OFFLINE_MESSAGE } from "@/utils/pinListReadState";

const PRIMARY_WATCH_STATUS_SET = new Set<WatchStatus>(["wishlist", "watching", "dropped", "completed"]);

type ShareFeedback =
  | { status: "loading"; message: string; url?: undefined }
  | { status: "success"; message: string; url: string }
  | { status: "error"; message: string; url?: undefined };

export default function LibraryRoute() {
  const userId = useAuthStore(state => state.user?.id);
  return <LibraryScreen key={userId ?? "anonymous"} />;
}

function LibraryScreen() {
  const addToast = useAppUIStore((state) => state.addToast);
  const queryClient = useQueryClient();
  const params = useLibraryRouteParams();
  const hydrated = useHydrated();
  const focused = useIsFocused();
  const userId = useAuthStore(state => state.user?.id);
  const authLoading = useAuthStore(state => state.isLoading);
  const departure = useMemo(() => hydrated && !authLoading
    ? getLibraryDeparture(userId, params.libraryReturn) : null,
  [hydrated, authLoading, userId, params.libraryReturn]);
  const foreignOwner = Boolean(params.libraryOwner && params.libraryOwner !== userId);
  const invalidReturn = Boolean(params.libraryReturn && !departure);
  const routeState = parseLibraryRouteParams(hydrated && !authLoading && !foreignOwner && !invalidReturn ? params : {});
  const [statusFilter, setStatusFilter] = useState<LibraryStatusFilter>(routeState.statusFilter);
  const [contentTypeFilter, setContentTypeFilter] = useState<ContentTypeFilter>(routeState.contentTypeFilter);
  const [genreFilter, setGenreFilter] = useState(routeState.genreFilter);
  const [ratingFilter, setRatingFilter] = useState<RatingFilter>(routeState.ratingFilter);
  const [searchQuery, setSearchQuery] = useState(routeState.searchQuery);
  const [year, setYear] = useState(routeState.year);
  const [sortOrder, setSortOrder] = useState<LibrarySortOrder>(routeState.sortOrder);
  const [showFilters, setShowFilters] = useState(false);
  const [visibleItemCount, setVisibleItemCount] = useState(0);
  const [isSharing, setIsSharing] = useState(false);
  const [shareFeedback, setShareFeedback] = useState<ShareFeedback | null>(null);
  const [editingProgressItemId, setEditingProgressItemId] = useState<string | null>(null);
  const listRef = useRef<FlashListRef<LibraryListItem>>(null);
  const searchInputRef = useRef<TextInput>(null);
  const filterButtonRef = useRef<View>(null);
  const loadMoreQueuedRef = useRef(false);
  const viewMode = useLibraryUiStore((state) => state.viewMode);
  const setViewMode = useLibraryUiStore((state) => state.setViewMode);
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const width = hydrated ? windowWidth : 0;
  const galleryLayoutKey = `${width}:${fontScale}`;
  const [galleryBody, setGalleryBody] = useState({ key: galleryLayoutKey, height: 0 });
  const galleryBodyMinHeight = galleryBody.key === galleryLayoutKey ? galleryBody.height : 0;
  const measureGalleryBody = useCallback((height: number) => {
    setGalleryBody((current) => {
      const previousHeight = current.key === galleryLayoutKey ? current.height : 0;
      return height > previousHeight ? { key: galleryLayoutKey, height } : current;
    });
  }, [galleryLayoutKey]);
  const layout = getHomeLayout(width);
  const { galleryColumns, isDesktop, isMobile } = getLibraryResponsiveLayout(width);
  const library = useLibrary(statusFilter);
  const hasLibraryData = library.data !== undefined;
  const libraryQueryKey = useMemo(() => queryKeys.library.byStatus(userId ?? "anonymous", "all"), [userId]);
  const libraryQuery = queryClient.getQueryCache().find({ queryKey: libraryQueryKey, exact: true });
  const recoveryScope = useMemo(() => ({ owner: userId ?? null, query: libraryQuery }), [userId, libraryQuery]);
  const readScope = useMemo(() => ({ recovery: recoveryScope, focused }), [recoveryScope, focused]);
  const currentReadScope = useRef(readScope);
  currentReadScope.current = readScope;
  const readOperation = useRef<{ scope: typeof readScope; token: symbol } | null>(null);
  const [recoveredScope, setRecoveredScope] = useState<typeof recoveryScope | null>(null);
  const mounted = useRef(false);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (library.isError) setRecoveredScope(recoveryScope);
  }, [library.isError, recoveryScope]);
  const retryLibraryRead = async () => {
    const auth = useAuthStore.getState();
    if (!mounted.current || currentReadScope.current !== readScope || !readScope.focused ||
        !recoveryScope.owner || auth.isLoading || auth.user?.id !== recoveryScope.owner ||
        !recoveryScope.query || queryClient.getQueryCache().find({ queryKey: libraryQueryKey, exact: true }) !== recoveryScope.query ||
        library.isFetching || readOperation.current?.scope === readScope) return;
    const operation = { scope: readScope, token: Symbol("library-read") };
    readOperation.current = operation;
    setRecoveredScope(recoveryScope);
    try { await library.refetch({ cancelRefetch: false }); }
    finally { if (readOperation.current === operation) readOperation.current = null; }
  };
  const showReadRecovery = library.isError || recoveredScope === recoveryScope;
  const pullToRefresh = usePullToRefresh([library.refetch]);
  const updateManualProgress = useUpdateLibraryManualProgress();
  const updateStatuses = useUpdateLibraryStatuses();
  const networkState = useNetworkState();
  const router = useRouter();
  const filters = useMemo(
    () => ({
      statusFilter,
      contentTypeFilter,
      genreFilter,
      ratingFilter,
      searchQuery,
      year,
      sortOrder
    }),
    [contentTypeFilter, genreFilter, ratingFilter, searchQuery, sortOrder, statusFilter, year]
  );
  const advancedFilterCount =
    (isMobile && contentTypeFilter !== "all" ? 1 : 0) +
    parseGenreFilters(genreFilter).length +
    [ratingFilter !== "all", Boolean(year), sortOrder !== "latest"].filter(Boolean).length;
  const isGallery = viewMode === "gallery";
  const pageSize = isGallery ? galleryColumns * 2 : 4;
  const makeScrollScope = useCallback(
    (nextFilters: typeof filters) => JSON.stringify(["library", userId, nextFilters, viewMode, pageSize, fontScale]),
    [fontScale, pageSize, userId, viewMode]
  );
  const scrollScope = makeScrollScope(filters);
  const genreOptions = useMemo(
    () => (library.data ?? []).flatMap((item) => item.genres),
    [library.data]
  );
  const filteredItems = useMemo(
    () => filterLibraryItems(library.data ?? [], filters),
    [filters, library.data]
  );
  const libraryRouteParams = useMemo(
    () => createLibraryRouteParams(filters, viewMode),
    [filters, viewMode]
  );
  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleItemCount),
    [filteredItems, visibleItemCount]
  );
  const visibleItemEnd = Math.min(visibleItemCount, filteredItems.length);
  const navigationReady = hydrated && !authLoading && Boolean(userId) && !foreignOwner && !invalidReturn &&
    JSON.stringify(libraryRouteParams) === JSON.stringify(createLibraryRouteParams(routeState, routeState.viewMode ?? viewMode));
  const departureRestore = useMemo(() => departure && typeof params.libraryReturn === "string"
    ? { id: params.libraryReturn, snapshot: departure.snapshot } : null, [departure, params.libraryReturn]);
  const scrollRestoration = useListScrollRestoration(scrollScope, listRef, visibleItems.length);
  const searchReturn = useLibrarySearchReturn({
    accountId: userId,
    enabled: navigationReady,
    restore: departureRestore,
    context: makeScrollScope({ ...filters, searchQuery: "" }),
    scope: scrollScope,
    query: searchQuery,
    items: filteredItems,
    visibleCount: visibleItems.length,
    ready: hasLibraryData && !library.isFetching,
    minimumCount: pageSize,
    listRef,
    reveal: setVisibleItemCount,
    interrupt: scrollRestoration.onScrollBeginDrag
  });
  const { prepare: prepareSearchReturn, invalidate: invalidateSearchReturn } = searchReturn;
  useEffect(() => {
    if (!navigationReady || !focused) return;
    // Browser history listeners and navigator focus commit independently.
    if (Platform.OS === "web" && window.location.pathname !== "/library") return;
    // A completed return is not evidence for a later pasted/replayed detail URL.
    retireLibraryDepartures();
    if (params.libraryReturn) router.setParams({ libraryReturn: undefined });
  }, [navigationReady, focused, params.libraryReturn, router]);
  const openContent = (item: LibraryListItem) => {
    const snapshot = searchReturn.capture();
    const token = userId && snapshot ? rememberLibraryDeparture(userId, {
      contentId: item.content_id, params: libraryRouteParams, snapshot
    }) : null;
    router.push({ pathname: "/content/[id]", params: {
      id: item.content_id, libraryItemId: item.library_item_id,
      ...(item.season_number != null ? { season: String(item.season_number) } : {}),
      ...libraryRouteParams, ...(token ? { libraryReturn: token } : {})
    } });
  };
  const hasMoreItems = visibleItemEnd < filteredItems.length;
  const hasSearchQuery = Boolean(searchQuery.trim());
  const hasResultFilter =
    statusFilter !== "all" ||
    contentTypeFilter !== "all" ||
    genreFilter !== ALL_GENRE_FILTER ||
    ratingFilter !== "all" ||
    hasSearchQuery ||
    Boolean(year);
  const hasActiveFilter = hasResultFilter || sortOrder !== "latest";
  const editingProgressItem = library.data?.find(
    (item) => item.library_item_id === editingProgressItemId
  );

  const openProgressEditor = (item: LibraryListItem) => {
    setEditingProgressItemId(item.library_item_id);
  };

  const insets = useSafeAreaInsets();
  const progressFocus = useModalFocus(Boolean(editingProgressItem));
  const closeProgressEditor = () => {
    if (!updateManualProgress.isPending) setEditingProgressItemId(null);
  };

  const saveProgress = (
    progress: { seasonNumber: number | null; episodeNumber: number } | null
  ) => {
    if (!editingProgressItem) return;
    const item = editingProgressItem;
    updateManualProgress.mutate(
      { libraryItemId: item.library_item_id, progress },
      {
        onSuccess: () => {
          setEditingProgressItemId(null);
          if (!progress) return;
          const watchedThrough = progressDraftWatchedThrough(item, progress);
          const suggestion = getProgressStatusSuggestion({
            statuses: item.statuses,
            absoluteWatchedThrough: watchedThrough,
            totalEpisodes: item.episode_count
          });
          const updateSuggestedStatus = (status: WatchStatus) => {
            const statuses = normalizeWatchStatuses([
              status,
              ...item.statuses.filter((current) => !PRIMARY_WATCH_STATUS_SET.has(current))
            ]);
            updateStatuses.mutate(
              { libraryItemId: item.library_item_id, statuses },
              { onError: (error) => addToast(userFacingErrorMessage(error, "상태를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요."), "error") }
            );
          };

          if (suggestion === "mark_completed") {
            addToast("모든 화를 봤어요. 완료로 표시할까요?", "info", {
              actionLabel: "완료로 표시",
              onAction: () => updateSuggestedStatus("completed"),
              durationMs: 8000
            });
          } else if (suggestion === "mark_watching") {
            addToast("시청을 시작했어요. 보는 중으로 바꿀까요?", "info", {
              actionLabel: "보는 중으로 변경",
              onAction: () => updateSuggestedStatus("watching"),
              durationMs: 8000
            });
          }
        },
        onError: (error) => addToast(userFacingErrorMessage(error, "시청 진행을 저장하지 못했어요. 잠시 후 다시 시도해 주세요."), "error")
      }
    );
  };

  useEffect(() => {
    if (!hydrated || authLoading || !userId) return;
    if (foreignOwner || invalidReturn) {
      router.setParams({ ...createLibraryRouteParams(parseLibraryRouteParams({})),
        q: undefined, year: undefined, libraryReturn: undefined, libraryOwner: userId });
    } else if (params.libraryOwner !== userId) router.setParams({ libraryOwner: userId });
  }, [hydrated, authLoading, userId, foreignOwner, invalidReturn, params.libraryOwner, router]);

  useEffect(() => {
    setStatusFilter(routeState.statusFilter);
    setContentTypeFilter(routeState.contentTypeFilter);
    setGenreFilter(routeState.genreFilter);
    setRatingFilter(routeState.ratingFilter);
    setSearchQuery(routeState.searchQuery);
    setYear(routeState.year);
    setSortOrder(routeState.sortOrder);
    if (routeState.viewMode) setViewMode(routeState.viewMode);
  }, [
    routeState.contentTypeFilter,
    routeState.genreFilter,
    routeState.ratingFilter,
    routeState.searchQuery,
    routeState.sortOrder,
    routeState.statusFilter,
    routeState.viewMode,
    routeState.year,
    setViewMode
  ]);

  useEffect(() => {
    setVisibleItemCount(Math.max(pageSize, getSavedListPosition(scrollScope).itemCount));
  }, [pageSize, scrollScope]);

  useEffect(() => {
    if (editingProgressItemId && library.data && !editingProgressItem) {
      setEditingProgressItemId(null);
    }
  }, [editingProgressItem, editingProgressItemId, library.data]);

  const loadMoreItems = useCallback(() => {
    if (loadMoreQueuedRef.current) return;
    if (!hasMoreItems) return;
    loadMoreQueuedRef.current = true;
    requestAnimationFrame(() => {
      setVisibleItemCount((count) => Math.min(count + pageSize, filteredItems.length));
      loadMoreQueuedRef.current = false;
    });
  }, [filteredItems.length, hasMoreItems, pageSize]);

  const commitFilters = useCallback(
    (patch: Partial<typeof filters>) => {
      const next = { ...filters, ...patch };
      if (!next.searchQuery.trim()) next.searchQuery = "";
      prepareSearchReturn({
        context: makeScrollScope({ ...next, searchQuery: "" }),
        scope: makeScrollScope(next),
        query: next.searchQuery
      });
      setStatusFilter(next.statusFilter);
      setContentTypeFilter(next.contentTypeFilter);
      setGenreFilter(next.genreFilter);
      setRatingFilter(next.ratingFilter);
      setSearchQuery(next.searchQuery);
      setYear(next.year);
      setSortOrder(next.sortOrder);
      router.setParams({
        ...createLibraryRouteParams(next, viewMode),
        libraryOwner: userId, libraryReturn: undefined,
        q: next.searchQuery.trim() || undefined,
        year: next.year.trim() || undefined
      });
    },
    [filters, makeScrollScope, prepareSearchReturn, router, userId, viewMode]
  );

  const changeViewMode = useCallback(
    (nextViewMode: "detail" | "gallery") => {
      invalidateSearchReturn();
      setViewMode(nextViewMode);
      router.setParams({ view: nextViewMode, libraryReturn: undefined });
    },
    [invalidateSearchReturn, router, setViewMode]
  );

  const resetFilters = useCallback(() => {
    commitFilters({ ...DEFAULT_LIBRARY_SHEET_FILTERS, searchQuery: "" });
  }, [commitFilters]);

  const clearSearch = () => {
    commitFilters({ searchQuery: "" });
    searchInputRef.current?.focus();
  };

  const openLibraryImport = useCallback(() => {
    setShowFilters(false);
    router.push("/library/import");
  }, [router]);

  const restoreFilterButtonFocus = useCallback(() => {
    (filterButtonRef.current as unknown as { focus?: () => void } | null)?.focus?.();
  }, []);

  const closeMobileFilters = useCallback(() => {
    setShowFilters(false);
    setTimeout(restoreFilterButtonFocus, 0);
  }, [restoreFilterButtonFocus]);

  const applySheetFilters = useCallback(
    (next: LibrarySheetFilterState) => {
      commitFilters(next);
      closeMobileFilters();
    },
    [closeMobileFilters, commitFilters]
  );

  const shareCurrentView = async () => {
    const shareSortOrder = filters.sortOrder;
    if (shareSortOrder === "recently_watched") {
      setShareFeedback({ status: "error", message: "현재 공유는 최신순과 오래된순만 지원해요. 정렬을 바꾼 뒤 공유해 주세요." });
      return;
    }
    if (!filteredItems.length) {
      setShareFeedback({ status: "error", message: "현재 필터 조건에 맞는 공유할 작품이 없습니다." });
      return;
    }

    setIsSharing(true);
    setShareFeedback({ status: "loading", message: "공유 링크를 생성하고 있습니다." });
    try {
      const title = createLibraryShareTitle(filters);
      getLibraryShareOrigin();
      const share = await withTimeout(
        createLibraryShare({
          title,
          filters: { ...filters, sortOrder: shareSortOrder },
          libraryItemIds: filteredItems.map((item) => item.library_item_id)
        }).then((created) => {
          if (userId) void queryClient.invalidateQueries({ queryKey: queryKeys.libraryShares.mine(userId) });
          return created;
        }),
        15000,
        "공유 링크 생성 요청이 지연되고 있습니다. 잠시 후 다시 시도해 주세요."
      );
      const url = buildLibraryShareUrl(share.id);
      setShareFeedback({ status: "success", message: "공유 링크를 생성했습니다.", url });

      try {
        const delivery = await shareLibraryUrl({ title, url });
        const message =
          delivery === "shared"
            ? "공유 앱으로 보낼 준비를 마쳤습니다."
            : delivery === "copied"
              ? "공유 링크를 생성하고 클립보드에 복사했습니다."
              : "공유 링크를 생성했습니다.";
        setShareFeedback({
          status: "success",
          message,
          url
        });
      } catch {
        setShareFeedback({
          status: "success",
          message: "공유 링크를 만들었지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요.",
          url
        });
      }
    } catch (error) {
      const message = userFacingErrorMessage(error, ERROR_COPY.shareCreate);
      setShareFeedback({ status: "error", message });
    } finally {
      setIsSharing(false);
    }
  };

  const emptyState = hasSearchQuery ? {
    title: "검색 결과가 없어요",
    description: "다른 검색어를 입력하거나 검색어를 지워 보세요.",
    actionLabel: "검색어 없이 보기",
    onAction: clearSearch
  } : hasResultFilter ? {
    title: "조건에 맞는 작품이 없어요",
    description: "선택한 조건에 맞는 작품이 없습니다.",
    actionLabel: "필터 초기화",
    onAction: resetFilters
  } : {
    title: "라이브러리가 비어 있어요",
    description: "검색에서 작품을 추가하면 라이브러리가 채워집니다.",
    actionLabel: "작품 검색하기",
    onAction: () => router.push("/search")
  };

  return (
    <View style={styles.container}>
      <View style={[styles.page, { paddingHorizontal: layout.gutter }]}>
      <View style={[styles.pageHeader, { paddingTop: insets.top + spacing.md }]}>
        <View style={styles.pageTitleRow}>
          <Text accessibilityRole="header" numberOfLines={1} style={styles.pageTitle}>라이브러리</Text>
          {showReadRecovery ? <Pressable accessibilityRole="button" accessibilityLabel="라이브러리 다시 불러오기"
            accessibilityHint={library.isError ? hasLibraryData
              ? "최신 라이브러리를 불러오지 못했어요. 이전에 불러온 작품을 표시해요."
              : "라이브러리를 불러오지 못했어요. 다시 시도해 주세요." : undefined}
            aria-busy={library.isFetching} onPress={() => void retryLibraryRead()}
            style={[styles.readRecoveryButton, library.isFetching ? { opacity: 0.6 } : null]}>
            <Text accessibilityLiveRegion="polite" numberOfLines={1} style={[styles.readRecoveryText, library.isError ? { color: colors.warning } : null]}>
              {library.isFetching ? "불러오는 중…" : library.isError ? "갱신실패·재시도" : "다시 불러오기"}
            </Text>
          </Pressable> : null}
        </View>
        {MANUAL_CONTENT_ENABLED ? <Pressable accessibilityRole="button" accessibilityLabel="직접 등록 작품"
          onPress={() => router.push("/library/manual")}
          style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", paddingVertical: spacing.sm, opacity: pressed ? 0.72 : 1 })}>
          <Text style={{ ...typography.label, color: colors.primary }}>직접 등록 작품</Text>
        </Pressable> : null}
      </View>
      <View style={styles.filterSection}>
        <View style={styles.searchField}>
          <Ionicons accessible={false} aria-hidden color={colors.textMuted} name="search" size={18} />
          <TextInput
            ref={searchInputRef}
            accessibilityLabel="라이브러리 검색"
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={(value) => commitFilters({ searchQuery: value })}
            onSubmitEditing={() => searchInputRef.current?.blur()}
            placeholder="작품명, 감독·작가, 출연자 검색"
            placeholderTextColor={colors.textMuted}
            returnKeyType="search"
            style={styles.searchInput}
            value={searchQuery}
          />
          {searchQuery.length > 0 && (
            <Pressable
              accessibilityLabel="검색어 지우기"
              accessibilityRole="button"
              onPress={clearSearch}
              style={({ pressed }) => [styles.clearSearch, pressed && styles.clearSearchPressed]}
            >
              <Ionicons accessible={false} aria-hidden color={colors.textMuted} name="close-circle" size={20} />
            </Pressable>
          )}
        </View>
        {isMobile ? (
          <>
            <LibraryStatusFilterBar compact onChange={(value) => commitFilters({ statusFilter: value })} value={statusFilter} />
            <View style={styles.mobileToolRow}>
              <View style={styles.mobileToolGroup}>
                {SHARE_FEATURES_ENABLED && LIBRARY_SHARE_LINKS_AVAILABLE ? (<Pressable
                  accessibilityLabel={isSharing ? "공유 중" : "라이브러리 공유"}
                  accessibilityRole="button"
                  disabled={isSharing || library.isLoading}
                  onPress={shareCurrentView}
                  style={[styles.mobileIconButton, isSharing || library.isLoading ? styles.toolButtonDisabled : null]}
                >
                  <Ionicons color={colors.textMuted} name="share-social-outline" size={19} />
                </Pressable>) : null}
                <Pressable
                  accessibilityLabel="필터 초기화"
                  accessibilityRole="button"
                  disabled={!hasActiveFilter}
                  onPress={resetFilters}
                  style={[styles.mobileIconButton, !hasActiveFilter ? styles.toolButtonDisabled : null]}
                >
                  <Ionicons color={colors.textMuted} name="refresh-outline" size={20} />
                </Pressable>
              </View>
              <View style={styles.mobileToolGroup}>
                {[
                  { label: "자세히 보기", value: "detail" as const, icon: "list-outline" as const },
                  { label: "갤러리 보기", value: "gallery" as const, icon: "grid-outline" as const }
                ].map((item) => {
                  const selected = item.value === viewMode;
                  return (
                    <Pressable
                      accessibilityLabel={item.label}
                      accessibilityRole="button"
                      {...selectionAriaProps("button", selected, Platform.OS)}
                      key={item.value}
                      onPress={() => changeViewMode(item.value)}
                      style={[styles.mobileIconButton, selected ? styles.filterSelected : null]}
                    >
                      <Ionicons color={selected ? colors.surface : colors.textMuted} name={item.icon} size={19} />
                    </Pressable>
                  );
                })}
                <Pressable
                  accessibilityRole="button"
                  aria-expanded={showFilters}
                  ref={filterButtonRef}
                  onPress={() => setShowFilters(true)}
                  style={[styles.mobileFilterButton, advancedFilterCount > 0 ? styles.filterSelected : null]}
                >
                  <Ionicons
                    color={advancedFilterCount > 0 ? colors.surface : colors.textMuted}
                    name="options-outline"
                    size={18}
                  />
                  <Text style={[styles.filterText, advancedFilterCount > 0 ? styles.filterTextSelected : null]}>
                    {advancedFilterCount > 0 ? `필터 ${advancedFilterCount}` : "필터"}
                  </Text>
                </Pressable>
              </View>
            </View>
          </>
        ) : (
        <View style={[styles.quickBar, !isDesktop ? styles.quickBarTablet : null]}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.primaryFiltersScroll}
            contentContainerStyle={styles.primaryFilters}
          >
            <View
              accessibilityLabel="시청 상태"
              style={styles.filterGroupIcon}
            >
              <Ionicons color={colors.textMuted} name="eye-outline" size={15} />
            </View>
            {STATUS_FILTERS.map((item) => {
              const selected = item === statusFilter;
              return (
                <Pressable
                  accessibilityRole="button"
                  {...selectionAriaProps("button", selected, Platform.OS)}
                  key={item}
                  onPress={() => commitFilters({ statusFilter: item })}
                  style={[styles.filter, selected && styles.filterSelected]}
                >
                  <Text style={[styles.filterText, selected && styles.filterTextSelected]}>
                    {item === "all" ? "전체" : WATCH_STATUS_LABEL[item]}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.toolGroup}>
            {SHARE_FEATURES_ENABLED && LIBRARY_SHARE_LINKS_AVAILABLE ? (<Pressable
              accessibilityRole="button"
              disabled={isSharing || library.isLoading}
              onPress={shareCurrentView}
              style={[styles.toolButton, isSharing || library.isLoading ? styles.toolButtonDisabled : null]}
            >
              <Ionicons color={colors.textMuted} name="share-social-outline" size={16} />
              <Text style={styles.filterText}>{isSharing ? "공유 중" : "공유"}</Text>
            </Pressable>) : null}

            {[
              { label: "자세히", value: "detail" as const, icon: "list-outline" as const },
              { label: "갤러리", value: "gallery" as const, icon: "grid-outline" as const }
            ].map((item) => {
              const selected = item.value === viewMode;
              return (
                <Pressable
                  accessibilityRole="button"
                  {...selectionAriaProps("button", selected, Platform.OS)}
                  key={item.value}
                  onPress={() => changeViewMode(item.value)}
                  style={[styles.toolButton, selected && styles.filterSelected]}
                >
                  <Ionicons
                    color={selected ? colors.surface : colors.textMuted}
                    name={item.icon}
                    size={16}
                  />
                  <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
                </Pressable>
              );
            })}

            <Pressable
              accessibilityRole="button"
              aria-expanded={showFilters}
              onPress={() => setShowFilters((current) => !current)}
              style={[
                styles.toolButton,
                (showFilters || advancedFilterCount > 0) && styles.filterSelected
              ]}
            >
              <Ionicons
                color={showFilters || advancedFilterCount > 0 ? colors.surface : colors.textMuted}
                name="options-outline"
                size={16}
              />
              <Text
                style={[
                  styles.filterText,
                  (showFilters || advancedFilterCount > 0) && styles.filterTextSelected
                ]}
              >
                {advancedFilterCount > 0 ? `필터 ${advancedFilterCount}` : "필터"}
              </Text>
            </Pressable>

            <Pressable
              accessibilityLabel="필터 초기화"
              accessibilityRole="button"
              disabled={!hasActiveFilter}
              onPress={resetFilters}
              style={[styles.toolButton, !hasActiveFilter ? styles.toolButtonDisabled : null]}
            >
              <Ionicons color={colors.textMuted} name="refresh-outline" size={17} />
              <Text style={styles.filterText}>초기화</Text>
            </Pressable>
          </View>
        </View>
        )}

        {!isMobile ? (
          <View style={styles.contentTypeBand}>
            <View style={styles.contentTypeLabel}>
              <Ionicons color={colors.text} name="albums-outline" size={17} />
              <Text style={styles.contentTypeLabelText}>작품 유형</Text>
            </View>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.contentTypeFilters}
              style={styles.contentTypeScroll}
            >
              {CONTENT_TYPE_FILTERS.map((item) => {
                const selected = item === contentTypeFilter;
                return (
                  <Pressable
                    accessibilityRole="button"
                    {...selectionAriaProps("button", selected, Platform.OS)}
                    key={item}
                    onPress={() => commitFilters({ contentTypeFilter: item })}
                    style={[styles.contentTypeFilter, selected && styles.filterSelected]}
                  >
                    <Text style={[styles.contentTypeFilterText, selected && styles.filterTextSelected]}>
                      {CONTENT_TYPE_LABELS[item]}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}

        {showFilters && !isMobile ? (
          <View style={styles.advancedFilters}>
            <View style={styles.advancedFilterHeader}>
              <Text style={styles.advancedFilterTitle}>상세 필터</Text>
              {EXTENDED_FEATURES_ENABLED ? (<Pressable accessibilityRole="button" onPress={openLibraryImport} style={styles.toolButton}>
                <Ionicons color={colors.textMuted} name="cloud-upload-outline" size={17} />
                <Text style={styles.filterText}>엑셀 업로드</Text>
              </Pressable>) : null}
            </View>
            <View style={styles.dateRow}>
              <YearSelect onChange={(value) => commitFilters({ year: value })} value={year} />
              {LIBRARY_SORT_OPTIONS.map((item) => {
                const selected = item.value === sortOrder;
                return (
                  <Pressable
                    accessibilityRole="button"
                    key={item.value}
                    {...selectionAriaProps("button", selected, Platform.OS)}
                    onPress={() => commitFilters({ sortOrder: item.value })}
                    style={[styles.filter, styles.sortButton, selected && styles.filterSelected]}
                  >
                    <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{item.label}</Text>
                  </Pressable>
                );
              })}
            </View>
            {sortOrder === "recently_watched" ? <Text style={styles.sortHelp}>{LIBRARY_RECENT_WATCHED_HELP}</Text> : null}
            <GenreFilterChips
              genres={genreOptions}
              multiple
              onChange={(value) => commitFilters({ genreFilter: value })}
              value={genreFilter}
            />
            <View style={styles.ratingFilterGroup}>
              <Text style={styles.ratingFilterLabel}>추천점수</Text>
              <View style={styles.ratingFilterChips}>
                <Pressable
                  accessibilityRole="button"
                  {...selectionAriaProps("button", ratingFilter === "all", Platform.OS)}
                  onPress={() => commitFilters({ ratingFilter: "all" })}
                  style={[styles.filter, ratingFilter === "all" && styles.filterSelected]}
                >
                  <Text style={[styles.filterText, ratingFilter === "all" && styles.filterTextSelected]}>전체</Text>
                </Pressable>
                {RATING_FILTERS.map((rating) => {
                  const selected = rating === ratingFilter;
                  return (
                    <Pressable
                      accessibilityRole="button"
                      {...selectionAriaProps("button", selected, Platform.OS)}
                      key={rating}
                      onPress={() => commitFilters({ ratingFilter: rating })}
                      style={[styles.filter, selected && styles.filterSelected]}
                    >
                      <Text style={[styles.filterText, selected && styles.filterTextSelected]}>{rating}/10</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        ) : null}

        {shareFeedback ? (
          <View
            style={[
              styles.shareFeedback,
              shareFeedback.status === "error" ? styles.shareFeedbackError : null,
              shareFeedback.status === "success" ? styles.shareFeedbackSuccess : null
            ]}
          >
            <Text
              selectable
              style={[
                styles.shareFeedbackText,
                shareFeedback.status === "error" ? styles.shareFeedbackTextError : null
              ]}
            >
              {shareFeedback.message}
            </Text>
            {shareFeedback.url ? (
              <>
                <Text selectable numberOfLines={2} style={styles.shareFeedbackUrl}>
                  {shareFeedback.url}
                </Text>
                <Text style={styles.shareHint}>{LIBRARY_SHARE_MANAGEMENT_COPY.createdHint}</Text>
              </>
            ) : null}
          </View>
        ) : null}
      </View>

      {!hasLibraryData && library.isPending && !library.isPaused ? <View style={styles.sharedInset}><LoadingSkeleton /></View> : null}
      {!hasLibraryData && library.isPaused ? <Text accessibilityLiveRegion="polite" style={[typography.body, { color: colors.textMuted }]}>{PIN_LIST_OFFLINE_MESSAGE}</Text> : null}
      {!hasLibraryData && library.isError ? <ErrorState message="라이브러리를 불러오지 못했어요. 다시 시도해 주세요." /> : null}
      {hasLibraryData && !library.isError && !filteredItems.length ? (
        <EmptyState {...emptyState} />
      ) : null}

      {navigationReady ? <FlashList showsVerticalScrollIndicator={false}
        refreshControl={Platform.OS !== "web" ? <RefreshControl refreshing={pullToRefresh.refreshing} onRefresh={pullToRefresh.onRefresh} tintColor={colors.primary} /> : undefined}
        maintainVisibleContentPosition={{ disabled: true }}
        onLoad={() => { scrollRestoration.onLoad(); searchReturn.onLoad(); }}
        onLayout={(event) => { scrollRestoration.onLayout(event); searchReturn.onLayout(event); }}
        onContentSizeChange={(width, height) => {
          scrollRestoration.onContentSizeChange(width, height);
          searchReturn.onContentSizeChange(width, height);
        }}
        onScrollBeginDrag={searchReturn.onScrollBeginDrag}
        onScroll={(event) => { if (searchReturn.canSaveScroll()) scrollRestoration.onScroll(event); }}
        scrollEventThrottle={16}
        ItemSeparatorComponent={isGallery ? undefined : () => <View style={{ height: spacing.md }} />}
        ListFooterComponent={
          filteredItems.length > pageSize ? (
            <InfiniteScrollFooter
              hasMoreItems={hasMoreItems}
              visibleItemEnd={visibleItemEnd}
              totalItems={filteredItems.length}
            />
          ) : null
        }
        contentContainerStyle={styles.listContent}
        style={{ marginHorizontal: -(isGallery ? spacing.sm : spacing.lg) }}
        data={visibleItems}
        extraData={galleryBodyMinHeight}
        key={scrollScope}
        keyExtractor={(item) => item.library_item_id}
        numColumns={isGallery ? galleryColumns : 1}
        onEndReached={loadMoreItems}
        onEndReachedThreshold={0.6}
        ref={listRef}
        renderItem={({ item }) => (
          isGallery ? (
            <ContentGalleryCard
              bodyMinHeight={galleryBodyMinHeight}
              onBodyHeight={measureGalleryBody}
              item={item}
              onOpenEpisodes={() =>
                router.push({
                  pathname: "/content/[id]/episodes",
                  params: { id: item.content_id, libraryItemId: item.library_item_id, ...(item.season_number != null ? { season: String(item.season_number) } : {}) }
                })
              }
              onOpenProgressSetting={() => openProgressEditor(item)}
              onPress={() => openContent(item)}
            />
          ) : (
            <ContentCard
              item={item}
              onOpenEpisodes={() =>
                router.push({
                  pathname: "/content/[id]/episodes",
                  params: { id: item.content_id, libraryItemId: item.library_item_id, ...(item.season_number != null ? { season: String(item.season_number) } : {}) }
                })
              }
              onOpenProgressSetting={() => openProgressEditor(item)}
              onPress={() => openContent(item)}
            />
          )
        )}
      /> : null}
      </View>
      {isMobile ? (
        <LibraryFilterBottomSheet
          filters={filters}
          genreOptions={genreOptions}
          onApply={applySheetFilters}
          onClose={closeMobileFilters}
          onClosed={restoreFilterButtonFocus}
          onOpenImport={openLibraryImport}
          visible={showFilters}
        />
      ) : null}
      <Modal
        animationType="fade"
        onRequestClose={closeProgressEditor}
        transparent
        onShow={progressFocus.focusFirst}
        visible={Boolean(editingProgressItem)}
      >
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.progressModalBackdrop}>
          <View ref={progressFocus.panelRef} role="dialog" aria-modal accessibilityLabel="시청 위치 편집" accessibilityViewIsModal style={[styles.progressModalPanel, { paddingBottom: insets.bottom }]}>
            <View style={styles.progressModalHeader}>
              <View style={styles.progressModalTitleBox}>
                <Text numberOfLines={1} style={styles.progressModalTitle}>
                  {editingProgressItem?.title_primary ?? "시청 진행"}
                </Text>
                <Text style={styles.progressModalSubtitle}>시청 위치 바로 수정</Text>
              </View>
              <Pressable
                ref={progressFocus.firstRef}
                accessibilityLabel="시청 진행 편집 닫기"
                accessibilityRole="button"
                disabled={updateManualProgress.isPending}
                onPress={closeProgressEditor}
                style={styles.progressModalClose}
              >
                <Ionicons color={colors.text} name="close" size={22} />
              </Pressable>
            </View>
            {editingProgressItem ? (
              <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1 }} contentContainerStyle={styles.progressModalContent}>
                <EpisodeProgressCard
                  isOffline={networkState.isConnected === false || networkState.isInternetReachable === false}
                  isSaving={updateManualProgress.isPending}
                  isUnavailable={!editingProgressItem.manual_progress_available}
                  item={editingProgressItem}
                  onOpenEpisodes={() => {
                    setEditingProgressItemId(null);
                    router.push({
                      pathname: "/content/[id]/episodes",
                      params: { id: editingProgressItem.content_id, libraryItemId: editingProgressItem.library_item_id, ...(editingProgressItem.season_number != null ? { season: String(editingProgressItem.season_number) } : {}) }
                    });
                  }}
                  onSave={saveProgress}
                  totalEpisodes={editingProgressItem.episode_count}
                />
              </ScrollView>
            ) : null}
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function withTimeout<T>(promise: Promise<T>, timeoutMs: number, message: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) => {
      setTimeout(() => reject(new Error(message)), timeoutMs);
    })
  ]);
}

function InfiniteScrollFooter({
  hasMoreItems,
  visibleItemEnd,
  totalItems,
}: {
  hasMoreItems: boolean;
  visibleItemEnd: number;
  totalItems: number;
}) {
  return (
    <View style={styles.infiniteFooter}>
      <Text style={styles.infiniteFooterInfo}>
        1-{visibleItemEnd} / {totalItems}
      </Text>
      {!hasMoreItems ? <Text style={styles.infiniteFooterHint}>전체 표시 완료</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1
  },
  page: {
    alignSelf: "center",
    flex: 1,
    maxWidth: HOME_CONTENT_MAX_WIDTH,
    width: "100%"
  },
  pageHeader: {
    paddingBottom: spacing.xs
  },
  pageTitleRow: {
    alignItems: "center", flexDirection: "row", gap: spacing.sm, minHeight: 44
  },
  pageTitle: {
    ...typography.display,
    color: colors.text, flex: 1, minWidth: 0
  },
  readRecoveryButton: {
    minHeight: 44, minWidth: 44, justifyContent: "center", paddingHorizontal: spacing.sm,
    borderRadius: radius.md, backgroundColor: colors.surfaceMuted
  },
  readRecoveryText: { ...typography.caption, color: colors.textMuted },
  sharedInset: {
    marginHorizontal: -spacing.lg
  },
  listContent: {
    paddingBottom: spacing.xxl
  },
  filterSection: {
    gap: spacing.sm,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    zIndex: 1000
  },
  searchField: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.sm,
    paddingLeft: spacing.md
  },
  searchInput: {
    ...typography.body,
    color: colors.text,
    flex: 1,
    minHeight: 44,
    minWidth: 0,
    paddingRight: spacing.sm
  },
  clearSearch: {
    alignItems: "center",
    borderRadius: radius.pill,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44
  },
  clearSearchPressed: { backgroundColor: colors.surfaceMuted },
  sortButton: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: "center"
  },
  sortHelp: {
    color: colors.textMuted,
    ...typography.caption
  },
  dateRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  quickBar: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    justifyContent: "space-between"
  },
  quickBarTablet: {
    alignItems: "stretch",
    flexDirection: "column"
  },
  mobileToolRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  mobileToolGroup: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm
  },
  mobileIconButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: "center",
    width: 44
  },
  mobileFilterButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.md
  },
  primaryFiltersScroll: {
    flex: 1,
    minWidth: 0
  },
  primaryFilters: {
    alignItems: "center",
    gap: spacing.sm,
    paddingRight: spacing.md
  },
  filterGroupIcon: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    height: 30,
    justifyContent: "center",
    width: 30
  },
  toolGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  toolButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  toolButtonDisabled: {
    opacity: 0.48
  },
  advancedFilters: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.md,
    zIndex: 1000
  },
  advancedFilterHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  advancedFilterTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900"
  },
  contentTypeBand: {
    alignItems: "center",
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.sm
  },
  contentTypeLabel: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    minWidth: 82
  },
  contentTypeLabelText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "900"
  },
  contentTypeScroll: {
    flex: 1,
    minWidth: 0
  },
  contentTypeFilters: {
    alignItems: "center",
    gap: spacing.sm,
    paddingRight: spacing.md
  },
  contentTypeFilter: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: spacing.lg
  },
  contentTypeFilterText: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "800"
  },
  shareFeedback: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  shareFeedbackSuccess: {
    backgroundColor: "#ECFDF5",
    borderColor: "#A7F3D0"
  },
  shareFeedbackError: {
    backgroundColor: "#FEF2F2",
    borderColor: "#FECACA"
  },
  shareFeedbackText: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800"
  },
  shareFeedbackTextError: {
    color: "#B91C1C"
  },
  shareFeedbackUrl: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700"
  },
  shareHint: { ...typography.caption, color: colors.textMuted },
  ratingFilterGroup: {
    gap: spacing.xs
  },
  ratingFilterLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800"
  },
  ratingFilterChips: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  filter: {
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  filterSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  filterText: {
    color: colors.textMuted,
    fontWeight: "700"
  },
  filterTextSelected: {
    color: colors.surface
  },
  infiniteFooter: {
    alignItems: "center",
    gap: spacing.xs,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg
  },
  infiniteFooterInfo: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700"
  },
  infiniteFooterHint: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700"
  },
  progressModalBackdrop: {
    alignItems: "center",
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: "center",
    padding: spacing.lg
  },
  progressModalPanel: {
    backgroundColor: colors.background,
    borderRadius: radius.md,
    maxHeight: "92%",
    maxWidth: 720,
    overflow: "hidden",
    width: "100%"
  },
  progressModalHeader: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg
  },
  progressModalTitleBox: { flex: 1, gap: spacing.xs },
  progressModalTitle: { color: colors.text, fontSize: 18, fontWeight: "900" },
  progressModalSubtitle: { color: colors.textMuted, fontSize: 12 },
  progressModalClose: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44
  },
  progressModalContent: { padding: spacing.lg }
});
