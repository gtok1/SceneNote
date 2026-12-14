import { moveFocusIfInside } from "@/utils/webFocus";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFocusEffect, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Alert, Keyboard, KeyboardAvoidingView, Platform, Pressable, RefreshControl, StyleSheet, Text, TextInput, useWindowDimensions, View, type GestureResponderEvent } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { FlashList, type FlashListRef } from "@shopify/flash-list";
import { useAtom } from "jotai";

import { revealedSpoilerPinIdsAtom } from "@/atoms/spoilerAtom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { PinDetailPanel } from "@/components/pins/PinDetailPanel";
import { PinFilterChip, PinFilterPanel } from "@/components/pins/PinFilterPanel";
import { PinGalleryCard } from "@/components/pins/PinGalleryCard";
import { PinListCard } from "@/components/pins/PinListCard";
import { PinGroupHeader } from "@/components/pins/PinGroupHeader";
import { PinShareCard } from "@/components/pins/PinShareCard";
import { PinViewToggle } from "@/components/pins/PinViewToggle";
import { EXTENDED_FEATURES_ENABLED } from "@/constants/features";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useHydrated } from "@/hooks/useHydrated";
import { useTags } from "@/hooks/useTags";
import { useAllPins, usePinsByTag } from "@/hooks/useTimelinePins";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { queryKeys } from "@/lib/query";
import { usePinsUiStore } from "@/stores/pinsUiStore";
import { useAppUIStore } from "@/stores/appUIStore";
import { useAuthStore } from "@/stores/authStore";
import type { EmotionType, PinSortMode, TimelinePin } from "@/types/pins";
import { ALL_GENRE_FILTER } from "@/utils/genre";
import { HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { isUncachedReadPaused, READ_OFFLINE_MESSAGE } from "@/utils/readRetry";
import {
  buildPinListRows, createEmotionFilterOptions, createPinGenreOptions, createPinPanelTimeline, filterPins, findPinRowIndex,
  getPinFilterSummary, getPinGalleryRowSpan, getPinsLayout, getPinViewPresentation, PIN_SORT_OPTIONS, PIN_VIEW_COPY,
  PINS_SCREEN_COPY, pinResultSummary, type PinListRow
} from "@/utils/pinListUi";
import { sharePinCardImage } from "@/utils/pinShare";
import { sortPins } from "@/utils/pinSort";
import { userFacingErrorMessage } from "@/utils/profileDashboard";

export default function PinsScreen() {
  const owner = useAuthStore(state => state.user?.id ?? null);
  return <AccountPinsScreen key={owner ?? "anonymous"} owner={owner} />;
}

function AccountPinsScreen({ owner }: { owner: string | null }) {
  const addToast = useAppUIStore((state) => state.addToast);
  const insets = useSafeAreaInsets();
  const { width: windowWidth, fontScale } = useWindowDimensions();
  const hydrated = useHydrated();
  const width = hydrated ? windowWidth : 0;
  const layout = getPinsLayout(width);
  const viewMode = usePinsUiStore((state) => state.viewMode);
  const setViewMode = usePinsUiStore((state) => state.setViewMode);
  const view = useMemo(() => getPinViewPresentation({ viewMode, width, fontScale }), [viewMode, width, fontScale]);
  const [sortMode, setSortMode] = useState<PinSortMode>("latest");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedTagId, setSelectedTagId] = useState<string | null>(null);
  const [selectedEmotion, setSelectedEmotion] = useState<EmotionType | "all">("all");
  const [genreFilter, setGenreFilter] = useState(ALL_GENRE_FILTER);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedPinId, setSelectedPinId] = useState<string | null>(null);
  const [revealedSpoilers, setRevealedSpoilers] = useAtom(revealedSpoilerPinIdsAtom);
  useFocusEffect(useCallback(() => () => setRevealedSpoilers(new Set()), [setRevealedSpoilers]));
  const plainShareRef = useRef<View | null>(null);
  const maskedShareRef = useRef<View | null>(null);
  const listRef = useRef<FlashListRef<PinListRow>>(null);
  const searchInputRef = useRef<TextInput>(null);
  const filterButtonRef = useRef<View>(null);
  const allPins = useAllPins();
  const taggedPins = usePinsByTag(selectedTagId ?? undefined);
  const activeQuery = selectedTagId ? taggedPins : allPins;
  const pullToRefresh = usePullToRefresh([activeQuery.refetch]);
  const tags = useTags();
  const client = useQueryClient();
  const tagsQuery = owner
    ? client.getQueryCache().find({ queryKey: queryKeys.tags.all(owner), exact: true })
    : undefined;
  const currentTagsQuery = useRef(tagsQuery);
  currentTagsQuery.current = tagsQuery;
  const tagReadPending = useRef<{ query: typeof tagsQuery } | null>(null);
  const alive = useRef(false);
  useEffect(() => {
    alive.current = true;
    return () => { alive.current = false; };
  }, []);
  const retryTags = () => {
    const auth = useAuthStore.getState();
    if (!owner || !alive.current || auth.isLoading || auth.user?.id !== owner || !tagsQuery ||
        currentTagsQuery.current !== tagsQuery || tags.isFetching || tagsQuery.state.fetchStatus === "fetching" ||
        tagReadPending.current?.query === tagsQuery ||
        client.getQueryCache().find({ queryKey: queryKeys.tags.all(owner), exact: true }) !== tagsQuery) return;
    const operation = { query: tagsQuery };
    tagReadPending.current = operation;
    void tags.refetch({ cancelRefetch: false }).finally(() => {
      if (tagReadPending.current === operation) tagReadPending.current = null;
    });
  };
  const router = useRouter();

  const activePins = activeQuery.data;
  const facetPins = useMemo(
    () => activePins === undefined ? null : filterPins(activePins, { query: searchQuery, emotion: "all", genre: genreFilter }),
    [activePins, searchQuery, genreFilter]
  );
  const filteredPins = useMemo(
    () => filterPins(activePins ?? [], { query: searchQuery, emotion: selectedEmotion, genre: genreFilter }),
    [activePins, searchQuery, selectedEmotion, genreFilter]
  );
  const sortedPins = useMemo(() => sortPins(filteredPins, sortMode), [filteredPins, sortMode]);
  const rows = useMemo(() => buildPinListRows(sortedPins, sortMode), [sortedPins, sortMode]);
  const emotionOptions = useMemo(() => createEmotionFilterOptions(facetPins, selectedEmotion), [facetPins, selectedEmotion]);
  const genreOptions = useMemo(() => createPinGenreOptions(activePins ?? [], genreFilter), [activePins, genreFilter]);
  const filterSummary = useMemo(
    () => getPinFilterSummary({ query: searchQuery, emotion: selectedEmotion, genre: genreFilter, tagId: selectedTagId }),
    [searchQuery, selectedEmotion, genreFilter, selectedTagId]
  );
  const pressAction = view.pressAction;

  const selectedPin = useMemo(
    () => sortedPins.find((pin) => pin.id === selectedPinId) ?? sortedPins[0] ?? null,
    [selectedPinId, sortedPins]
  );
  const panelTimeline = useMemo(() => view.showDetailPanel && selectedPin ? createPinPanelTimeline({
    pins: filteredPins, selectedId: selectedPin.id, mode: sortMode,
    filtered: filterSummary.hasActive, revealedIds: revealedSpoilers
  }) : null, [view.showDetailPanel, selectedPin, filteredPins, sortMode, filterSummary.hasActive, revealedSpoilers]);

  useEffect(() => {
    if (!sortedPins.length) {
      setSelectedPinId(null);
      return;
    }
    if (!selectedPinId || !sortedPins.some((pin) => pin.id === selectedPinId)) {
      setSelectedPinId(sortedPins[0]?.id ?? null);
    }
  }, [selectedPinId, sortedPins]);

  const initialReadPaused = isUncachedReadPaused(activeQuery);
  const { isError, isLoading } = activeQuery;
  const onPressPin = useCallback((id: string) => {
    if (pressAction === "open") router.push({ pathname: "/pins/[id]", params: { id } });
    else setSelectedPinId(id);
  }, [pressAction, router]);
  const openContent = useCallback((id: string) => {
    router.push({ pathname: "/content/[id]", params: { id } });
  }, [router]);
  const selectFromPanel = useCallback((id: string) => {
    setSelectedPinId(id);
    const index = findPinRowIndex(rows, id);
    if (index >= 0) void listRef.current?.scrollToIndex({ index, animated: true, viewPosition: 0.3 }).catch(() => undefined);
  }, [rows]);
  const focusFilterTrigger = useCallback((event?: GestureResponderEvent) => {
    if (Platform.OS !== "web" || !event) return;
    moveFocusIfInside(event.currentTarget, filterButtonRef.current, document.activeElement);
  }, []);
  const resetPanelFilters = useCallback((event?: GestureResponderEvent) => {
    focusFilterTrigger(event);
    setGenreFilter(ALL_GENRE_FILTER);
    setSelectedTagId(null);
  }, [focusFilterTrigger]);
  const showAll = useCallback((event?: GestureResponderEvent) => {
    focusFilterTrigger(event);
    setSearchQuery("");
    setSelectedEmotion("all");
    resetPanelFilters();
  }, [focusFilterTrigger, resetPanelFilters]);
  const retry = () => { void activeQuery.refetch(); };
  const revealSpoiler = (pin: TimelinePin) => {
    setRevealedSpoilers((previous) => new Set([...previous, pin.id]));
  };

  const sharePin = (pinToShare: TimelinePin) => {
    if (Platform.OS === "web") return;

    const capture = async (maskMemo: boolean) => {
      try {
        await sharePinCardImage(maskMemo ? maskedShareRef : plainShareRef);
      } catch (error) {
        console.error("Pin share failed:", error);
        addToast(userFacingErrorMessage(error, "핀 이미지를 공유하지 못했어요. 잠시 후 다시 시도해 주세요."), "error");
      }
    };

    if (!pinToShare.is_spoiler) {
      void capture(false);
      return;
    }

    Alert.alert("스포일러 핀이에요", "메모를 가린 카드로 공유할까요?", [
      { text: "취소", style: "cancel" },
      { text: "가리고 공유", onPress: () => void capture(true) },
      { text: "그대로 공유", onPress: () => void capture(false) }
    ]);
  };


  const filterButton = (
    <Pressable
      ref={filterButtonRef}
      accessibilityRole="button"
      accessibilityLabel={filterSummary.buttonAccessibilityLabel}
      aria-expanded={filtersOpen}
      onPress={() => setFiltersOpen((open) => !open)}
      style={({ pressed }) => [
        styles.filterButton, (filtersOpen || filterSummary.panelCount > 0) && styles.filterActive,
        pressed && styles.pressed
      ]}
    >
      <Ionicons accessible={false} color={filtersOpen || filterSummary.panelCount > 0 ? colors.primary : colors.textMuted} name="options-outline" size={18} />
      <Text style={[styles.filterText, (filtersOpen || filterSummary.panelCount > 0) && styles.activeText]}>{filterSummary.buttonLabel}</Text>
    </Pressable>
  );
  const sortControl = (
    <SegmentedControl
      accessibilityLabel={PINS_SCREEN_COPY.sortLabel}
      options={PIN_SORT_OPTIONS}
      value={sortMode}
      onChange={setSortMode}
      stretch={layout.stackTools}
    />
  );
  const viewToggle = <PinViewToggle value={viewMode} onChange={setViewMode} />;
  const listHeader = (
    <View style={[styles.listHeader, view.gallery && styles.galleryInset]}>
      <View style={styles.headerCopy}>
        <Text accessibilityRole="header" style={styles.title}>{PINS_SCREEN_COPY.title}</Text>
        <Text style={styles.subtitle}>{PINS_SCREEN_COPY.subtitle}</Text>
      </View>
      <View style={[styles.tools, layout.stackTools && styles.stackTools]}>
        <View style={[styles.searchBox, !layout.stackTools && styles.searchFlex]}>
          <Ionicons accessible={false} color={colors.textMuted} name="search" size={18} />
          <TextInput
            ref={searchInputRef}
            accessibilityLabel={PINS_SCREEN_COPY.searchLabel}
            autoCapitalize="none"
            autoCorrect={false}
            onChangeText={setSearchQuery}
            onSubmitEditing={Keyboard.dismiss}
            placeholder={PINS_SCREEN_COPY.searchPlaceholder}
            placeholderTextColor={colors.textSubtle}
            returnKeyType="search"
            style={styles.searchInput}
            value={searchQuery}
          />
          {searchQuery ? (
            <Pressable accessibilityRole="button" accessibilityLabel={PINS_SCREEN_COPY.clearSearch} hitSlop={13}
              onPress={event => {
                if (Platform.OS === "web") {
                  moveFocusIfInside(event.currentTarget, searchInputRef.current, document.activeElement);
                }
                setSearchQuery("");
              }} style={({ pressed }) => pressed && styles.pressed}>
              <Ionicons accessible={false} color={colors.textMuted} name="close-circle" size={18} />
            </Pressable>
          ) : null}
        </View>
        {layout.stackTools ? (
          <View style={styles.secondaryTools}>
            <View style={styles.sortFlex}>{sortControl}</View>
            <View style={styles.viewAndFilter}>{viewToggle}{filterButton}</View>
          </View>
        ) : <>{sortControl}{viewToggle}{filterButton}</>}
      </View>
      {filtersOpen ? (
        <PinFilterPanel
          genreOptions={genreOptions} selectedGenre={genreFilter} onSelectGenre={setGenreFilter}
          tags={tags.data ?? []} tagStatus={tags.status}
          tagsFetching={tags.isFetching} onRetryTags={retryTags}
          selectedTagId={selectedTagId} onSelectTag={setSelectedTagId}
          showReset={filterSummary.panelCount > 0} onReset={resetPanelFilters}
        />
      ) : null}
      <View accessibilityLabel={PINS_SCREEN_COPY.emotionGroupLabel} style={styles.chips}>
        {emotionOptions.map((option) => (
          <PinFilterChip key={option.value} label={option.text} accessibilityLabel={option.accessibilityLabel}
            selected={selectedEmotion === option.value}
            onPress={() => setSelectedEmotion(selectedEmotion === option.value ? "all" : option.value)} />
        ))}
      </View>
      <View style={styles.results}>
        <Text accessibilityLiveRegion="polite" style={styles.resultCount}>
          {pinResultSummary({ shown: sortedPins.length, total: activePins === undefined ? null : allPins.data?.length ?? null, filtered: filterSummary.hasActive }) ?? ""}
        </Text>
        {filterSummary.hasActive ? (
          <Pressable accessibilityRole="button" onPress={showAll} style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}>
            <Text style={styles.textButtonLabel}>{PINS_SCREEN_COPY.showAll}</Text>
          </Pressable>
        ) : null}
      </View>
      {isError && sortedPins.length > 0 ? (
        <View style={styles.noticeRow}>
          <Text accessibilityLiveRegion="polite" style={styles.notice}>{PINS_SCREEN_COPY.partialError}</Text>
          <Pressable accessibilityRole="button" onPress={retry} style={({ pressed }) => [styles.textButton, pressed && styles.pressed]}>
            <Text style={styles.textButtonLabel}>{PINS_SCREEN_COPY.retry}</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={0}
      style={[styles.shell, { paddingTop: insets.top }]}>
      <View style={[styles.page, { paddingHorizontal: layout.gutter }]}>
        <View style={[styles.contentGrid, { gap: layout.gap }]}>
          <View style={styles.mainColumn}>
            <FlashList
              refreshControl={Platform.OS !== "web" ? <RefreshControl refreshing={pullToRefresh.refreshing} onRefresh={pullToRefresh.onRefresh} tintColor={colors.primary} /> : undefined}
              key={viewMode}
              ref={listRef}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              keyboardDismissMode="on-drag"
              ListEmptyComponent={
                <View style={[styles.listEmpty, view.gallery && styles.galleryInset]}>
                  {initialReadPaused ? (
                    <View accessibilityLiveRegion="polite" aria-live="polite">
                      <ErrorState message={READ_OFFLINE_MESSAGE} onRetry={retry} />
                    </View>
                  ) : isLoading ? (
                    <View style={styles.sharedInset}>
                      {view.gallery ? (
                        <LoadingSkeleton variant="recommendation-card" count={view.numColumns * 2} columns={view.numColumns}
                          accessibilityLabel={PIN_VIEW_COPY.loading} />
                      ) : <LoadingSkeleton variant="pin-item" count={5} />}
                    </View>
                  ) : isError ? (
                    <ErrorState onRetry={retry} />
                  ) : filterSummary.hasActive ? (
                    <EmptyState title={PINS_SCREEN_COPY.noResultTitle} description={PINS_SCREEN_COPY.noResultDescription}
                      actionLabel={PINS_SCREEN_COPY.showAll} onAction={showAll} />
                  ) : (
                    <EmptyState title={PINS_SCREEN_COPY.emptyTitle} description={PINS_SCREEN_COPY.emptyDescription}
                      actionLabel={PINS_SCREEN_COPY.emptyAction} onAction={() => router.push("/library")} />
                  )}
                </View>
              }
              ListHeaderComponent={listHeader}
              ItemSeparatorComponent={view.gallery ? undefined : () => <View style={styles.pinSeparator} />}
              contentContainerStyle={styles.pinFlashContent}
              data={rows}
              drawDistance={520}
              numColumns={view.numColumns}
              overrideItemLayout={(itemLayout, row, _index, maxColumns) => {
                itemLayout.span = getPinGalleryRowSpan(row, maxColumns);
              }}
              extraData={{
                selectedId: selectedPin?.id ?? null, revealedSpoilers, pressAction, posterWidth: layout.posterWidth, sortMode,
                viewMode, numColumns: view.numColumns
              }}
              keyExtractor={(row) => row.key}
              getItemType={(row) => row.type}
              renderItem={({ item: row }) => view.gallery ? (row.type === "group" ? (
                <View style={styles.galleryInset}><PinGroupHeader row={row} onPress={openContent} /></View>
              ) : (
                <PinGalleryCard pin={row.pin} spoilerRevealed={revealedSpoilers.has(row.pin.id)}
                  variant={row.grouped ? "scene" : "poster"} onPressPin={onPressPin} />
              )) : row.type === "group" ? (
                <PinGroupHeader row={row} onPress={openContent} />
              ) : (
                <PinListCard
                  pin={row.pin} selected={selectedPin?.id === row.pin.id} spoilerRevealed={revealedSpoilers.has(row.pin.id)}
                  pressAction={pressAction} posterWidth={layout.posterWidth} padding={layout.cardPadding} onPressPin={onPressPin}
                  variant={row.grouped ? "grouped" : "full"}
                />
              )}
              style={view.gallery ? styles.galleryFlashList : styles.pinFlashList}
            />
          </View>
          {view.showDetailPanel ? (
            <PinDetailPanel
              width={layout.detailPanelWidth}
              spoilerRevealed={selectedPin ? revealedSpoilers.has(selectedPin.id) : false}
              canShare={EXTENDED_FEATURES_ENABLED && Platform.OS !== "web"}
              onOpenDetail={() => selectedPin && router.push({ pathname: "/pins/[id]", params: { id: selectedPin.id } })}
              onRevealSpoiler={() => selectedPin && revealSpoiler(selectedPin)}
              onShare={() => selectedPin && sharePin(selectedPin)}
              timeline={panelTimeline}
              onSelectTimelinePin={selectFromPanel}
              onOpenContent={() => selectedPin && openContent(selectedPin.content_id)}
              onAddPin={() => selectedPin && router.push({ pathname: "/pins/new", params: { contentId: selectedPin.content_id, episodeId: selectedPin.episode_id ?? "" } })}
              onOpenAllPins={() => selectedPin && router.push({ pathname: "/content/[id]/pins", params: { id: selectedPin.content_id } })}
              pin={selectedPin}
            />
          ) : null}
        </View>
      </View>
      {EXTENDED_FEATURES_ENABLED && selectedPin ? (
        <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden pointerEvents="none" style={styles.captureLayer}>
          <PinShareCard maskMemo={selectedPin.is_spoiler && !revealedSpoilers.has(selectedPin.id)} pin={selectedPin} ref={plainShareRef} />
          <PinShareCard maskMemo pin={selectedPin} ref={maskedShareRef} />
        </View>
      ) : null}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  shell: { backgroundColor: colors.background, flex: 1 },
  page: {
    alignSelf: "center", flex: 1, maxWidth: HOME_CONTENT_MAX_WIDTH, paddingTop: spacing.md, width: "100%"
  },
  contentGrid: { alignSelf: "center", flex: 1, flexDirection: "row", width: "100%" },
  mainColumn: { flex: 1, minWidth: 0 },
  listHeader: { gap: spacing.md, paddingBottom: spacing.lg },
  headerCopy: { gap: spacing.xs },
  title: { ...typography.display, color: colors.text },
  subtitle: { ...typography.body, color: colors.textMuted },
  tools: { flexDirection: "row", alignItems: "center", gap: spacing.sm },
  stackTools: { flexDirection: "column", alignItems: "stretch" },
  secondaryTools: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm },
  sortFlex: { flexGrow: 1 },
  viewAndFilter: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginLeft: "auto" },
  searchBox: {
    alignItems: "center", backgroundColor: colors.surface, borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, flexDirection: "row",
    gap: spacing.sm, minHeight: 48, paddingHorizontal: spacing.lg, minWidth: 0
  },
  searchFlex: { flex: 1 },
  searchInput: { ...typography.body, color: colors.text, flex: 1, minWidth: 0, paddingVertical: spacing.sm },
  filterButton: {
    minHeight: 44, borderRadius: radius.pill, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: colors.surface, flexDirection: "row", alignItems: "center", gap: spacing.sm,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm
  },
  filterActive: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  filterText: { ...typography.label, color: colors.textMuted },
  activeText: { color: colors.primary },
  pressed: { opacity: 0.72 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  results: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.md },
  resultCount: { ...typography.caption, color: colors.textMuted, fontVariant: ["tabular-nums"] },
  textButton: { minHeight: 44, minWidth: 44, justifyContent: "center", paddingHorizontal: spacing.sm },
  textButtonLabel: { ...typography.label, color: colors.primary },
  noticeRow: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm },
  notice: { ...typography.caption, color: colors.textMuted, flexShrink: 1 },
  pinFlashList: { flex: 1 },
  galleryFlashList: { flex: 1, marginHorizontal: -spacing.sm },
  galleryInset: { paddingHorizontal: spacing.sm },
  pinFlashContent: { paddingBottom: spacing.xxl },
  listEmpty: { paddingTop: spacing.md },
  sharedInset: { marginHorizontal: -spacing.lg },
  pinSeparator: { height: spacing.md },
  captureLayer: {
    left: -1200,
    opacity: 0,
    position: "absolute",
    top: 0
  }
});
