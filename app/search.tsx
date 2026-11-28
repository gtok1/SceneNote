import { MANUAL_CONTENT_ENABLED, PEOPLE_FEATURES_ENABLED, SEARCH_RECOMMENDATIONS_ENABLED } from "@/constants/features";
import { useEffect, useMemo, useRef, useState } from "react";
import { ActivityIndicator, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type GestureResponderEvent } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useLocalSearchParams, useRouter, useSegments } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useHeaderHeight } from "@react-navigation/elements";
import { useIsFocused } from "@react-navigation/native";
import { useNetworkOnline } from "@/hooks/useNetworkOnline";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@/stores/authStore";
import { canRunSearchRecommendations, searchSeasonIdentity, unsupportedRecommendationFilterCopy } from "@/utils/searchRecommendationPolicy";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { ContentSearchBar, SearchExamples, type ContentSearchBarHandle } from "@/components/content/ContentSearchBar";
import { PersonalizedRecommendationGalleryCard } from "@/components/content/PersonalizedRecommendationGalleryCard";
import { PersonalizedRecommendationListItem } from "@/components/content/PersonalizedRecommendationListItem";
import { RecommendationExclusionSheet } from "@/components/content/RecommendationExclusionSheet";
import { RecommendationQuickViewModal } from "@/components/content/RecommendationQuickViewModal";
import { SearchResultGalleryCard } from "@/components/content/SearchResultGalleryCard";
import { SearchResultItem } from "@/components/content/SearchResultItem";
import { ProviderContentLookup } from "@/components/content/ProviderContentLookup";
import { SimilarContentQuickViewModal } from "@/components/content/SimilarContentQuickViewModal";
import { ThemeReductionSheet } from "@/components/content/ThemeReductionSheet";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { WATCH_STATUS_LABEL } from "@/constants/status";
import { useContentSearch } from "@/hooks/useContentSearch";
import { useSearchRequestQuery } from "@/hooks/useSearchRequestQuery";
import { useAddToLibrary, useLibrary } from "@/hooks/useLibrary";
import { useAddFavoritePerson, useFavoritePeople, usePersonContentSearch } from "@/hooks/usePeople";
import { usePersonalizedRecommendations } from "@/hooks/usePersonalizedRecommendations";
import { useRecommendationPreferences } from "@/hooks/useRecommendationPreferences";
import { useSearchFilterPreferences } from "@/hooks/useSearchFilterPreferences";
import { useSimilarContent } from "@/hooks/useSimilarContent";
import { resolveSimilarityAnchors, shouldAutoSelectAnchor, type SimilarContentResult } from "@/services/similarContent";
import type { PersonalizedRecommendation } from "@/services/personalizedRecommendations";
import {
  isUserActionableTheme,
  type ContentTheme
} from "../supabase/functions/_shared/recommendationThemes";
import { useAppUIStore } from "@/stores/appUIStore";
import { useSearchUiStore } from "@/stores/searchUiStore";
import { useListScrollRestoration } from "@/hooks/useListScrollRestoration";
import { useSearchScreenReturn } from "@/hooks/useSearchScreenReturn";
import { useSearchHistoryStore } from "@/stores/searchHistoryStore";
import type { MediaTypeFilter, SearchResult } from "@/types/content";
import type { LibraryListItem } from "@/types/library";
import type { PersonSearchResult } from "@/types/people";
import { normalizeYearFilter, sortByYear } from "@/utils/contentSort";
import { prioritizeExactSearchTitles } from "@/utils/searchExactTitleMatches";
import { getCountryFilterLabel } from "@/utils/countryFilter";
import { getHomeLayout, HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { getSearchHeaderLayout } from "@/utils/searchHeaderLayout";
import { matchLibraryItemForSeason } from "@/utils/seasonLibraryMatch";
import { createRecommendationAddLock, retainRecommendationAddSlots, getRecommendationActionState, recommendationAddSuccessToast, recommendationAddFailureToast, type RecommendationAddStatus } from "@/utils/recommendationAddFlow";
import { getSearchResultActions } from "@/utils/searchResultActions";
import { filterVisibleRecommendationCandidates, summarizeRecommendationVisibility } from "@/utils/recommendationVisibility";
import { getGenreDisplayName } from "@/utils/genre";
import { createSearchFilterDraft } from "@/utils/searchFilterDraft";
import { partitionSearchResults } from "@/utils/searchResultVisibility";
import { mergeSearchResults, preferRegisteredSearchResult } from "@/utils/mergeSearchResults";
import { getSearchExternalKey } from "../supabase/functions/_shared/searchResultMerge";
import { discoveryFilterKey, normalizeDiscoveryFilters } from "../supabase/functions/_shared/discoveryFilters";
import { canShowRecommendationCompletion, recommendationTopUpStatus, shouldAutoLoadNextRecommendationBatch, shouldResumeRecommendationSearchOnScroll, shouldShowRecommendationFeed } from "@/utils/recommendationFeed";
import { formatPersonName } from "@/utils/japaneseName";
import { allPersonSearchSourcesFailed } from "@/utils/peopleScreen";
import { getSearchGalleryLayout } from "@/utils/recommendationLayout";
import { sortRecommendationsByRelease } from "@/utils/recommendationOrder";
import { recommendationRequiresRestart } from "@/utils/latestRecommendationPolicy";
import { mapRecommendationToCardViewModel } from "@/utils/recommendationPresentation";
import { parseSearchIntent, SIMILAR_SEARCH_EXAMPLES, type ParsedSearchIntent, type SimilarityFocus } from "@/utils/similarSearchIntent";
import { normalizeSimilaritySecondarySort, similarResultsStatus, similaritySortLabel, shouldLoadMoreSimilarOnScroll } from "@/utils/similarContentPagination";
import { ERROR_COPY } from "@/utils/errorCopy";
import { keywordSearchInputPhase, keywordSearchRetryPlan } from "@/utils/searchScreenState";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { selectionAriaProps } from "@/utils/selectionAria";

const PERSONALIZED_RECOMMENDATION_LIMIT = 12;


export default function SearchScreen() {
  const router = useRouter();
  const urlParams = useLocalSearchParams<Record<string, string | string[]>>();
  const { width: windowWidth, height: windowHeight, fontScale } = useWindowDimensions();
  const hydrated = useHydrated();
  const width = hydrated ? windowWidth : 0;
  const headerHeight = useHeaderHeight();
  const visibleScreenHeight = Math.max(0, windowHeight - headerHeight);
  const insets = useSafeAreaInsets();
  const layout = getHomeLayout(width);
  const isTabScreen = useSegments()[0] === "(tabs)";
  const focused = useIsFocused();
  const online = useNetworkOnline();
  const user = useAuthStore(state => state.user);
  const searchFilterPreferences = useSearchFilterPreferences();
  const anchorGeneration = useRef(0);
  const anchorController = useRef<AbortController | null>(null);
  const similarPageRequest = useRef<string | null>(null);
  const activeScreen = useRef(focused);
  const searchBarRef = useRef<ContentSearchBarHandle>(null);
  activeScreen.current = focused;
  const recommendationScrollState = useRef<{
    previousOffsetY: number | null;
    lastRequestedCursor: string | null;
  }>({ previousOffsetY: null, lastRequestedCursor: null });
  useEffect(() => { if (!focused || !online) { anchorGeneration.current += 1; anchorController.current?.abort(); } return () => { anchorGeneration.current += 1; anchorController.current?.abort(); }; }, [focused, online, user?.id]);
  const query = useSearchUiStore((state) => state.query);
  const { requestQuery, flush: flushRequestQuery } = useSearchRequestQuery(query);
  const setQuery = useSearchUiStore((state) => state.setQuery);
  const mediaTypes = useSearchUiStore((state) => state.mediaTypes);
  const mediaType: MediaTypeFilter = mediaTypes.length === 1 ? mediaTypes[0] ?? "all" : "all";
  const statusFilter = useSearchUiStore((state) => state.statusFilter);
  const genreFilters = useSearchUiStore((state) => state.genreFilters);
  const countryFilters = useSearchUiStore((state) => state.countryFilters);
  const discoveryFilters = useMemo(
    () => normalizeDiscoveryFilters({ genres: genreFilters, countries: countryFilters, mediaTypes }),
    [genreFilters, countryFilters, mediaTypes]
  );
  const hasDiscoveryFilters = genreFilters.length > 0 || countryFilters.length > 0 || mediaTypes.length > 0;
  const year = useSearchUiStore((state) => state.year);
  const recommendationFilters = useMemo(() => normalizeDiscoveryFilters({ ...discoveryFilters, year: normalizeYearFilter(year) }), [discoveryFilters, year]);
  const mediaTypeLabels = { anime: "애니", drama: "드라마", movie: "영화" };
  const discoveryFilterSummary = [
    mediaTypes.length ? mediaTypes.map((value) => mediaTypeLabels[value]).join(", ") : "모든 유형",
    genreFilters.length ? genreFilters.map(getGenreDisplayName).join(", ") : "모든 장르",
    countryFilters.length ? countryFilters.map(getCountryFilterLabel).join(", ") : "모든 제작 국가",
    ...(statusFilter !== "all" ? [`상태: ${WATCH_STATUS_LABEL[statusFilter]}`] : []),
    ...(year ? [`${year}년`] : [])
  ].join(" · ");
  const sortOrder = useSearchUiStore((state) => state.sortOrder);
  const appliedSearchFilters = useMemo(
    () => createSearchFilterDraft({ mediaTypes, genreFilters, countryFilters, statusFilter, year, sortOrder }),
    [mediaTypes, genreFilters, countryFilters, statusFilter, year, sortOrder]
  );
  const clearDiscoveryFilters = async () => {
    if (!searchFilterPreferences.isReady || searchFilterPreferences.isSaving) return;
    try {
      await searchFilterPreferences.applyFilters({ ...appliedSearchFilters, mediaTypes: [], genreFilters: [], countryFilters: [], statusFilter: "all", year: "" });
    } catch (error) {
      addToast(userFacingErrorMessage(error, ERROR_COPY.searchFilterSave), "error");
    }
  };
  const clearRecommendationYear = async () => {
    if (!searchFilterPreferences.isReady || searchFilterPreferences.isSaving) return;
    try {
      await searchFilterPreferences.applyFilters({ ...appliedSearchFilters, year: "" });
    } catch (error) {
      addToast(userFacingErrorMessage(error, ERROR_COPY.searchFilterSave), "error");
    }
  };
  const viewMode = useSearchUiStore((state) => state.viewMode);
  const setViewMode = useSearchUiStore((state) => state.setViewMode);
  const [similarIntent, setSimilarIntent] = useState<Extract<ParsedSearchIntent, { mode: "similarity" }> | null>(null);
  const search = useContentSearch(requestQuery, mediaType, countryFilters, { genres: genreFilters, mediaTypes, enabled: searchFilterPreferences.isReady && focused && online && !similarIntent && parseSearchIntent(query).mode !== "similarity" && requestQuery.length >= 2 });
  const personSearch = usePersonContentSearch(searchFilterPreferences.isReady ? requestQuery : "", "all");
  const favoritePeople = useFavoritePeople();
  const favoritePersonKeys = new Set((favoritePeople.data ?? []).map(person => `${person.source}:${person.external_id}`));
  const library = useLibrary("all");
  const recommendationPreferences = useRecommendationPreferences();
  const recommendationExclusions = useMemo(() => ({
    excludedThemeKeys: recommendationPreferences.excludedThemeKeys,
    excludedGenres: recommendationPreferences.excludedGenres
  }), [recommendationPreferences.excludedThemeKeys, recommendationPreferences.excludedGenres]);
  const [pendingAddIds, setPendingAddIds] = useState<Set<string>>(() => new Set());
  const [pendingCompletedIds, setPendingCompletedIds] = useState<Set<string>>(() => new Set());
  const recommendationSlotScope = JSON.stringify([user?.id, mediaType, discoveryFilterKey(recommendationFilters), recommendationExclusions]);
  const currentRecommendationSlotScope = useRef(recommendationSlotScope);
  currentRecommendationSlotScope.current = recommendationSlotScope;
  const recommendationAddLock = useRef(createRecommendationAddLock());
  const [retainedRecommendationSlots, setRetainedRecommendationSlots] = useState<{
    scope: string;
    slots: { item: PersonalizedRecommendation; index: number }[];
  }>({ scope: recommendationSlotScope, slots: [] });
  const retainedRecommendationIds = useMemo(() =>
    retainedRecommendationSlots.scope === recommendationSlotScope
      ? retainedRecommendationSlots.slots.map(slot => slot.item.canonical_id)
      : [], [retainedRecommendationSlots, recommendationSlotScope]);
  const recommendationRequestEnabled = searchFilterPreferences.isReady && recommendationPreferences.isReady && canRunSearchRecommendations({ enabled: SEARCH_RECOMMENDATIONS_ENABLED, signedIn: Boolean(user), focused, online, libraryReady: library.isSuccess, query, similarityMode: Boolean(similarIntent) });
  const personalizedRecommendations = usePersonalizedRecommendations(
    mediaType,
    library.data ?? [],
    { enabled: recommendationRequestEnabled, exclusions: recommendationExclusions, additionsInFlight: pendingAddIds.size > 0, retainedIds: retainedRecommendationIds, year: normalizeYearFilter(year), genres: genreFilters, countries: countryFilters, mediaTypes }
  );
  const addToLibrary = useAddToLibrary({ libraryRefresh: similarIntent ? "immediate" : "debounced" });
  const addFavoritePerson = useAddFavoritePerson();
  const addToast = useAppUIStore((state) => state.addToast);
  const [addedSearchKeys, setAddedSearchKeys] = useState<Set<string>>(() => new Set());
  const [addedRecommendationKeys, setAddedRecommendationKeys] = useState<Set<string>>(() => new Set());
  const [pendingSearchKey, setPendingSearchKey] = useState<string | null>(null);
  const searchAdditionScope = useRef({ owner: user?.id });
  if (searchAdditionScope.current.owner !== user?.id) searchAdditionScope.current = { owner: user?.id };
  const [selectedRecommendation, setSelectedRecommendation] = useState<PersonalizedRecommendation | null>(null);
  const [recommendationExclusionsVisible, setRecommendationExclusionsVisible] = useState(false);
  const [themeReductionTarget, setThemeReductionTarget] = useState<PersonalizedRecommendation | null>(null);
  const [submittingThemeKey, setSubmittingThemeKey] = useState<string | null>(null);
  const [similarAnchor, setSimilarAnchor] = useState<SearchResult | null>(null);
  const [anchorCandidates, setAnchorCandidates] = useState<SearchResult[]>([]);
  const [isResolvingAnchor, setIsResolvingAnchor] = useState(false);
  const [anchorResolutionError, setAnchorResolutionError] = useState<string | null>(null);
  const [selectedSimilar, setSelectedSimilar] = useState<SimilarContentResult | null>(null);
  const [showHiddenResults, setShowHiddenResults] = useState(false);
  const hiddenResultsEmptyRef = useRef<View>(null);
  const hiddenResultsToggleRef = useRef<View>(null);
  const revealHiddenResults = () => {
    if (Platform.OS === "web" && focused) {
      const auth = useAuthStore.getState();
      const empty = hiddenResultsEmptyRef.current as unknown as HTMLElement | null;
      if (user?.id && !auth.isLoading && auth.user?.id === user.id && empty?.contains(document.activeElement)) {
        (hiddenResultsToggleRef.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      }
    }
    setShowHiddenResults(true);
  };
  const appliedDiscoveryFilterKey = discoveryFilterKey(discoveryFilters);
  useEffect(() => { setShowHiddenResults(false); }, [query, appliedDiscoveryFilterKey, statusFilter, year]);
  useEffect(() => {
    setSelectedRecommendation(null); setThemeReductionTarget(null); setSelectedSimilar(null);
    setRecommendationExclusionsVisible(false);
    setSimilarIntent(null); setSimilarAnchor(null); setAnchorCandidates([]);
    setIsResolvingAnchor(false); setAnchorResolutionError(null);
    setAddedSearchKeys(new Set()); setAddedRecommendationKeys(new Set()); setPendingAddIds(new Set()); setPendingCompletedIds(new Set());
    setPendingSearchKey(null);
  }, [user?.id]);
  useEffect(() => {
    if (!focused) { setSelectedRecommendation(null); setThemeReductionTarget(null); setSelectedSimilar(null); }
  }, [focused]);
  const similarSecondarySort = normalizeSimilaritySecondarySort(similarIntent?.sort);
  const similarSearch = useSimilarContent(
    similarAnchor,
    similarIntent?.targetMediaType ?? "all",
    similarIntent?.focus ?? "balanced",
    similarSecondarySort,
    similarIntent?.modifiers ?? [],
    {
      enabled: searchFilterPreferences.isReady && focused && online && Boolean(user) && Boolean(similarIntent) && library.isSuccess,
      userId: user?.id,
      libraryItems: library.data ?? [],
      libraryReady: library.isSuccess
    }
  );

  useEffect(() => {
    if (!SEARCH_RECOMMENDATIONS_ENABLED || urlParams.mode !== "similar" || typeof urlParams.anchorSource !== "string" || typeof urlParams.anchorId !== "string" || typeof urlParams.anchorTitle !== "string") return;
    const restoredQuery = typeof urlParams.q === "string" ? urlParams.q : `${urlParams.anchorTitle} 같은 작품`;
    const restoredIntent = parseSearchIntent(restoredQuery);
    const focus = typeof urlParams.focus === "string" ? urlParams.focus as SimilarityFocus : "balanced";
    const sort = normalizeSimilaritySecondarySort(urlParams.similarSort);
    const targetMediaType = typeof urlParams.target === "string" ? urlParams.target as MediaTypeFilter : "all";
    setQuery(restoredQuery);
    setSimilarIntent(restoredIntent.mode === "similarity" ? { ...restoredIntent, focus, sort, targetMediaType } : { mode:"similarity", normalizedQuery:restoredQuery, anchorText:urlParams.anchorTitle, focus, sort, targetMediaType, modifiers:[] });
    setSimilarAnchor({external_source:urlParams.anchorSource as SearchResult["external_source"],external_id:urlParams.anchorId,content_type:(typeof urlParams.anchorType==="string"?urlParams.anchorType:"other") as SearchResult["content_type"],title_primary:urlParams.anchorTitle,title_original:null,poster_url:null,overview:null,air_year:null,has_seasons:false,episode_count:null, ...(typeof urlParams.anchorSeason === "string" && /^\d+$/.test(urlParams.anchorSeason) ? {season_number:Number(urlParams.anchorSeason)} : {})});
    // URL restoration intentionally runs once; subsequent changes are handled by explicit navigation actions.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const yearFilter = normalizeYearFilter(year);
  // A work can now hold several rows (one per registered season plus a legacy whole-work
  // row), so each key maps to every matching row rather than a single one.
  const libraryItemsByExternalKey = useMemo(() => {
    const byKey = new Map<string, LibraryListItem[]>();
    for (const item of library.data ?? []) {
      if (item.source_api === "manual") continue;
      const key = getSearchExternalKey({
        external_source: item.source_api, external_id: item.source_id, content_type: item.content_type
      });
      byKey.set(key, [...(byKey.get(key) ?? []), item]);
    }
    return byKey;
  }, [library.data]);
  const baseResults = useMemo(
    () => mergeSearchResults(search.data?.results ?? [], personSearch.data?.results ?? [])
      .map(result => preferRegisteredSearchResult(result, libraryItemsByExternalKey)),
    [personSearch.data?.results, search.data?.results, libraryItemsByExternalKey]
  );
  const genreOptions = useMemo(
    () => baseResults.flatMap((result) => result.genres ?? []),
    [baseResults]
  );
  const partitionedResults = useMemo(
    () => partitionSearchResults(baseResults, {
      discoveryFilters, statusFilter, year: yearFilter, libraryItems: library.data ?? []
    }),
    [baseResults, discoveryFilters, statusFilter, yearFilter, library.data]
  );
  const visibleResults = useMemo(() => prioritizeExactSearchTitles(sortByYear(partitionedResults.visible, sortOrder), requestQuery), [partitionedResults.visible, sortOrder, requestQuery]);
  const hiddenResults = useMemo(() => prioritizeExactSearchTitles(sortByYear(partitionedResults.hidden, sortOrder), requestQuery), [partitionedResults.hidden, sortOrder, requestQuery]);
  const isSimilarityMode = similarIntent !== null;
  const keywordInputPhase = keywordSearchInputPhase(query, requestQuery);
  const keywordEmptyReady = keywordInputPhase === null && search.data !== undefined &&
    (!PEOPLE_FEATURES_ENABLED || personSearch.data !== undefined);
  const titleSearchFailed = search.isLoadingError || search.isRefetchError;
  const personSearchFailed = PEOPLE_FEATURES_ENABLED && (personSearch.isError || allPersonSearchSourcesFailed(personSearch.data, "all"));
  const isLoading = isSimilarityMode
    ? isResolvingAnchor || (Boolean(similarAnchor) && !library.isError && (library.isPending || similarSearch.isLoading))
    : search.isLoading || personSearch.isLoading || (statusFilter !== "all" && library.isLoading);
  const isError = isSimilarityMode
    ? Boolean(similarAnchor) && (library.isError || (similarSearch.isError && !similarSearch.data))
    : titleSearchFailed || personSearchFailed;
  const error = isSimilarityMode ? library.error ?? similarSearch.error : search.error ?? personSearch.error;
  let searchErrorMessage = userFacingErrorMessage(error, ERROR_COPY.searchLoad);
  if (isSimilarityMode && library.isError) {
    searchErrorMessage = "라이브러리 정보를 불러오지 못해 등록한 작품을 제외할 수 없어요. 다시 시도해 주세요.";
  } else if (!isSimilarityMode && titleSearchFailed !== personSearchFailed) {
    searchErrorMessage = titleSearchFailed ? "작품 검색 결과를 불러오지 못했어요." : "인물 검색 결과를 불러오지 못했어요.";
  }
  const searchFilterLimited = Boolean(search.data?.country_filter_limited || search.data?.genre_filter_limited);
  const isGallery = viewMode === "gallery";
  const galleryLayout = getSearchGalleryLayout(width, fontScale);
  const galleryColumns = isGallery ? galleryLayout.columns : 1;
  const galleryVariant = isGallery ? galleryLayout.variant : undefined;
  const listLayoutKey = isGallery ? `${galleryVariant}-${galleryColumns}` : viewMode;
  const { inlineHeading, scrollControls } = getSearchHeaderLayout(
    width, hydrated ? visibleScreenHeight - insets.top - insets.bottom : 0, fontScale,
    isGallery && galleryVariant !== "tablet" && layout.posterColumns >= 5
  );
  const topUp = recommendationTopUpStatus({
    visibleCount: personalizedRecommendations.visibleCount,
    targetCount: personalizedRecommendations.visibleTarget,
    decision: personalizedRecommendations.continuationDecision
  });
  const showRecommendationFeed = SEARCH_RECOMMENDATIONS_ENABLED && !isSimilarityMode && shouldShowRecommendationFeed(query);
  const recommendationHeadingRef = useRef<Text>(null);
  const recommendationReadScope = useMemo(() => ({ owner: user?.id ?? null, feed: recommendationSlotScope, active: recommendationRequestEnabled }),
    [user?.id, recommendationSlotScope, recommendationRequestEnabled]);
  const currentRecommendationReadScope = useRef(recommendationReadScope);
  currentRecommendationReadScope.current = recommendationReadScope;
  const recommendationReadPending = useRef<{ scope: typeof recommendationReadScope } | null>(null);
  useEffect(() => {
    recommendationReadScope.active = recommendationRequestEnabled;
    return () => { recommendationReadScope.active = false; };
  }, [recommendationReadScope, recommendationRequestEnabled]);
  const isCurrentRecommendationRead = (scope = recommendationReadScope) => {
    const auth = useAuthStore.getState();
    return scope.active && activeScreen.current && currentRecommendationReadScope.current === scope &&
      Boolean(scope.owner) && !auth.isLoading && auth.user?.id === scope.owner;
  };
  const beginRecommendationRead = () => {
    if (!isCurrentRecommendationRead() || recommendationReadPending.current?.scope === recommendationReadScope) return null;
    const operation = { scope: recommendationReadScope };
    recommendationReadPending.current = operation;
    return operation;
  };
  const preserveRecommendationRetryFocus = (event?: GestureResponderEvent) => {
    if (Platform.OS !== "web" || !event || !isCurrentRecommendationRead()) return;
    if ((event.currentTarget as unknown as HTMLElement | null)?.contains(document.activeElement)) {
      (recommendationHeadingRef.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
    }
  };
  const retryInitialRecommendations = async (event?: GestureResponderEvent) => {
    const operation = beginRecommendationRead();
    if (!operation) return;
    preserveRecommendationRetryFocus(event);
    try { await personalizedRecommendations.refetch(); }
    finally { if (recommendationReadPending.current === operation) recommendationReadPending.current = null; }
  };
  const recommendationRestartRequired = [personalizedRecommendations.error, personalizedRecommendations.loadMoreError,
    personalizedRecommendations.refreshError, personalizedRecommendations.refillError].some(recommendationRequiresRestart);
  useEffect(() => {
    recommendationScrollState.current = { previousOffsetY: null, lastRequestedCursor: null };
  }, [user?.id, mediaType, recommendationFilters, recommendationExclusions, showRecommendationFeed]);
  const hasSearchInput = !showRecommendationFeed;
  const hasSearchQuery = query.trim().length >= 2;
  const activeRecommendations = useMemo(
    () =>
      recommendationPreferences.isReady ? sortRecommendationsByRelease(retainRecommendationAddSlots(filterVisibleRecommendationCandidates(
        personalizedRecommendations.recommendations,
        library.data ?? [],
        recommendationExclusions,
        recommendationFilters
      ).filter((item) => !addedRecommendationKeys.has(createExternalKey(item))),
        retainedRecommendationSlots.scope === recommendationSlotScope ? retainedRecommendationSlots.slots : []
      )) : [],
    [retainedRecommendationSlots, recommendationSlotScope, addedRecommendationKeys, recommendationFilters, library.data, personalizedRecommendations.recommendations, recommendationPreferences.isReady, recommendationExclusions]
  );
  const recommendationVisibilitySummary = useMemo(
    () => summarizeRecommendationVisibility(
      personalizedRecommendations.recommendations,
      library.data ?? [],
      recommendationExclusions,
      recommendationFilters
    ),
    [recommendationFilters, library.data, personalizedRecommendations.recommendations, recommendationExclusions]
  );
  useEffect(() => {
    if (!__DEV__ || !showRecommendationFeed || !recommendationPreferences.isReady || !personalizedRecommendations.data) return;
    console.info("recommendation visibility", JSON.stringify({
      ...recommendationVisibilitySummary,
      displayed: activeRecommendations.length,
      hasMore: personalizedRecommendations.data.has_more,
      filterLimited: personalizedRecommendations.data.filter_limited
    }));
  }, [activeRecommendations.length, personalizedRecommendations.data, recommendationPreferences.isReady, recommendationVisibilitySummary, showRecommendationFeed]);
  const recommendationIsLoading =
    showRecommendationFeed &&
    (recommendationPreferences.isLoading || personalizedRecommendations.isInitialLoading || library.isLoading);
  const recommendationNeedsContinuation =
    showRecommendationFeed &&
    recommendationPreferences.isReady &&
    !recommendationIsLoading &&
    !personalizedRecommendations.isError &&
    activeRecommendations.length === 0 &&
    !personalizedRecommendations.isExhausted;
  const recommendationIsContinuing =
    recommendationNeedsContinuation && personalizedRecommendations.isLoadingMore;
  const recommendationFilterLimited = recommendationPreferences.isReady && (
    Boolean(personalizedRecommendations.data?.filter_limited) ||
    recommendationVisibilitySummary.unverifiableTmdb > 0
  );
  const recommendationLoadingMessage = personalizedRecommendations.isRefreshing
    ? "새 추천 12개를 불러오는 중이에요. 한국어 제목을 확인하고 있어 잠시 걸릴 수 있어요."
    : personalizedRecommendations.isRefilling
      ? "빈자리에 표시할 새 추천을 찾고 있어요."
      : recommendationIsLoading || recommendationIsContinuing
        ? "내 취향에 맞는 최신 작품을 찾는 중이에요. 잠시만 기다려 주세요."
        : null;
  const displayedResults: SearchResult[] = isSimilarityMode ? (library.isSuccess ? similarSearch.data?.items ?? [] : []) : hasSearchInput
    ? (hasSearchQuery ? showHiddenResults ? [...visibleResults, ...hiddenResults] : visibleResults : []) : activeRecommendations;
  const recommendationPresentations = useMemo(
    () => new Map(activeRecommendations.map((item) => [item.canonical_id, mapRecommendationToCardViewModel(item)])),
    [activeRecommendations]
  );
  const displayedAsGallery = isGallery;
  const [searchShortcutsExpanded, setSearchShortcutsExpanded] = useState(false);
  const searchHistory = useSearchHistoryStore((state) => state.queries);
  const addSearchHistoryQuery = useSearchHistoryStore((state) => state.addQuery);
  const removeSearchHistoryQuery = useSearchHistoryStore((state) => state.removeQuery);
  const clearSearchHistory = useSearchHistoryStore((state) => state.clear);
  const runSearch = (value: string) => {
    if (!searchFilterPreferences.isReady || !online || !focused || value.trim().length < 2) return;
    const intent = parseSearchIntent(value);
    if (SEARCH_RECOMMENDATIONS_ENABLED && intent.mode === "similarity") { void resolveAndStartSimilarity(intent); return; }
    addSearchHistoryQuery(value);
    setSimilarIntent(null); setSimilarAnchor(null); setAnchorCandidates([]); setAnchorResolutionError(null);
    if (!flushRequestQuery(value) && requestQuery.length >= 2 && keywordSearchRetryPlan(value, requestQuery) === "failed-only") {
      void search.refetch(); if (PEOPLE_FEATURES_ENABLED) void personSearch.refetch();
    }
  };
  const refetch = () => { if (!searchFilterPreferences.isReady || !online || !focused) return; if (similarAnchor && similarIntent) { if (library.isError) void library.refetch(); else if (library.isSuccess) void similarSearch.refetch(); } else runSearch(query); };
  const retryFailedKeywordSearch = () => {
    const plan = keywordSearchRetryPlan(query, requestQuery);
    if (plan === "new-query") { runSearch(query); return; }
    if (plan === "none") return;
    if (titleSearchFailed) void search.refetch({ cancelRefetch: false });
    if (personSearchFailed) void personSearch.refetch({ cancelRefetch: false });
  };
  const loadMoreSimilar = (retry = false) => {
    const cursor = similarSearch.data?.next_cursor;
    if (
      !searchFilterPreferences.isReady || !focused || !online || !user ||
      !library.isSuccess ||
      !similarAnchor || !similarIntent || !cursor || !similarSearch.hasNextPage ||
      similarSearch.isLoading || similarSearch.isFetching || similarSearch.restartRequired ||
      similarSearch.paginationUnavailable || (!retry && similarSearch.isFetchNextPageError) ||
      similarPageRequest.current === cursor
    ) return;
    similarPageRequest.current = cursor;
    void similarSearch.fetchNextPage().finally(() => {
      if (similarPageRequest.current === cursor) similarPageRequest.current = null;
    });
  };
  const searchFromHistory = (historyQuery: string) => {
    if (!searchFilterPreferences.isReady) return;
    setQuery(historyQuery);
    const requestChanged = flushRequestQuery(historyQuery);
    addSearchHistoryQuery(historyQuery);
    const intent = parseSearchIntent(historyQuery);
    if (intent.mode === "similarity") void resolveAndStartSimilarity(intent);
    else {
      anchorGeneration.current += 1; setSimilarIntent(null); setSimilarAnchor(null); setAnchorCandidates([]); setIsResolvingAnchor(false);
      if (!requestChanged && requestQuery.length >= 2 && keywordSearchRetryPlan(historyQuery, requestQuery) === "failed-only") {
        void search.refetch(); if (PEOPLE_FEATURES_ENABLED) void personSearch.refetch();
      }
    }
  };

  const resolveAndStartSimilarity = async (intent: Extract<ParsedSearchIntent, { mode: "similarity" }>) => {
    if (!searchFilterPreferences.isReady || !SEARCH_RECOMMENDATIONS_ENABLED || !activeScreen.current || !online) return;
    const generation = ++anchorGeneration.current;
    anchorController.current?.abort();
    const controller = new AbortController();
    anchorController.current = controller;
    addSearchHistoryQuery(intent.normalizedQuery);
    setSimilarIntent(intent); setSimilarAnchor(null); setAnchorCandidates([]); setAnchorResolutionError(null); setIsResolvingAnchor(true);
    try {
      const candidates = await resolveSimilarityAnchors(intent.anchorText, "all", controller.signal);
      if (generation !== anchorGeneration.current || !activeScreen.current) return;
      if (candidates.length === 0) { setAnchorResolutionError("기준 작품을 찾지 못했어요. 작품명을 확인하거나 일반 검색으로 전환해 주세요."); return; }
      if (shouldAutoSelectAnchor(intent.anchorText, candidates)) { startSimilarity(candidates[0] as SearchResult, intent); return; }
      setAnchorCandidates(candidates);
    } catch (resolveError) { if (generation !== anchorGeneration.current || !activeScreen.current) return; setAnchorResolutionError(userFacingErrorMessage(resolveError, ERROR_COPY.anchorResolve)); }
    finally { if (generation === anchorGeneration.current && activeScreen.current) setIsResolvingAnchor(false); }
  };

  const startSimilarity = (anchor: SearchResult, intent: Extract<ParsedSearchIntent, { mode: "similarity" }>, pushHistory = true) => {
    anchorGeneration.current += 1;
    addSearchHistoryQuery(intent.normalizedQuery);
    setSimilarIntent(intent); setSimilarAnchor(anchor); setAnchorCandidates([]); setAnchorResolutionError(null); setIsResolvingAnchor(false);
    if (pushHistory) router.push({pathname:"/search",params:{mode:"similar",q:intent.normalizedQuery,anchorSource:anchor.external_source,anchorId:anchor.external_id,anchorTitle:anchor.title_primary,anchorType:anchor.content_type,...(typeof anchor.season_number === "number" ? {anchorSeason:String(anchor.season_number)} : {}),focus:intent.focus,target:intent.targetMediaType,similarSort:intent.sort}});
  };

  const findSimilarFromCard = (anchor: SearchResult) => {
    const naturalQuery = `${anchor.title_primary} 같은 작품`;
    const parsed = parseSearchIntent(naturalQuery);
    if (parsed.mode !== "similarity") return;
    setQuery(naturalQuery); startSimilarity(anchor, parsed);
  };

  const handleQueryChange = (value: string) => { anchorController.current?.abort(); anchorGeneration.current += 1; setIsResolvingAnchor(false); setQuery(value); if (isSimilarityMode && value !== similarIntent?.normalizedQuery) { router.setParams({mode:"keyword",q:value}); setSimilarIntent(null); setSimilarAnchor(null); setAnchorCandidates([]); setAnchorResolutionError(null); } };

  const openResult = (result: SearchResult) => {
    router.push({
      pathname: "/content/[id]",
      params: {
        id: `${result.external_source}:${result.external_id}`,
        source: result.external_source,
        externalId: result.external_id,
        ...(typeof result.season_number === "number" ? { season: String(result.season_number) } : {}),
        title: result.title_primary,
        originalTitle: result.title_original ?? "",
        posterUrl: result.poster_url ?? "",
        overview: result.overview ?? "",
        contentType: result.content_type,
        airYear: result.air_year ? String(result.air_year) : "",
        airDate: result.air_date ?? "",
        endDate: result.end_date ?? "",
        hasSeasons: result.has_seasons ? "true" : "false",
        episodeCount: result.episode_count ? String(result.episode_count) : ""
      }
    });
  };

  const openPersonDetail = (person: PersonSearchResult) => {
    const key = `${person.source}:${person.external_id}`;
    router.push({ pathname: "/people/[id]", params: { id: key, source: person.source, externalId: person.external_id, category: person.category } });
  };

  const addPerson = (person: PersonSearchResult) => {
    addFavoritePerson.mutate(person, {
      onSuccess: () => addToast(`${formatPersonName(person).name}을(를) 좋아하는 인물에 등록했어요.`, "success", { actionLabel: "보기", onAction: () => openPersonDetail(person) }),
      onError: (error) => addToast(userFacingErrorMessage(error, ERROR_COPY.personAdd), "error")
    });
  };

  const addResult = (result: SearchResult, status: "wishlist" | "completed") => {
    const scope = searchAdditionScope.current;
    if (!scope.owner || scope.owner !== user?.id) return;
    const key = createExternalKey(result);
    if (pendingSearchKey !== null || pendingAddIds.size > 0 ||
      isResultAlreadyAdded(result, libraryItemsByExternalKey, addedSearchKeys, addedRecommendationKeys)) return;

    setPendingSearchKey(key);
    addToLibrary.mutate(
      { result, status },
      {
        onSuccess: () => {
          if (searchAdditionScope.current !== scope) return;
          setAddedSearchKeys((previous) => new Set(previous).add(searchSeasonIdentity(result)));
        },
        onError: () => {
          if (searchAdditionScope.current === scope) addToast(recommendationAddFailureToast(status), "error");
        },
        onSettled: () => {
          if (searchAdditionScope.current === scope) setPendingSearchKey(null);
        }
      }
    );
  };

  const addRecommendationResult = (result: PersonalizedRecommendation, status: RecommendationAddStatus = "wishlist") => {
    const key = createExternalKey(result);
    if (
      pendingAddIds.has(result.canonical_id) ||
      isResultAlreadyAdded(result, libraryItemsByExternalKey, addedSearchKeys, addedRecommendationKeys)
    ) {
      return;
    }

    const lockKey = `${user?.id}:${result.canonical_id}`;
    if (!recommendationAddLock.current.claim(lockKey)) return;
    const removed = personalizedRecommendations.removeOptimistically(result.canonical_id);
    if (!removed) {
      recommendationAddLock.current.release(lockKey);
      addToast("추천 목록이 변경되어 기록하지 못했어요. 새 추천을 불러온 뒤 다시 시도해 주세요.", "info");
      return;
    }
    const slot = { item: result, index: activeRecommendations.findIndex(item => item.canonical_id === result.canonical_id) };
    setRetainedRecommendationSlots(current => ({
      scope: recommendationSlotScope,
      slots: [...(current.scope === recommendationSlotScope ? current.slots : []), slot]
    }));
    setPendingAddIds((current) => new Set(current).add(result.canonical_id));
    if (status === "completed") setPendingCompletedIds(current => new Set(current).add(result.canonical_id));

    // Each request owns its handlers; mutation observer callbacks can be
    // replaced by the next mutate call when several cards are added at once.
    void addToLibrary.mutateAsync({ result, status }).then(
      () => {
        if (currentRecommendationSlotScope.current !== recommendationSlotScope) return;
        setAddedRecommendationKeys((previous) => new Set(previous).add(key));
        addToast(recommendationAddSuccessToast(status, result.title_primary), "success");
        personalizedRecommendations.scheduleRefill();
      },
      () => {
        if (currentRecommendationSlotScope.current !== recommendationSlotScope) return;
        setRetainedRecommendationSlots(current => ({
          ...current,
          slots: current.slots.filter(slot => slot.item.canonical_id !== result.canonical_id)
        }));
        personalizedRecommendations.restore(removed);
        addToast(recommendationAddFailureToast(status), "error");
      }
    ).finally(() => {
      recommendationAddLock.current.release(lockKey);
      if (useAuthStore.getState().user?.id !== user?.id) return;
      setPendingAddIds((current) => {
        const next = new Set(current);
        next.delete(result.canonical_id);
        return next;
      });
      setPendingCompletedIds(current => {
        const next = new Set(current);
        next.delete(result.canonical_id);
        return next;
      });
    });
  };

  const getSearchAddState = (result: SearchResult) => {
    const key = createExternalKey(result);
    const isPending = pendingSearchKey === key;
    const isAdded = isResultAlreadyAdded(result, libraryItemsByExternalKey, addedSearchKeys, addedRecommendationKeys);
    const actions = getSearchResultActions(
      result.season_number,
      libraryItemsByExternalKey.get(key) ?? [],
      isAdded ? "wishlist" : null,
      !library.isSuccess || pendingSearchKey !== null || pendingAddIds.size > 0
    );
    return {
      isPending,
      wishlistDisabled: actions.wishlistDisabled,
      completedDisabled: actions.completedDisabled
    };
  };

  const getRecommendationAddState = (result: PersonalizedRecommendation) => {
    const isAdded = isResultAlreadyAdded(
      result,
      libraryItemsByExternalKey,
      addedSearchKeys,
      addedRecommendationKeys
    );

    return getRecommendationActionState({
      pendingStatus: pendingAddIds.has(result.canonical_id)
        ? (pendingCompletedIds.has(result.canonical_id) ? "completed" : "wishlist") : null,
      isAdded,
      isRefreshing: personalizedRecommendations.isRefreshing
    });
  };

  const refreshRecommendations = async (restartFromBeginning = false, event?: GestureResponderEvent) => {
    if (recommendationActionsDisabled) return;
    const operation = beginRecommendationRead();
    if (!operation) return;
    preserveRecommendationRetryFocus(event);
    try {
      const refreshed = await (restartFromBeginning ? personalizedRecommendations.restart() : personalizedRecommendations.refresh());
      if (!isCurrentRecommendationRead(operation.scope)) return;
      if (!refreshed) {
        addToast("새 추천을 불러오지 못했습니다. 다시 시도해 주세요.", "error");
      } else {
        setRetainedRecommendationSlots({ scope: recommendationSlotScope, slots: [] });
        if (restartFromBeginning) recommendationScrollState.current = { previousOffsetY: null, lastRequestedCursor: null };
      }
    } finally {
      if (recommendationReadPending.current === operation) recommendationReadPending.current = null;
    }
  };

  const toggleRecommendationExclusion = async (kind: "theme" | "genre", key: string) => {
    try {
      if (kind === "theme") await recommendationPreferences.toggleTheme(key);
      else await recommendationPreferences.toggleGenre(key);
    } catch (error) {
      addToast(userFacingErrorMessage(error, ERROR_COPY.recommendationExclusionSave), "error");
    }
  };

  const markRecommendationNotInterested = async (item: PersonalizedRecommendation) => {
    try {
      const result = await personalizedRecommendations.submitFeedback(item, {
        targetType: "content",
        targetKey: item.canonical_id,
        action: "not_interested",
        remove: true
      });
      if (selectedRecommendation?.canonical_id === item.canonical_id) setSelectedRecommendation(null);
      addToast(result === "refilled" ? "관심 없음으로 반영하고 새 추천을 채웠어요." : "관심 없음으로 반영했어요.", "success");
    } catch (error) {
      addToast(userFacingErrorMessage(error, ERROR_COPY.recommendationFeedbackSave), "error");
    }
  };

  const findMoreLikeRecommendation = async (item: PersonalizedRecommendation) => {
    try {
      await personalizedRecommendations.submitFeedback(item, {
        targetType: "content",
        targetKey: item.canonical_id,
        action: "more",
        remove: false
      });
      setSelectedRecommendation(null);
      findSimilarFromCard(item);
    } catch (error) {
      addToast(userFacingErrorMessage(error, ERROR_COPY.recommendationFeedbackSave), "error");
    }
  };

  const chooseThemeToReduce = (item: PersonalizedRecommendation) => {
    const themes = (item.themes ?? []).filter(isUserActionableTheme).slice(0, 3);
    if (themes.length === 0) {
      addToast("줄일 수 있는 구체적 테마 정보가 없는 작품입니다.", "error");
      return;
    }
    setThemeReductionTarget({ ...item, themes });
  };

  const reduceRecommendationTheme = async (theme: ContentTheme) => {
    if (!themeReductionTarget || submittingThemeKey) return;
    const themeKey = `${theme.family}:${theme.key}`;
    setSubmittingThemeKey(themeKey);
    try {
      await personalizedRecommendations.submitFeedback(themeReductionTarget, {
        targetType: "theme",
        targetKey: themeKey,
        action: "less",
        remove: true
      });
      if (selectedRecommendation?.canonical_id === themeReductionTarget.canonical_id) {
        setSelectedRecommendation(null);
      }
      setThemeReductionTarget(null);
      addToast(`${theme.label} 요소를 줄이도록 반영했어요.`, "success");
    } catch (error) {
      addToast(userFacingErrorMessage(error, ERROR_COPY.recommendationFeedbackSave), "error");
    } finally {
      setSubmittingThemeKey(null);
    }
  };

  const retryRecommendationRefill = async () => {
    const result = await personalizedRecommendations.retryRefill();
    if (result === "refilled") {
      addToast("새로운 추천을 불러왔습니다.", "success");
    } else if (result === "failed") {
      addToast("새 추천을 다시 불러오지 못했습니다.", "error");
    }
  };

  const recommendationActionsDisabled =
    personalizedRecommendations.isRefreshing ||
    personalizedRecommendations.isRefilling ||
    personalizedRecommendations.isLoadingMore ||
    pendingAddIds.size > 0 ||
    recommendationIsLoading ||
    !searchFilterPreferences.isReady ||
    !recommendationPreferences.isReady ||
    library.isError || !online || !focused;

  const renderRecommendationRestart = (message: string) => (
    <View style={styles.inlineError}>
      <Text style={styles.inlineErrorText}>{message}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel="최신 추천 처음부터 다시 찾기"
        aria-disabled={recommendationActionsDisabled} disabled={recommendationActionsDisabled}
        onPress={event => void refreshRecommendations(true, event)} style={styles.inlineRetryButton}>
        <Text style={styles.inlineRetryText}>처음부터 다시 찾기</Text>
      </Pressable>
    </View>
  );

  const resultListRef = useRef<FlashListRef<SearchResult>>(null);
  const scrollScope = JSON.stringify(["search", user?.id, isTabScreen, query.trim(), appliedDiscoveryFilterKey, statusFilter, year, sortOrder, listLayoutKey, showHiddenResults, similarAnchor?.external_id, similarIntent]);
  const scrollRestoration = useListScrollRestoration(scrollScope, resultListRef, displayedResults.length);
  const keywordResultsActive = !isSimilarityMode && hasSearchInput && hasSearchQuery;
  const searchReturn = useSearchScreenReturn({
    owner: user?.id ?? null,
    // Global route segments change while detail covers this mounted search screen.
    scope: JSON.stringify([query.trim(), requestQuery, appliedDiscoveryFilterKey, statusFilter, year, sortOrder, listLayoutKey, showHiddenResults, isSimilarityMode]),
    results: keywordResultsActive ? displayedResults : [],
    ready: keywordResultsActive && searchFilterPreferences.isReady && !isLoading,
    listRef: resultListRef
  });
  const openKeywordResult = (result: SearchResult) => {
    if (keywordResultsActive) searchReturn.capture(result);
    openResult(result);
  };

  const viewControls = (
      <View style={styles.viewToolbar}>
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
              onPress={() => setViewMode(item.value)}
              style={[styles.viewButton, selected ? styles.viewButtonSelected : null]}
            >
              <Ionicons
                color={selected ? colors.surface : colors.textMuted}
                name={item.icon}
                size={16}
              />
              <Text style={[styles.viewButtonText, selected ? styles.viewButtonTextSelected : null]}>
                {item.label}
              </Text>
            </Pressable>
          );
        })}
        {displayedAsGallery && !hasSearchQuery && !isSimilarityMode ? (
          <Pressable accessibilityRole="button" accessibilityLabel="최근 검색어와 예시 검색"
            aria-expanded={searchShortcutsExpanded}
            onPress={() => setSearchShortcutsExpanded(value => !value)}
            style={({ pressed }) => [styles.shortcutToggle, pressed && styles.similarPressed]}>
            <Ionicons name={searchShortcutsExpanded ? "chevron-up-outline" : "chevron-down-outline"} size={16} color={colors.textMuted} />
            <Text style={styles.shortcutToggleText}>최근·예시</Text>
          </Pressable>
        ) : null}
      </View>

  );

  const examples = showRecommendationFeed && (!displayedAsGallery || searchShortcutsExpanded) ? (
    <SearchExamples
      examples={SIMILAR_SEARCH_EXAMPLES}
      disabled={!searchFilterPreferences.isReady}
      onPress={example => {
        setQuery(example);
        const intent = parseSearchIntent(example);
        if (intent.mode === "similarity") void resolveAndStartSimilarity(intent);
      }}
    />
  ) : null;
  const searchControls = (
    <View style={displayedAsGallery ? styles.compactControls : undefined}>
      {displayedAsGallery ? viewControls : null}
      {searchFilterPreferences.isReady && !isSimilarityMode && (hasDiscoveryFilters || statusFilter !== "all" || Boolean(year)) ? (
        <View style={styles.discoverySummary}>
          <Text accessibilityLiveRegion="polite" style={styles.discoverySummaryText}>
            적용 중: {discoveryFilterSummary}
          </Text>
          <Pressable
            accessibilityLabel="검색 필터 모두 해제 후 저장"
            accessibilityRole="button"
            aria-busy={searchFilterPreferences.isSaving}
            aria-disabled={searchFilterPreferences.isSaving}
            disabled={searchFilterPreferences.isSaving}
            onPress={() => void clearDiscoveryFilters()}
            style={[styles.discoveryClearButton, searchFilterPreferences.isSaving && styles.refreshButtonDisabled]}
          >
            <Ionicons color={colors.primary} name="close-circle-outline" size={16} />
            <Text style={styles.recommendationFilterButtonText}>해제</Text>
          </Pressable>
        </View>
      ) : null}

    </View>
  );
  const scrollingControls = scrollControls ? (
    <>
      {searchControls}
      {examples}
    </>
  ) : null;

  return (
    <View style={[styles.container, Platform.OS === "web" && hydrated && windowHeight > 0 && { maxHeight: visibleScreenHeight }]}>
      <View style={[styles.page, { paddingHorizontal: layout.gutter, paddingTop: isTabScreen ? 0 : spacing.sm }]}>
      <View style={inlineHeading ? styles.compactSearchHeading : undefined}>
      {isTabScreen ? (
      <View style={[styles.pageHeader, { paddingTop: insets.top + spacing.md }]}>
        <Text accessibilityRole="header" style={styles.pageTitle}>검색</Text>
      </View>
      ) : null}
      <View style={[styles.searchTools, inlineHeading && styles.compactSearchTools]}>
      <ContentSearchBar
        key={user?.id ?? "anonymous"}
        ref={searchBarRef}
        compact={displayedAsGallery || scrollControls}
        autoFocus={urlParams.focus === "input" && !query}
        filters={appliedSearchFilters}
        filtersReady={searchFilterPreferences.isReady}
        isSavingFilters={searchFilterPreferences.isSaving}
        onApplyFilters={searchFilterPreferences.applyFilters}
        examples={!scrollControls ? examples : null}
        onChangeText={handleQueryChange}
        onSubmit={refetch}
        genreOptions={genreOptions}
        value={query}
      />
      </View>
      </View>
      {!scrollControls ? searchControls : null}
      <View style={styles.listContainer}>
        {!searchFilterPreferences.isReady ? (
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.filterStatusContent}>
          {scrollingControls}
          {searchFilterPreferences.loadError ? (
            <ErrorState message={userFacingErrorMessage(searchFilterPreferences.loadError, ERROR_COPY.searchFilterLoad)} onRetry={() => void searchFilterPreferences.refetch()} />
          ) : (
            <View>
              <Text accessibilityLiveRegion="polite" style={styles.resultsHint}>이 계정의 검색 조건을 불러오는 중이에요.</Text>
              <View style={styles.sharedInset}><LoadingSkeleton columns={galleryColumns} galleryVariant={galleryVariant} count={3} variant="search-result" /></View>
            </View>
          )}
          </ScrollView>
        ) : (
        <FlashList showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          maintainVisibleContentPosition={{ disabled: true }}
          ref={resultListRef}
          onLoad={scrollRestoration.onLoad}
          onLayout={scrollRestoration.onLayout}
          onContentSizeChange={scrollRestoration.onContentSizeChange}
          onScrollBeginDrag={() => { searchReturn.cancel(); scrollRestoration.onScrollBeginDrag(); }}
          ListHeaderComponent={<View style={{ paddingHorizontal: displayedAsGallery ? spacing.sm : spacing.lg }}>
          {MANUAL_CONTENT_ENABLED && !isSimilarityMode ? <Pressable accessibilityRole="button" accessibilityLabel="직접 등록"
            onPress={() => router.push("/library/manual/new")}
            style={({ pressed }) => ({ minHeight: 44, justifyContent: "center", paddingVertical: spacing.sm, opacity: pressed ? 0.72 : 1 })}>
            <Text style={{ ...typography.label, color: colors.primary }}>원하는 작품이 없나요? 직접 등록</Text>
          </Pressable> : null}
          {!isSimilarityMode && hasSearchQuery ? <ProviderContentLookup
            key={JSON.stringify([user?.id, query])}
            enabled={Boolean(user) && online && focused}
            renderResult={result => {
              const state = getSearchAddState(result);
              return <SearchResultItem result={result} onPress={() => openResult(result)}
                onAddToWishlist={() => addResult(result, "wishlist")}
                onMarkCompleted={() => addResult(result, "completed")}
                areActionsDisabled={!online || !focused || state.wishlistDisabled || state.completedDisabled}
                isActionPending={state.isPending}
                libraryItems={libraryItemsByExternalKey.get(createExternalKey(result)) ?? []} />;
            }}
          /> : null}
            {scrollingControls}

      {!isSimilarityMode && !hasSearchQuery && searchHistory.length > 0 && (!displayedAsGallery || searchShortcutsExpanded) ? (
        <View style={styles.historySection}>
          <View style={styles.historyHeaderRow}>
            <Text style={styles.sectionTitle}>최근 검색어</Text>
            <Pressable accessibilityRole="button" style={{minHeight:44, minWidth:44, justifyContent:"center"}} onPress={clearSearchHistory}>
              <Text style={styles.historyClearText}>전체 삭제</Text>
            </Pressable>
          </View>
          <View style={styles.historyChipList}>
            {searchHistory.map((historyQuery) => (
              <View key={historyQuery} style={[styles.historyChip, displayedAsGallery && styles.compactHistoryChip]}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => searchFromHistory(historyQuery)}
                  style={styles.historyChipLabel}
                >
                  <Text numberOfLines={1} style={styles.historyChipText}>{historyQuery}</Text>
                </Pressable>
                <Pressable
                  accessibilityLabel={`${historyQuery} 검색 기록 삭제`}
                  accessibilityRole="button"
                  style={{minHeight:44, minWidth:44, alignItems:"center", justifyContent:"center"}}
                  onPress={() => removeSearchHistoryQuery(historyQuery)}
                >
                  <Ionicons color={colors.textMuted} name="close" size={14} />
                </Pressable>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {PEOPLE_FEATURES_ENABLED && !isSimilarityMode && hasSearchQuery && personSearch.data?.people.length ? (
        <View style={styles.peopleSection}>
          <Text style={styles.sectionTitle}>찾은 인물</Text>
          <View style={styles.peopleList}>
            {personSearch.data.people.slice(0, 6).map((person) => {
              const registered = favoritePersonKeys.has(`${person.source}:${person.external_id}`);
              return (
              <Pressable
                accessibilityLabel={registered ? `${formatPersonName(person).name} 상세 보기` : `${formatPersonName(person).name} 좋아하는 인물로 등록`}
                accessibilityRole="button"
                key={`${person.source}:${person.external_id}`}
                onPress={() => (registered ? openPersonDetail(person) : addPerson(person))}
                style={styles.personChip}
              >
                <Text style={styles.personName}>{formatPersonName(person).name}</Text>
                <Text style={styles.personMeta}>{registered ? "등록됨" : person.category === "voice_actor" ? "성우 등록" : "배우 등록"}</Text>
              </Pressable>
              );
            })}
          </View>
        </View>
      ) : null}

      {!isSimilarityMode && hasSearchQuery && !isError && (search.data?.partial || personSearch.data?.failedSources.length) ? (
        <Text style={styles.partial}>일부 검색 결과를 불러오지 못했어요. 빠진 결과가 있을 수 있어요.</Text>
      ) : null}
      {!isSimilarityMode && hasSearchQuery && searchFilterLimited ? (
        <View>
          {search.data?.country_filter_limited ? (
            <Text accessibilityLiveRegion="polite" style={styles.partial}>일부 영화의 제작 국가를 확인하지 못했어요. 다시 시도해 주세요.</Text>
          ) : null}
          {search.data?.genre_filter_limited ? (
            <Text accessibilityLiveRegion="polite" style={styles.partial}>일부 작품의 장르 정보를 확인하지 못했어요. 다시 시도해 주세요.</Text>
          ) : null}
          <Pressable
            accessibilityLabel="검색어와 필터를 유지하고 작품 정보 다시 조회"
            accessibilityRole="button"
            aria-busy={search.isFetching}
            aria-disabled={search.isFetching || !online || !focused}
            disabled={search.isFetching || !online || !focused}
            onPress={() => void search.refetch()}
            style={[styles.recommendationFilterButton, { alignSelf: "flex-start", marginBottom: spacing.sm }, (search.isFetching || !online || !focused) && styles.refreshButtonDisabled]}
          >
            <Text style={styles.recommendationFilterButtonText}>{search.isFetching ? "확인 중…" : "다시 시도"}</Text>
          </Pressable>
        </View>
      ) : null}


      {!displayedAsGallery ? viewControls : null}

      {isSimilarityMode ? (
        <View style={styles.similarHeader}>
          <Text style={styles.similarTitle}>비슷한 작품 찾기</Text>
          {similarAnchor ? <Text style={styles.similarHint}>기준 작품: {similarAnchor.title_primary} · {focusLabel(similarIntent.focus)} 중심</Text> : null}
          <View style={styles.similarPriorityBadge}>
            <Text style={styles.similarPriorityText}>유사도 우선 · 항상 적용</Text>
          </View>
          <View style={styles.similarControlGroup}>
            <Text style={styles.similarControlLabel}>같은 유사도 안에서</Text>
            <View accessibilityLabel="같은 유사도 안에서 정렬" style={styles.similarFilters}>
              {(["latest", "popular"] as const).map((value) => {
                const selected = similarSecondarySort === value;
                return (
                  <Pressable
                    accessibilityLabel={`같은 유사도 안에서 ${similaritySortLabel(value)}`}
                    accessibilityRole="button"
                    {...selectionAriaProps("button", selected, Platform.OS)}
                    key={value}
                    onPress={() => {
                      setSimilarIntent((current) => current ? { ...current, sort: value } : current);
                      router.setParams({ similarSort: value });
                    }}
                    style={({ pressed }) => [styles.similarChip, selected && styles.similarChipSelected, pressed && styles.similarPressed]}
                  >
                    <Text style={[styles.similarChipText, selected && styles.similarChipTextSelected]}>{similaritySortLabel(value)}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View style={styles.similarFocusGroup}>
            <Text style={styles.similarControlLabel}>비슷한 기준</Text>
            <View accessibilityLabel="비슷한 작품을 찾는 기준" style={styles.similarFilters}>
              {(["balanced", "mood", "story", "genre"] as const).map((value) => (
                <Pressable
                  accessibilityRole="button"
                  {...selectionAriaProps("button", similarIntent.focus === value, Platform.OS)}
                  key={value}
                  onPress={() => {
                    setSimilarIntent((current) => current ? { ...current, focus: value } : current);
                    router.setParams({ focus: value });
                  }}
                  style={({ pressed }) => [styles.similarChip, similarIntent.focus === value && styles.similarChipSelected, pressed && styles.similarPressed]}
                >
                  <Text style={[styles.similarChipText, similarIntent.focus === value && styles.similarChipTextSelected]}>{focusLabel(value)}</Text>
                </Pressable>
              ))}
            </View>
          </View>
          {similarIntent.modifiers.length > 0 ? (
            <View style={styles.similarFilters}>
              {similarIntent.modifiers.map((modifier) => (
                <Pressable accessibilityLabel={`${modifier.label} 필터 제거`} accessibilityRole="button" key={`${modifier.direction}:${modifier.key}`} onPress={() => setSimilarIntent((current) => current ? { ...current, modifiers: current.modifiers.filter((item) => item !== modifier) } : current)} style={styles.appliedChip}>
                  <Text style={styles.appliedChipText}>{modifier.label} ×</Text>
                </Pressable>
              ))}
            </View>
          ) : null}
          <Text style={styles.similarHint}>등록한 작품은 제외해요.</Text>
          <Text accessibilityLiveRegion="polite" style={styles.similarStatus}>
            {isResolvingAnchor ? "기준 작품을 찾고 있어요."
              : similarAnchor && library.isPending ? "등록한 작품을 확인하고 있어요."
                : similarAnchor && library.isError ? "등록한 작품을 확인한 뒤 결과를 보여드려요."
                  : similarSearch.isLoading ? "비슷한 작품을 찾고 있어요."
                    : isError ? "검색 결과를 불러오지 못했어요."
                      : similarAnchor && similarSearch.data ? similarResultsStatus(similarSecondarySort, displayedResults.length, similarSearch.data.total_count)
                        : similarAnchor ? "비슷한 작품을 불러오면 결과를 보여드려요."
                          : "기준 작품을 선택해 주세요."}
          </Text>
          {library.isSuccess && similarSearch.data?.warnings[0] ? <Text style={styles.similarHint}>{similarSearch.data.warnings[0].includes("벡터 인프라") ? "작품의 장르·줄거리와 제공처 추천을 바탕으로 찾았어요." : "일부 정보를 불러오지 못해 확인된 작품을 보여드려요."}</Text> : null}
        </View>
      ) : null}
      {anchorCandidates.length>0 ? <View accessibilityLabel="기준 작품 선택" accessibilityRole="summary" style={styles.anchorDialog}><Text style={styles.sectionTitle}>어떤 작품을 기준으로 찾을까요?</Text><View style={styles.anchorOptions}>{anchorCandidates.map((candidate)=><Pressable accessibilityRole="button" key={searchSeasonIdentity(candidate)} onPress={()=>startSimilarity(candidate,similarIntent as Extract<ParsedSearchIntent,{mode:"similarity"}>)} style={styles.anchorOption}><Text style={styles.anchorTitle}>{candidate.title_primary}</Text><Text style={styles.resultsHint}>{[candidate.air_year,candidate.content_type,candidate.external_source.toUpperCase()].filter(Boolean).join(" · ")}</Text></Pressable>)}</View></View>:null}
      {anchorResolutionError ? <View style={styles.inlineError}><Text style={styles.inlineErrorText}>{anchorResolutionError}</Text><Pressable accessibilityRole="button" onPress={()=>{setSimilarIntent(null);setAnchorResolutionError(null);void search.refetch();}} style={styles.inlineRetryButton}><Text style={styles.inlineRetryText}>일반 검색으로 보기</Text></Pressable></View>:null}

      {showRecommendationFeed ? (
        <View style={[styles.resultsHeader, displayedAsGallery && styles.compactRecommendationHeader]}>
          <View style={[styles.recommendationHeaderRow, displayedAsGallery && styles.compactRecommendationHeading]}>
            <View style={[styles.recommendationHeaderText, displayedAsGallery && styles.compactRecommendationText]}>
              <Text ref={recommendationHeadingRef}
                {...(Platform.OS === "web" ? { tabIndex: -1 as const, accessibilityRole: "header" as const } : {})}
                style={styles.recommendationTitle}>내 취향 최신 추천</Text>
              {!displayedAsGallery ? <Text style={styles.resultsHint}>
                최근 공개작을 최신순으로 찾아요. 미등록 작품을 최대 12개씩 보여줘요.
              </Text> : null}
            </View>
            <Pressable
              accessibilityLabel="새 추천 12개 불러오기"
              accessibilityRole="button"
              aria-busy={personalizedRecommendations.isRefreshing}
              aria-disabled={recommendationActionsDisabled}
              disabled={recommendationActionsDisabled}
              onPress={event => void refreshRecommendations(false, event)}
              style={({ pressed }) => [
                styles.refreshButton,
                pressed ? styles.refreshButtonPressed : null,
                recommendationActionsDisabled ? styles.refreshButtonDisabled : null
              ]}
            >
              {personalizedRecommendations.isRefreshing ? (
                <ActivityIndicator color={colors.primary} size="small" />
              ) : (
                <Ionicons color={colors.primary} name="refresh-outline" size={17} />
              )}
              <Text style={styles.refreshButtonText}>새 추천 12개</Text>
            </Pressable>
          </View>
          <View style={styles.recommendationFilterRow}>
            {!displayedAsGallery ? <Pressable
              accessibilityLabel="추천할 장르와 제작 국가 선택"
              accessibilityHint="제목 검색과 내 취향 추천에 적용할 필터를 엽니다"
              accessibilityRole="button"
              onPress={() => searchBarRef.current?.openFilters()}
              style={[styles.recommendationFilterButton, hasDiscoveryFilters && styles.discoveryFilterSelected]}
            >
              <Ionicons color={colors.primary} name="funnel-outline" size={17} />
              <Text style={styles.recommendationFilterButtonText}>장르·국가 필터</Text>
            </Pressable> : null}
            <Pressable
              accessibilityLabel="이 계정의 추천 제외 테마와 장르 설정"
              accessibilityRole="button"
              disabled={!recommendationPreferences.isReady}
              onPress={() => setRecommendationExclusionsVisible(true)}
              style={[styles.recommendationFilterButton, !recommendationPreferences.isReady && styles.refreshButtonDisabled]}
            >
              <Ionicons color={colors.primary} name="options-outline" size={17} />
              <Text style={styles.recommendationFilterButtonText}>추천 제외 설정{displayedAsGallery ? ` · ${recommendationPreferences.excludedThemeKeys.length + recommendationPreferences.excludedGenres.length}` : ""}</Text>
            </Pressable>
            {!displayedAsGallery ? <Text style={styles.resultsHint}>
              이 계정에서 제외 중: {recommendationPreferences.excludedThemeKeys.length + recommendationPreferences.excludedGenres.length}개
            </Text> : null}
          </View>
          {personalizedRecommendations.data?.profile_mode === "cold_start" ? (
            <Text style={[styles.recommendationNotice, galleryVariant === "tablet" && styles.tabletHeaderNote]}>
              작품을 추가하면 취향에 맞는 추천이 더 정확해져요.
            </Text>
          ) : null}
          {recommendationFilterLimited ? (
            <Text style={[styles.resultsHint, galleryVariant === "tablet" && styles.tabletHeaderNote]}>
              제외 설정을 적용하고, 테마 정보를 확인할 수 있는 작품에서 추천을 찾습니다.
            </Text>
          ) : null}
          <Text accessibilityLiveRegion="polite" style={styles.liveStatus}>
            {recommendationIsLoading || recommendationIsContinuing
              ? "최근 공개작 중에서 새로운 추천을 찾고 있어요."
              : personalizedRecommendations.isRefreshing
              ? "새 추천 12개를 불러오는 중입니다."
              : personalizedRecommendations.isRefilling
                ? "빈 자리에 표시할 새 추천을 불러오는 중입니다."
                : library.isError || recommendationPreferences.isError || personalizedRecommendations.isError
                  ? "추천 작품을 불러오지 못했어요. 아래에서 다시 시도해 주세요."
                  : !searchFilterPreferences.isReady || !recommendationPreferences.isReady || !library.isSuccess || !personalizedRecommendations.data
                    ? "추천 작품을 아직 확인하지 못했어요."
                    : `추천 작품 ${activeRecommendations.length}개가 표시되었습니다.`}
          </Text>
        </View>
      ) : null}

      {!online ? <Text accessibilityLiveRegion="polite" style={styles.partial}>오프라인이에요. 저장된 결과를 표시하며, 연결 후 다시 시도할 수 있어요.</Text> : null}
      {showRecommendationFeed && personalizedRecommendations.data?.partial && personalizedRecommendations.data.failed_sources.length > 0 ? <Text style={styles.partial}>일부 추천 제공처의 결과를 불러오지 못했습니다. 현재 가능한 작품을 표시합니다.</Text> : null}
      {hasSearchQuery && isLoading ? <View style={styles.sharedInset}><LoadingSkeleton columns={galleryColumns} galleryVariant={galleryVariant} count={5} variant="search-result" /></View> : null}
      {hasSearchQuery && isError ? (
        <ErrorState
          message={searchErrorMessage}
          {...(online && focused ? { onRetry: isSimilarityMode ? refetch : retryFailedKeywordSearch } : {})}
        />
      ) : null}
      {showRecommendationFeed && recommendationLoadingMessage ? (
        <View
          accessibilityLabel={recommendationLoadingMessage}
          accessibilityRole="progressbar"
          aria-busy={true}
          style={styles.recommendationLoadingBanner}
        >
          <ActivityIndicator color={colors.primary} size="small" />
          <View style={styles.recommendationLoadingText}>
            <Text accessibilityLiveRegion="polite" style={styles.recommendationLoadingTitle}>
              추천 작품 로딩 중
            </Text>
            <Text style={styles.recommendationLoadingDescription}>{recommendationLoadingMessage}</Text>
          </View>
        </View>
      ) : null}
      {recommendationIsLoading || recommendationIsContinuing ? (
        <View style={styles.sharedInset}>
          <LoadingSkeleton
            columns={galleryColumns}
            count={PERSONALIZED_RECOMMENDATION_LIMIT}
            galleryVariant={galleryVariant}
            variant="recommendation-card"
          />
        </View>
      ) : null}
      {showRecommendationFeed && library.isError ? (
        <ErrorState
          message="라이브러리 정보를 불러오지 못해 취향을 분석할 수 없습니다"
          onRetry={() => void library.refetch()}
        />
      ) : null}
      {showRecommendationFeed && recommendationPreferences.isError ? (
        <ErrorState
          message={userFacingErrorMessage(recommendationPreferences.error, ERROR_COPY.recommendationExclusionLoad)}
          onRetry={() => void recommendationPreferences.refetch()}
        />
      ) : null}
      {showRecommendationFeed && personalizedRecommendations.isError ? (
        recommendationRestartRequired ? renderRecommendationRestart(userFacingErrorMessage(personalizedRecommendations.error, ERROR_COPY.recommendationLoad)) :
        <ErrorState
          message={userFacingErrorMessage(personalizedRecommendations.error, ERROR_COPY.recommendationLoad)}
          onRetry={retryInitialRecommendations}
        />
      ) : null}
      {showRecommendationFeed &&
      recommendationNeedsContinuation &&
      personalizedRecommendations.emptyContinuationStopped &&
      !personalizedRecommendations.isError ? (
        personalizedRecommendations.loadMoreError ? (
          recommendationRestartRequired ? renderRecommendationRestart(personalizedRecommendations.loadMoreError) :
          <ErrorState
            message={personalizedRecommendations.loadMoreError}
            onRetry={() => void personalizedRecommendations.retryEmptyContinuation()}
          />
        ) : personalizedRecommendations.unsupportedFilter ? (
          <EmptyState
            {...unsupportedRecommendationFilterCopy(personalizedRecommendations.unsupportedFilter)}
            onAction={() => personalizedRecommendations.unsupportedFilter === "year"
              ? void clearRecommendationYear()
              : searchBarRef.current?.openFilters()}
          />
        ) : (
          <EmptyState
            title="이번 범위에서 조건에 맞는 새 작품을 찾지 못했어요"
            description="제외 설정을 유지하며 다음 공개작 범위에서 이어서 찾을 수 있어요."
            actionLabel="다음 추천 이어서 찾기"
            onAction={() => void personalizedRecommendations.retryEmptyContinuation()}
          />
        )
      ) : null}
      {showRecommendationFeed && personalizedRecommendations.refreshError ? (
        <View style={styles.inlineError}>
          <Text style={styles.inlineErrorText}>{personalizedRecommendations.refreshError}</Text>
          <Pressable
            accessibilityLabel={recommendationRestartRequired ? "최신 추천 처음부터 다시 찾기" : "새 추천 12개 다시 시도"}
            accessibilityRole="button"
            onPress={event => void refreshRecommendations(recommendationRestartRequired, event)}
            style={styles.inlineRetryButton}
          >
            <Text style={styles.inlineRetryText}>{recommendationRestartRequired ? "처음부터 다시 찾기" : "다시 시도"}</Text>
          </Pressable>
        </View>
      ) : null}
      {showRecommendationFeed && personalizedRecommendations.refillError ? (
        <View style={styles.inlineError}>
          <Text style={styles.inlineErrorText}>{personalizedRecommendations.refillError}</Text>
          <Pressable
            accessibilityLabel={recommendationRestartRequired ? "최신 추천 처음부터 다시 찾기" : "빈 추천 자리 다시 채우기"}
            accessibilityRole="button"
            disabled={personalizedRecommendations.isRefilling}
            onPress={event => { if (recommendationRestartRequired) void refreshRecommendations(true, event); else void retryRecommendationRefill(); }}
            style={styles.inlineRetryButton}
          >
            <Text style={styles.inlineRetryText}>{recommendationRestartRequired ? "처음부터 다시 찾기" : "1개 다시 불러오기"}</Text>
          </Pressable>
        </View>
      ) : null}
      {hasSearchInput && query.trim().length > 0 && !hasSearchQuery ? (
        <EmptyState description="검색어를 한 글자 더 입력해 주세요." title="두 글자 이상 입력해 주세요" />
      ) : null}
      {!SEARCH_RECOMMENDATIONS_ENABLED && !isSimilarityMode && query.trim() === "" ? (
        <EmptyState description="작품 제목을 두 글자 이상 입력해 감상 기록을 시작해 보세요." title="작품을 검색해 보세요" />
      ) : null}
      {!isSimilarityMode && keywordInputPhase ? (
        <Text accessibilityLiveRegion="polite" style={styles.resultsHint}>
          {keywordInputPhase === "composing" ? "검색어 입력을 마치면 검색할 수 있어요." : "검색을 준비하고 있어요."}
        </Text>
      ) : null}
      {!isSimilarityMode && keywordEmptyReady && !isLoading && !isError && hasSearchQuery && visibleResults.length === 0 && hiddenResults.length > 0 && !showHiddenResults ? (
        <View ref={hiddenResultsEmptyRef}>
          <EmptyState
            title="필터 조건에 맞는 작품이 없어요"
            description={`검색 결과 ${hiddenResults.length}개가 현재 필터 때문에 숨겨졌어요.`}
            actionLabel="필터 없이 보기"
            onAction={revealHiddenResults}
          />
        </View>
      ) : null}
      {!isSimilarityMode && keywordEmptyReady && !isLoading && !isError && hasSearchQuery && visibleResults.length === 0 && hiddenResults.length === 0 ? (
        <EmptyState
          description={searchFilterLimited ? "검색어와 필터는 유지돼요. 다시 시도를 눌러 작품 정보를 확인해 주세요." : hasDiscoveryFilters ? `${discoveryFilterSummary} 조건을 바꾸거나 다른 작품명이나 배우·성우 이름으로 검색해 보세요.` : "다른 작품명이나 배우·성우 이름으로 검색해 보세요."}
          title={searchFilterLimited ? "검색 결과를 모두 확인하지 못했어요" : hasDiscoveryFilters ? "선택한 조건에 맞는 검색 결과가 없습니다" : "검색 결과가 없습니다"}
          {...(!searchFilterLimited && hasDiscoveryFilters ? { actionLabel: "장르·국가 필터 변경", onAction: () => searchBarRef.current?.openFilters() } : {})}
        />
      ) : null}
      {isSimilarityMode && similarAnchor && library.isSuccess && similarSearch.data && !isLoading && !isError &&
      !similarSearch.isFetching && !similarSearch.hasNextPage && !similarSearch.restartRequired &&
      !similarSearch.paginationUnavailable && !similarSearch.isRefetchError && !similarSearch.isFetchNextPageError &&
      displayedResults.length === 0 ? (
        <EmptyState description="분위기나 장르 기준으로 바꾸거나 콘텐츠 유형 제한을 해제해 보세요." title="이 작품과 비슷한 결과를 찾지 못했어요" />
      ) : null}
      {showRecommendationFeed &&
      !recommendationIsLoading &&
      recommendationPreferences.isReady &&
      !library.isError &&
      !personalizedRecommendations.isError &&
      personalizedRecommendations.isExhausted &&
      activeRecommendations.length === 0 ? (
        <EmptyState
          description={hasDiscoveryFilters ? `${discoveryFilterSummary} 조건을 바꾸면 다른 작품을 찾아볼 수 있어요. 추천 제외 설정은 유지됩니다.` : "제외 설정에 맞는 새 작품이 추가되면 추천할 수 있어요."}
          title="현재 조건에 맞는 추천 작품을 모두 확인했어요"
          {...(hasDiscoveryFilters ? { actionLabel: "장르·국가 필터 변경", onAction: () => searchBarRef.current?.openFilters() } : {})}
        />
      ) : null}

      {!isSimilarityMode && hasSearchQuery && !isLoading && (visibleResults.length > 0 || hiddenResults.length > 0) ? (
        <View style={styles.resultsHeader}>
          <Text style={styles.sectionTitle}>검색 결과</Text>
          <Text style={styles.resultsHint}>
            {yearFilter && !showHiddenResults ? `${yearFilter}년 작품만 ` : ""}제목·확인된 별칭이 일치하는 작품을 먼저, 각 그룹은 선택한 날짜순으로 보여줍니다.
          </Text>
        </View>
      ) : null}
      {!isSimilarityMode && hasSearchQuery && !isLoading && hiddenResults.length > 0 ? (
        <View style={styles.hiddenResultsNotice}>
          <Text accessibilityLiveRegion="polite" style={styles.resultsHint}>
            {showHiddenResults
              ? `필터 밖 결과 ${hiddenResults.length}개를 함께 보여주고 있어요.`
              : `필터 조건에 맞지 않아 ${hiddenResults.length}개를 숨겼어요.`}
          </Text>
          <Pressable ref={hiddenResultsToggleRef} accessibilityRole="button" onPress={() => setShowHiddenResults(value => !value)} style={styles.hiddenResultsButton}>
            <Text style={styles.inlineRetryText}>{showHiddenResults ? "필터 적용" : "모두 보기"}</Text>
          </Pressable>
        </View>
      ) : null}

          </View>}
          contentContainerStyle={styles.resultsList}
          style={{ marginHorizontal: -(displayedAsGallery ? spacing.sm : spacing.lg) }}
          data={displayedResults}
          extraData={`${pendingSearchKey ?? ""}:${Array.from(pendingAddIds).join(",")}:${Array.from(pendingCompletedIds).join(",")}:${Array.from(addedRecommendationKeys).join(",")}:${Array.from(addedSearchKeys).join(",")}:${(library.data ?? []).map((row) => `${row.library_item_id}:${row.statuses.join(",")}`).join(";")}:${personalizedRecommendations.isLoadingMore}`}
          ItemSeparatorComponent={displayedAsGallery ? undefined : () => <View style={{ height: spacing.md }} />}
          key={`${hasSearchInput ? "search" : "recommendations"}-${mediaType}-${discoveryFilterKey(hasSearchInput ? discoveryFilters : recommendationFilters)}-${listLayoutKey}`}
          keyExtractor={searchSeasonIdentity}
          numColumns={galleryColumns}
          onScroll={(event) => {
            if (!scrollRestoration.onScroll(event)) return;
            const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
            const previousOffsetY = recommendationScrollState.current.previousOffsetY;
            recommendationScrollState.current.previousOffsetY = contentOffset.y;
            if (isSimilarityMode) {
              if (shouldLoadMoreSimilarOnScroll({ previousOffsetY, offsetY: contentOffset.y, viewportHeight: layoutMeasurement.height, contentHeight: contentSize.height })) loadMoreSimilar();
              return;
            }
            if (!showRecommendationFeed || !recommendationPreferences.isReady || !focused || !online) return;

            const cursor = personalizedRecommendations.recommendationCursor;
            const scrollLoadState = {
              visibleCount: personalizedRecommendations.visibleCount,
              targetCount: personalizedRecommendations.visibleTarget,
              hasMore: personalizedRecommendations.data?.has_more ?? false,
              nextCursor: cursor,
              lastRequestedCursor: recommendationScrollState.current.lastRequestedCursor,
              isExhausted: personalizedRecommendations.isExhausted,
              isLoading: pendingAddIds.size > 0 || personalizedRecommendations.isBatchScheduled ||
                personalizedRecommendations.isInitialLoading || personalizedRecommendations.isLoadingMore || personalizedRecommendations.isRefreshing || personalizedRecommendations.isRefilling,
              hasError: personalizedRecommendations.isError || Boolean(personalizedRecommendations.loadMoreError),
              automaticSearchStopped: personalizedRecommendations.emptyContinuationStopped,
              scrolledDown: previousOffsetY !== null && contentOffset.y > previousOffsetY + 1,
              nearEnd: contentOffset.y + layoutMeasurement.height >= contentSize.height - Math.max(80, layoutMeasurement.height * 0.35)
            };
            if (shouldAutoLoadNextRecommendationBatch(scrollLoadState)) {
              recommendationScrollState.current.lastRequestedCursor = cursor;
              void personalizedRecommendations.loadNextBatch();
            } else if (shouldResumeRecommendationSearchOnScroll(scrollLoadState)) {
              recommendationScrollState.current.lastRequestedCursor = cursor;
              void personalizedRecommendations.retryEmptyContinuation();
            }
          }}
          onEndReached={() => {
            if (isSimilarityMode) {
              return;
            }
            if (
              focused && online &&
              hasSearchInput &&
              hasSearchQuery &&
              search.hasNextPage &&
              !search.isFetchingNextPage
            ) {
              void search.fetchNextPage();
              return;
            }
          }}
          onEndReachedThreshold={0.35}
          scrollEventThrottle={16}
          ListFooterComponent={isSimilarityMode ? (
            similarAnchor && library.isSuccess && similarSearch.data ? (
              <View style={styles.similarFooter}>
                {similarSearch.isFetching ? (
                  <View accessibilityLabel="비슷한 작품을 불러오는 중이에요." accessibilityRole="progressbar" aria-busy={true} style={styles.similarFooterBusy}>
                    <ActivityIndicator color={colors.primary} size="small" />
                    <Text accessibilityLiveRegion="polite" style={styles.similarHint}>{similarSearch.isFetchingNextPage ? "비슷한 작품 12개를 더 불러오는 중이에요." : "비슷한 작품을 새로 찾고 있어요."}</Text>
                  </View>
                ) : similarSearch.restartRequired || similarSearch.paginationUnavailable ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={styles.similarFooterError}>{similarSearch.restartRequired ? "결과를 새로 불러와 주세요." : "추가 결과를 불러올 수 없어요."}</Text>
                    <Pressable accessibilityRole="button" aria-disabled={!focused||!online||!user} disabled={!focused||!online||!user} onPress={refetch} style={({pressed})=>[styles.similarFooterButton,(!focused||!online||!user)&&styles.similarDisabled,pressed&&styles.similarPressed]}>
                      <Text style={styles.similarFooterButtonText}>{similarSearch.restartRequired ? "처음부터 다시 찾기" : "다시 찾기"}</Text>
                    </Pressable>
                  </>
                ) : similarSearch.isRefetchError ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={styles.similarFooterError}>비슷한 작품을 새로 찾지 못했어요. 기존 결과를 유지하고 있어요.</Text>
                    <Pressable accessibilityRole="button" aria-disabled={!focused||!online||!user} disabled={!focused||!online||!user} onPress={refetch} style={({pressed})=>[styles.similarFooterButton,(!focused||!online||!user)&&styles.similarDisabled,pressed&&styles.similarPressed]}>
                      <Text style={styles.similarFooterButtonText}>다시 찾기</Text>
                    </Pressable>
                  </>
                ) : similarSearch.isFetchNextPageError ? (
                  <>
                    <Text accessibilityLiveRegion="polite" style={styles.similarFooterError}>다음 비슷한 작품을 불러오지 못했어요. 다시 시도해 주세요.</Text>
                    <Pressable accessibilityLabel="다음 비슷한 작품 다시 시도" accessibilityRole="button" aria-disabled={!focused||!online||!user} disabled={!focused||!online||!user} onPress={()=>loadMoreSimilar(true)} style={({pressed})=>[styles.similarFooterButton,(!focused||!online||!user)&&styles.similarDisabled,pressed&&styles.similarPressed]}>
                      <Text style={styles.similarFooterButtonText}>다시 시도</Text>
                    </Pressable>
                  </>
                ) : similarSearch.hasNextPage ? (
                  <Pressable accessibilityRole="button" aria-disabled={!focused||!online||!user} disabled={!focused||!online||!user} onPress={()=>loadMoreSimilar()} style={({pressed})=>[styles.similarFooterButton,(!focused||!online||!user)&&styles.similarDisabled,pressed&&styles.similarPressed]}>
                    <Text style={styles.similarFooterButtonText}>비슷한 작품 12개 더 보기</Text>
                  </Pressable>
                ) : displayedResults.length > 0 ? (
                  <Text accessibilityLiveRegion="polite" style={styles.similarFooterEnd}>현재 찾은 비슷한 작품을 모두 확인했어요.</Text>
                ) : null}
              </View>
            ) : null
          ) : hasSearchInput && hasSearchQuery ? (
            search.isFetchingNextPage ? (
              <View accessibilityRole="progressbar" aria-busy={true} style={styles.loadMoreFooter}>
                <ActivityIndicator color={colors.primary} size="small" />
                <Text style={styles.loadMoreText}>다음 검색 결과를 불러오는 중이에요.</Text>
              </View>
            ) : search.isFetchNextPageError ? (
              <View style={styles.loadMoreFooter}>
                <Text style={styles.loadMoreErrorText}>다음 페이지를 불러오지 못했습니다.</Text>
                <Pressable accessibilityRole="button" onPress={() => void search.fetchNextPage()} style={styles.inlineRetryButton}>
                  <Text style={styles.inlineRetryText}>다시 시도</Text>
                </Pressable>
              </View>
            ) : !isError && !search.hasNextPage && displayedResults.length > 0 ? (
              <View style={styles.loadMoreFooter}>
                <Text accessibilityLiveRegion="polite" style={styles.searchEndText}>모든 결과를 확인했습니다.</Text>
              </View>
            ) : null
          ) : showRecommendationFeed ? (
            topUp.active ? (
              <View accessibilityRole="progressbar" aria-busy={true} style={styles.topUpFooter}>
                <View style={{ paddingHorizontal: displayedAsGallery ? spacing.sm : spacing.lg }}>
                  <View style={styles.sharedInset}>
                    <LoadingSkeleton galleryVariant={galleryVariant} variant="recommendation-card" count={topUp.placeholderCount} columns={galleryColumns} />
                  </View>
                </View>
                <View style={styles.loadMoreFooter}>
                  <Text accessibilityLiveRegion="polite" style={styles.loadMoreText}>{topUp.text}</Text>
                </View>
              </View>
            ) : personalizedRecommendations.isLoadingMore ? (
              <View accessibilityRole="progressbar" aria-busy={true} style={styles.loadMoreFooter}>
                <ActivityIndicator color={colors.primary} size="small" />
                <Text accessibilityLiveRegion="polite" style={styles.loadMoreText}>
                  다음 추천 12개를 불러오는 중이에요.
                </Text>
              </View>
            ) : personalizedRecommendations.loadMoreError && !recommendationNeedsContinuation ? (
              <View style={styles.loadMoreFooter}>
                <Text style={styles.loadMoreErrorText}>{personalizedRecommendations.loadMoreError}</Text>
                <Pressable accessibilityRole="button" accessibilityLabel={recommendationRestartRequired ? "최신 추천 처음부터 다시 찾기" : "다음 추천 다시 시도"}
                  aria-disabled={recommendationActionsDisabled} disabled={recommendationActionsDisabled}
                  onPress={event => { if (recommendationRestartRequired) void refreshRecommendations(true, event); else void personalizedRecommendations.retryEmptyContinuation(); }} style={styles.inlineRetryButton}>
                  <Text style={styles.inlineRetryText}>{recommendationRestartRequired ? "처음부터 다시 찾기" : "다시 시도"}</Text>
                </Pressable>
              </View>
            ) : !personalizedRecommendations.unsupportedFilter && personalizedRecommendations.emptyContinuationStopped && activeRecommendations.length > 0 && personalizedRecommendations.data?.has_more && personalizedRecommendations.recommendationCursor ? (
              <Text accessibilityLiveRegion="polite" style={styles.loadMoreText}>
                아래로 스크롤하면 다음 추천을 자동으로 찾습니다.
              </Text>
            ) : canShowRecommendationCompletion({ hasData: Boolean(personalizedRecommendations.data), visibleCount: activeRecommendations.length,
              hasError: personalizedRecommendations.isError || Boolean(personalizedRecommendations.loadMoreError || personalizedRecommendations.refreshError || personalizedRecommendations.refillError || personalizedRecommendations.unsupportedFilter),
              isLoading: recommendationIsLoading || personalizedRecommendations.isLoadingMore || personalizedRecommendations.isRefreshing || personalizedRecommendations.isRefilling,
              stopped: personalizedRecommendations.emptyContinuationStopped, hasMore: personalizedRecommendations.data?.has_more,
              nextCursor: personalizedRecommendations.recommendationCursor, isExhausted: personalizedRecommendations.isExhausted }) ? (
              <Text accessibilityLiveRegion="polite" style={styles.exhaustedFooterText}>
                현재 제공되는 추천 작품을 모두 확인했어요.
              </Text>
            ) : null
          ) : null}
          renderItem={({ item }) => {
            const similarResult = isSimilarContentResult(item) ? item : null;
            const recommendation = isPersonalizedRecommendation(item) ? item : null;
            if (similarResult) {
              const actionState = getSearchAddState(item);
              return displayedAsGallery ? (
                <SearchResultGalleryCard
                variant={galleryLayout.variant} areActionsDisabled={actionState.wishlistDisabled} isActionPending={actionState.isPending} libraryItems={libraryItemsByExternalKey.get(createExternalKey(item))??[]} onAddToWishlist={()=>addResult(item,"wishlist")} onMarkCompleted={()=>addResult(item,"completed")} {...(SEARCH_RECOMMENDATIONS_ENABLED ? { onFindSimilar: ()=>findSimilarFromCard(item) } : {})} onPress={()=>setSelectedSimilar(similarResult)} recommendationReason={similarResult.similarity_reason} result={item}/>
              ) : (
                <SearchResultItem areActionsDisabled={actionState.wishlistDisabled} isActionPending={actionState.isPending} libraryItems={libraryItemsByExternalKey.get(createExternalKey(item))??[]} onAddToWishlist={()=>addResult(item,"wishlist")} onMarkCompleted={()=>addResult(item,"completed")} {...(SEARCH_RECOMMENDATIONS_ENABLED ? { onFindSimilar: ()=>findSimilarFromCard(item) } : {})} onPress={()=>setSelectedSimilar(similarResult)} recommendationReason={similarResult.similarity_reason} result={item}/>
              );
            }

            if (recommendation) {
              const addState = getRecommendationAddState(recommendation);
              const presentation = recommendationPresentations.get(recommendation.canonical_id) ??
                mapRecommendationToCardViewModel(recommendation);
              const canReduceTheme = (recommendation.themes ?? []).some(isUserActionableTheme);
              return displayedAsGallery ? (
                <PersonalizedRecommendationGalleryCard
                  variant={galleryLayout.variant}
                  addLabel={addState.addLabel}
                  completeLabel={addState.completeLabel}
                  isAddDisabled={addState.disabled}
                  onAddToLibrary={() => addRecommendationResult(recommendation, "wishlist")}
                  onMarkCompleted={() => addRecommendationResult(recommendation, "completed")}
                  onOpenQuickView={() => setSelectedRecommendation(recommendation)}
                  onNotInterested={() => void markRecommendationNotInterested(recommendation)}
                  onMoreLikeThis={() => void findMoreLikeRecommendation(recommendation)}
                  {...(canReduceTheme ? { onReduceTheme: () => chooseThemeToReduce(recommendation) } : {})}
                  presentation={presentation}
                  result={recommendation}
                />
              ) : (
                <PersonalizedRecommendationListItem
                  addLabel={addState.addLabel}
                  completeLabel={addState.completeLabel}
                  isAddDisabled={addState.disabled}
                  onAddToLibrary={() => addRecommendationResult(recommendation, "wishlist")}
                  onMarkCompleted={() => addRecommendationResult(recommendation, "completed")}
                  onOpenQuickView={() => setSelectedRecommendation(recommendation)}
                  onNotInterested={() => void markRecommendationNotInterested(recommendation)}
                  onMoreLikeThis={() => void findMoreLikeRecommendation(recommendation)}
                  {...(canReduceTheme ? { onReduceTheme: () => chooseThemeToReduce(recommendation) } : {})}
                  presentation={presentation}
                  result={recommendation}
                />
              );
            }

            const actionState = getSearchAddState(item);
            return displayedAsGallery ? (
              <SearchResultGalleryCard
                variant={galleryLayout.variant}
                areActionsDisabled={actionState.wishlistDisabled}
                isActionPending={actionState.isPending}
                libraryItems={libraryItemsByExternalKey.get(createExternalKey(item)) ?? []}
                onAddToWishlist={() => addResult(item, "wishlist")}
                onMarkCompleted={() => addResult(item, "completed")}
                {...(SEARCH_RECOMMENDATIONS_ENABLED ? { onFindSimilar: () => findSimilarFromCard(item) } : {})}
                {...(keywordResultsActive ? { focusTarget: searchReturn.itemProps(item) } : {})}
                onPress={() => openKeywordResult(item)}
                result={item}
              />
            ) : (
              <SearchResultItem
                areActionsDisabled={actionState.wishlistDisabled}
                isActionPending={actionState.isPending}
                libraryItems={libraryItemsByExternalKey.get(createExternalKey(item)) ?? []}
                onAddToWishlist={() => addResult(item, "wishlist")}
                onMarkCompleted={() => addResult(item, "completed")}
                {...(SEARCH_RECOMMENDATIONS_ENABLED ? { onFindSimilar: () => findSimilarFromCard(item) } : {})}
                {...(keywordResultsActive ? { focusTarget: searchReturn.itemProps(item) } : {})}
                onPress={() => openKeywordResult(item)}
                result={item}
              />
            );
          }}
        />
        )}
      </View>
      </View>
      <RecommendationQuickViewModal
        completeLabel={selectedRecommendation ? getRecommendationAddState(selectedRecommendation).completeLabel : "완료"}
        onMarkCompleted={(item) => { setSelectedRecommendation(null); addRecommendationResult(item, "completed"); }}
        addLabel={selectedRecommendation ? getRecommendationAddState(selectedRecommendation).addLabel : "추가"}
        isAddDisabled={selectedRecommendation ? getRecommendationAddState(selectedRecommendation).disabled : true}
        item={searchFilterPreferences.isReady ? selectedRecommendation : null}
        onAdd={(item) => {
          setSelectedRecommendation(null);
          addRecommendationResult(item);
        }}
        onClose={() => setSelectedRecommendation(null)}
        onNotInterested={(item) => void markRecommendationNotInterested(item)}
        onMoreLikeThis={(item) => void findMoreLikeRecommendation(item)}
        onOpenDetails={(item) => {
          setSelectedRecommendation(null);
          openResult(item);
        }}
        {...(selectedRecommendation?.themes?.some(isUserActionableTheme) ? { onReduceTheme: chooseThemeToReduce } : {})}
        presentation={selectedRecommendation
          ? recommendationPresentations.get(selectedRecommendation.canonical_id) ?? mapRecommendationToCardViewModel(selectedRecommendation)
          : null}
      />
      <ThemeReductionSheet
        onClose={() => setThemeReductionTarget(null)}
        onSelect={(theme) => void reduceRecommendationTheme(theme)}
        submittingThemeKey={submittingThemeKey}
        themes={themeReductionTarget?.themes ?? []}
        visible={searchFilterPreferences.isReady && themeReductionTarget !== null}
      />
      <RecommendationExclusionSheet
        excludedGenres={recommendationPreferences.excludedGenres}
        excludedThemeKeys={recommendationPreferences.excludedThemeKeys}
        isSaving={recommendationPreferences.isSaving}
        onClose={() => setRecommendationExclusionsVisible(false)}
        onToggleGenre={(key) => void toggleRecommendationExclusion("genre", key)}
        onToggleTheme={(key) => void toggleRecommendationExclusion("theme", key)}
        visible={searchFilterPreferences.isReady && recommendationExclusionsVisible}
      />
      <SimilarContentQuickViewModal areActionsDisabled={selectedSimilar?getSearchAddState(selectedSimilar).wishlistDisabled:true} isActionPending={selectedSimilar?getSearchAddState(selectedSimilar).isPending:false} item={searchFilterPreferences.isReady && library.isSuccess ? selectedSimilar : null} onAddToWishlist={(item)=>{setSelectedSimilar(null);addResult(item,"wishlist");}} onMarkCompleted={(item)=>{setSelectedSimilar(null);addResult(item,"completed");}} onClose={()=>setSelectedSimilar(null)} onFindSimilar={(item)=>{setSelectedSimilar(null);findSimilarFromCard(item);}} onOpenDetails={(item)=>{setSelectedSimilar(null);openResult(item);}} />
    </View>
  );
}

function createExternalKey(result: SearchResult): string {
  return getSearchExternalKey(result);
}

function isPersonalizedRecommendation(
  result: SearchResult
): result is PersonalizedRecommendation {
  return "canonical_id" in result && typeof result.canonical_id === "string";
}

function isSimilarContentResult(result: SearchResult): result is SimilarContentResult {
  return "similarity_reason" in result && typeof result.similarity_reason === "string";
}

function focusLabel(focus: SimilarityFocus): string {
  return ({balanced:"균형",mood:"분위기",story:"스토리",setting:"세계관",relationship:"관계성",genre:"장르",character:"캐릭터"})[focus];
}

function isResultAlreadyAdded(
  result: SearchResult,
  libraryItemsByExternalKey: Map<string, LibraryListItem[]>,
  addedSearchKeys: Set<string>,
  addedRecommendationKeys: Set<string>
): boolean {
  const key = createExternalKey(result);
  if (addedSearchKeys.has(searchSeasonIdentity(result)) || (result.season_number == null && addedRecommendationKeys.has(key))) return true;

  const match = matchLibraryItemForSeason(
    libraryItemsByExternalKey.get(key) ?? [],
    result.season_number
  );

  // A season card counts as added only when that exact season is registered — a
  // whole-work row from before migration 0021 must not disable its add button.
  // A non-season card keeps the old behaviour: any row for the work counts.
  return typeof result.season_number === "number" ? match.kind === "season" : match.kind !== "none";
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
  pageTitle: {
    ...typography.display,
    color: colors.text
  },
  compactSearchHeading: { alignItems: "center", flexDirection: "row", gap: spacing.xl },
  compactSearchTools: { flex: 1, minWidth: 0 },
  compactControls: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", columnGap: spacing.lg },
  shortcutToggle: { alignItems: "center", flexDirection: "row", gap: spacing.xs, minHeight: 44, paddingHorizontal: spacing.sm },
  shortcutToggleText: { ...typography.caption, color: colors.textMuted },
  compactRecommendationHeader: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", columnGap: spacing.md },
  compactRecommendationHeading: { alignItems: "center", flex: 1, minWidth: 280 },
  compactRecommendationText: { minWidth: 0 },
  tabletHeaderNote: { width: "100%" },
  searchTools: {
    marginHorizontal: -spacing.lg,
    zIndex: 1000
  },
  sharedInset: {
    marginHorizontal: -spacing.lg
  },
  partial: {
    color: colors.warning,
    fontSize: 12,
    fontWeight: "700",
    paddingBottom: spacing.sm
  },
  peopleSection: {
    gap: spacing.sm,
    paddingBottom: spacing.sm
  },
  historySection: {
    gap: spacing.sm,
    paddingBottom: spacing.sm
  },
  historyHeaderRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between"
  },
  historyClearText: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700"
  },
  historyChipList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  historyChip: { minHeight: 44,
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.xs,
    maxWidth: 220,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  compactHistoryChip: { paddingVertical: 0 },
  historyChipLabel: {
    minHeight:44, minWidth:44, justifyContent:"center",
    flexShrink: 1
  },
  historyChipText: {
    ...typography.caption,
    color: colors.text
  },
  viewToolbar: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingBottom: spacing.sm
  },
  viewButton: { minHeight: 44,
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  viewButtonSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  viewButtonText: {
    color: colors.textMuted,
    fontWeight: "700"
  },
  viewButtonTextSelected: {
    color: colors.surface
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: "900"
  },
  peopleList: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  personChip: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: spacing.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  personName: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800"
  },
  personMeta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "700"
  },
  resultsHeader: {
    gap: spacing.sm,
    paddingBottom: spacing.sm
  },
  hiddenResultsNotice: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingBottom: spacing.sm
  },
  hiddenResultsButton: {
    minHeight: 44,
    justifyContent: "center",
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: spacing.md
  },
  similarHeader: { gap: spacing.sm, paddingBottom: spacing.sm },
  similarTitle: { ...typography.headline, color: colors.text },
  similarHint: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
  similarStatus: { ...typography.caption, color: colors.textMuted, fontVariant: ["tabular-nums"] },
  similarPriorityBadge: { alignSelf: "flex-start", backgroundColor: colors.primarySoft, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  similarPriorityText: { ...typography.label, color: colors.primary },
  similarControlGroup: { gap: spacing.xs },
  similarFocusGroup: { borderTopColor: colors.border, borderTopWidth: StyleSheet.hairlineWidth, gap: spacing.xs, paddingTop: spacing.sm },
  similarControlLabel: { ...typography.label, color: colors.text },
  similarFilters: { flexDirection: "row", flexWrap: "wrap", gap: spacing.xs },
  similarChip: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "center", borderColor: colors.border, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  similarChipSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  similarChipText: { ...typography.label, color: colors.textMuted },
  similarChipTextSelected: { color: colors.surface },
  similarPressed: { opacity: 0.72 },
  similarDisabled: { opacity: 0.5 },
  similarFooter: { alignItems: "center", gap: spacing.sm, minHeight: 64, paddingHorizontal: spacing.lg, paddingVertical: spacing.md },
  similarFooterBusy: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, justifyContent: "center" },
  similarFooterButton: { alignItems: "center", borderColor: colors.primary, borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, justifyContent: "center", minHeight: 44, minWidth: 44, paddingHorizontal: spacing.lg, paddingVertical: spacing.sm },
  similarFooterButtonText: { ...typography.label, color: colors.primary, textAlign: "center" },
  similarFooterError: { ...typography.caption, color: colors.danger, textAlign: "center" },
  similarFooterEnd: { ...typography.caption, color: colors.textMuted, textAlign: "center" },
  appliedChip: { minHeight: 44, justifyContent: "center", backgroundColor: colors.primarySoft, borderRadius: radius.md, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  appliedChipText: { color: colors.primary, fontSize: 11, fontWeight: "800" },
  anchorDialog: { backgroundColor: colors.surface, borderColor: colors.border, borderRadius: radius.md, borderWidth: 1, gap: spacing.sm, marginBottom: spacing.sm, padding: spacing.md },
  anchorOptions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  anchorOption: { minHeight: 44, borderColor: colors.border, borderRadius: radius.md, borderWidth: 1, minWidth: 180, padding: spacing.sm },
  anchorTitle: { color: colors.text, fontSize: 13, fontWeight: "900" },
  recommendationHeaderRow: {
    alignItems: "flex-start",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  recommendationHeaderText: {
    flex: 1,
    gap: spacing.xs,
    minWidth: 240
  },
  recommendationFilterRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  discoverySummary: {
    maxWidth: "100%",
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    paddingBottom: spacing.xs
  },
  discoverySummaryText: {
    color: colors.primary,
    flex: 1,
    fontSize: 12,
    fontWeight: "700"
  },
  discoveryClearButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: spacing.sm
  },
  discoveryFilterSelected: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary
  },
  recommendationFilterButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.md
  },
  recommendationFilterButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800"
  },
  recommendationTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "900"
  },
  refreshButton: { minHeight: 44,
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.xs,

    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  refreshButtonPressed: {
    backgroundColor: colors.primarySoft
  },
  refreshButtonDisabled: {
    opacity: 0.55
  },
  refreshButtonText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "900"
  },
  recommendationNotice: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "700"
  },
  recommendationLoadingBanner: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    marginBottom: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  recommendationLoadingText: {
    flex: 1,
    gap: 2
  },
  recommendationLoadingTitle: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "900"
  },
  recommendationLoadingDescription: {
    color: colors.text,
    fontSize: 12,
    lineHeight: 17
  },
  liveStatus: {
    height: 1,
    opacity: 0,
    position: "absolute",
    width: 1
  },
  inlineError: {
    alignItems: "center",
    backgroundColor: colors.dangerSoft,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
    marginBottom: spacing.sm,
    padding: spacing.sm
  },
  inlineErrorText: {
    color: colors.danger,
    flex: 1,
    fontSize: 12,
    fontWeight: "700"
  },
  inlineRetryButton: { minHeight: 44,
    backgroundColor: colors.surface,
    borderColor: colors.danger,
    borderRadius: radius.sm,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  inlineRetryText: {
    color: colors.danger,
    fontSize: 11,
    fontWeight: "900"
  },
  resultsHint: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700"
  },
  listContainer: {
    flex: 1
  },
  filterStatusContent: { flexGrow: 1 },
  resultsList: {
    paddingBottom: spacing.xxl
  },
  topUpFooter: {
    paddingVertical: spacing.md
  },
  loadMoreFooter: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "center",
    minHeight: 64,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md
  },
  loadMoreText: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700"
  },
  searchEndText: {
    ...typography.caption,
    color: colors.textMuted,
    flexShrink: 1,
    textAlign: "center"
  },
  loadMoreErrorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700"
  },
  exhaustedFooterText: {
    color: colors.textMuted,
    fontSize: 12,
    padding: spacing.lg,
    textAlign: "center"
  }
});
