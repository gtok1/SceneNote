import { useCallback, useMemo, useRef } from "react";
import { Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useAtom } from "jotai";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { revealedSpoilerPinIdsAtom } from "@/atoms/spoilerAtom";
import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { ContinueWatchingTile } from "@/components/home/ContinueWatchingTile";
import { PosterTile } from "@/components/home/PosterTile";
import { RecentPinCard } from "@/components/pins/RecentPinCard";
import { WATCH_STATUS_LABEL } from "@/constants/status";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useLibrary, useUpcomingAiring } from "@/hooks/useLibrary";
import { useAllPins } from "@/hooks/useTimelinePins";
import { usePullToRefresh } from "@/hooks/usePullToRefresh";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@/stores/authStore";
import type { LibraryListItem, WatchStatus } from "@/types/library";
import { getHomeLayout, HOME_CONTENT_MAX_WIDTH, type HomeLayout } from "@/utils/homeLayout";
import { formatUpcomingAiringLabel, isAiringToday } from "@/utils/upcomingAiring";
import { isInitialPinListReadPaused, PIN_LIST_OFFLINE_MESSAGE } from "@/utils/pinListReadState";

export default function HomeScreen() {
  const router = useRouter();
  const library = useLibrary("all");
  const pins = useAllPins();
  const owner = useAuthStore(state => state.user?.id ?? null);
  const homeReadScope = useMemo(() => ({ owner, active: false }), [owner]);
  const currentHomeReadScope = useRef(homeReadScope);
  currentHomeReadScope.current = homeReadScope;
  const pinReadPending = useRef<{ scope: typeof homeReadScope } | null>(null);
  useFocusEffect(useCallback(() => {
    homeReadScope.active = true;
    return () => { homeReadScope.active = false; };
  }, [homeReadScope]));
  const retryRecentPins = () => {
    const auth = useAuthStore.getState();
    if (!homeReadScope.owner || !homeReadScope.active || currentHomeReadScope.current !== homeReadScope ||
        auth.isLoading || auth.user?.id !== homeReadScope.owner || pinReadPending.current?.scope === homeReadScope) return;
    const operation = { scope: homeReadScope };
    pinReadPending.current = operation;
    void pins.refetch({ cancelRefetch: false }).finally(() => {
      if (pinReadPending.current === operation) pinReadPending.current = null;
    });
  };
  const continueReadPending = useRef<{ scope: typeof homeReadScope } | null>(null);
  const retryContinueWatching = () => {
    const auth = useAuthStore.getState();
    if (!homeReadScope.owner || !homeReadScope.active || currentHomeReadScope.current !== homeReadScope ||
        auth.isLoading || auth.user?.id !== homeReadScope.owner || library.isFetching ||
        continueReadPending.current?.scope === homeReadScope) return;
    const operation = { scope: homeReadScope };
    continueReadPending.current = operation;
    void library.refetch({ cancelRefetch: false }).finally(() => {
      if (continueReadPending.current === operation) continueReadPending.current = null;
    });
  };
  const hasLibraryCache = library.data !== undefined;
  const initialLibraryReadPaused = !hasLibraryCache && library.isPaused;
  const initialPinReadPaused = isInitialPinListReadPaused(pins);
  const hasPinCache = pins.data !== undefined;
  const pullToRefresh = usePullToRefresh([library.refetch, pins.refetch]);
  const [revealedSpoilers, setRevealedSpoilers] = useAtom(revealedSpoilerPinIdsAtom);
  const { width } = useWindowDimensions();
  const hydrated = useHydrated();
  const layout = getHomeLayout(width);
  const pinLoadingLayout = getHomeLayout(hydrated ? width : 0);
  const insets = useSafeAreaInsets();
  const upcomingAiringItems = useUpcomingAiring(library.data);
  const watchingItems = useMemo(
    () => (library.data ?? []).filter((item) => item.statuses.includes("watching")).slice(0, layout.continueLimit),
    [layout.continueLimit, library.data]
  );
  useFocusEffect(useCallback(() => () => setRevealedSpoilers(new Set()), [setRevealedSpoilers]));
  const recentPins = pins.data?.slice(0, 3) ?? [];

  return (
    <ScrollView
      refreshControl={Platform.OS !== "web" ? <RefreshControl refreshing={pullToRefresh.refreshing} onRefresh={pullToRefresh.onRefresh} tintColor={colors.primary} /> : undefined}
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.content, { paddingHorizontal: layout.gutter }]}>
        <View style={{ paddingTop: insets.top + 12 }}>
          <Text style={styles.wordmark}>SceneNote</Text>
          <Pressable
            accessibilityLabel="작품 검색 열기"
            accessibilityRole="button"
            onPress={() => router.push("/search")}
            style={styles.searchEntry}
          >
            <Ionicons color={colors.textMuted} name="search" size={18} />
            <Text style={styles.searchPlaceholder}>작품·배우 검색</Text>
          </Pressable>
        </View>
        <SectionHeader title="최근 핀"
          {...(recentPins.length ? { action: "전체 보기", onAction: () => router.push("/pins") } : {})} />
        <View style={styles.pinRead}>
          <Pressable accessibilityRole="button" accessibilityLabel="최근 핀 다시 불러오기"
            aria-busy={pins.isFetching} onPress={retryRecentPins}
            style={({ pressed }) => [styles.pinRetry, pins.isFetching ? styles.pinReading : null, pressed ? styles.pinReading : null]}>
            <Text style={styles.pinRetryText}>{pins.isFetching ? "최근 핀 불러오는 중…" : "최근 핀 다시 불러오기"}</Text>
          </Pressable>
        </View>
        {initialPinReadPaused ? (
          <Text accessibilityLiveRegion="polite" style={styles.pinReadNotice}>{PIN_LIST_OFFLINE_MESSAGE}</Text>
        ) : !hasPinCache && pins.isPending ? (
          <View accessibilityLabel="최근 핀을 불러오는 중이에요" accessibilityLiveRegion="polite" aria-busy>
            <View style={[styles.grid, { gap: pinLoadingLayout.posterGap }]} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {[0, 1, 2].map(index => (
                <View key={index} style={[styles.pinCell, { width: pinLoadingLayout.pinWidth }]}>
                  <LoadingSkeleton variant="pin-item" count={1} />
                </View>
              ))}
            </View>
          </View>
        ) : pins.isError ? (
          hasPinCache
            ? <Text accessibilityLiveRegion="polite" style={styles.pinReadNotice}>최신 핀을 불러오지 못했어요. 이전에 불러온 핀을 표시해요.</Text>
            : <ErrorState message="최근 핀을 불러오지 못했어요. 다시 시도해 주세요." />
        ) : null}
        {recentPins.length ? (
          <View style={[styles.grid, { gap: layout.posterGap }]}>
            {recentPins.map((pin) => (
              <View key={pin.id} style={[styles.pinCell, { width: layout.pinWidth }]}>
                <RecentPinCard
                  isSpoilerRevealed={revealedSpoilers.has(pin.id)}
                  onPress={() => router.push({ pathname: "/pins/[id]", params: { id: pin.id } })}
                  onRevealSpoiler={() =>
                    setRevealedSpoilers((previous) => new Set([...previous, pin.id]))
                  }
                  pin={pin}
                />
              </View>
            ))}
          </View>
        ) : hasPinCache && !pins.isError ? (
          <View style={styles.pinIntroduction}>
            <Ionicons color={colors.primary} name="pin-outline" size={22} />
            <View style={styles.pinIntroductionBody}>
              <Text style={styles.pinIntroductionTitle}>첫 장면을 핀으로 남겨보세요</Text>
              <Text style={styles.pinIntroductionDescription}>
                이어보기에서 회차를 고르고 시간과 메모를 남기면 여기에 모여요.
              </Text>
            </View>
          </View>
        ) : hasPinCache && pins.isError ? (
          <Text style={styles.pinReadNotice}>이전에 불러온 핀이 없어요.</Text>
        ) : null}

        <SectionHeader
          title="이어보기"
          action="전체 보기"
          onAction={() =>
            router.push({
              pathname: "/library",
              params: { status: "watching" }
            })
          }
        />
        <View style={styles.pinRead}>
          <Pressable
            accessibilityLabel="이어보기 다시 불러오기"
            accessibilityRole="button"
            aria-busy={library.isFetching}
            onPress={retryContinueWatching}
            style={({ pressed }) => [styles.pinRetry, library.isFetching ? styles.pinReading : null, pressed ? styles.pinReading : null]}
          >
            <Text style={styles.pinRetryText}>{library.isFetching ? "이어보기 불러오는 중…" : "이어보기 다시 불러오기"}</Text>
          </Pressable>
        </View>
        {initialLibraryReadPaused ? (
          <Text accessibilityLiveRegion="polite" style={styles.pinReadNotice}>{PIN_LIST_OFFLINE_MESSAGE}</Text>
        ) : !hasLibraryCache && library.isPending ? (
          <LoadingSkeleton accessibilityLabel="이어보기를 불러오는 중이에요" count={2} />
        ) : !hasLibraryCache && library.isError ? (
          <ErrorState />
        ) : null}
        {hasLibraryCache && library.isError ? (
          <Text accessibilityLiveRegion="polite" style={styles.pinReadNotice}>최신 이어보기를 불러오지 못했어요. 이전에 불러온 작품을 표시해요.</Text>
        ) : null}
        {watchingItems.length ? (
          <View style={[styles.grid, { gap: layout.posterGap }]}>
            {watchingItems.map((item) => (
              <ContinueWatchingTile
                key={item.library_item_id}
                item={item}
                width={layout.posterWidth}
                onOpenEpisodes={() => router.push({ pathname: "/content/[id]/episodes", params: { id: item.content_id, libraryItemId: item.library_item_id, ...(item.season_number != null ? { season: String(item.season_number) } : {}) } })}
                onOpenProgressSetting={() => router.push({ pathname: "/content/[id]", params: { id: item.content_id, libraryItemId: item.library_item_id, focus: "progress" } })}
                onPress={() => router.push({ pathname: "/content/[id]", params: { id: item.content_id, libraryItemId: item.library_item_id, ...(item.season_number != null ? { season: String(item.season_number) } : {}) } })}
              />
            ))}
          </View>
        ) : hasLibraryCache && !library.isError ? (
          <EmptyState
            actionLabel="작품 검색하기"
            description="라이브러리에 작품을 추가하면 여기에 표시됩니다."
            onAction={() => router.push("/search")}
            title="보는 중인 작품이 없어요"
          />
        ) : hasLibraryCache && library.isError ? (
          <Text style={styles.pinReadNotice}>이전에 불러온 목록에는 보는 중인 작품이 없어요.</Text>
        ) : null}

        <UpcomingAiringSection
          items={upcomingAiringItems}
          layout={layout}
          onPressItem={(item) => router.push({ pathname: "/content/[id]", params: {
            id: item.content_id,
            libraryItemId: item.library_item_id,
            ...(item.season_number != null ? { season: String(item.season_number) } : {})
          } })}
        />

      </View>
    </ScrollView>
  );
}

function UpcomingAiringSection({
  items,
  layout,
  onPressItem
}: {
  items: LibraryListItem[];
  layout: HomeLayout;
  onPressItem: (item: LibraryListItem) => void;
}) {
  if (!items.length) return null;

  return (
    <View>
      <SectionHeader title="곧 방영 시작" />
      <ScrollView
        contentContainerStyle={[styles.upcomingList, { paddingHorizontal: layout.gutter }]}
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ marginHorizontal: -layout.gutter }}
      >
        {items.map((item) => {
          const airingToday = isAiringToday(item.air_date);
          const upcomingLabel = formatUpcomingAiringLabel(item.air_date);

          return (
            <PosterTile
              accessibilityLabel={`${item.title_primary} 상세 보기`}
              badge={airingToday
                ? { tone: "today", text: "오늘" }
                : upcomingLabel ? { tone: "upcoming", text: upcomingLabel } : null}
              caption={WATCH_STATUS_LABEL[upcomingBadgeStatus(item)]}
              key={item.library_item_id}
              onPress={() => onPressItem(item)}
              posterUrl={item.poster_url}
              title={item.title_primary}
              width={layout.railTileWidth}
            />
          );
        })}
      </ScrollView>
    </View>
  );
}

function upcomingBadgeStatus(item: LibraryListItem): WatchStatus {
  return item.statuses.includes("watching") ? "watching" : "wishlist";
}

function SectionHeader({
  title,
  action,
  onAction
}: {
  title: string;
  action?: string;
  onAction?: () => void;
}) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action && onAction ? (
        <Pressable accessibilityRole="button" onPress={onAction} style={styles.sectionActionButton}>
          <Text style={styles.sectionAction}>{action}</Text>
          <Ionicons color={colors.primary} name="chevron-forward" size={16} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  pinRead: { alignItems: "flex-start", marginBottom: spacing.md },
  pinRetry: { minHeight: 44, justifyContent: "center", borderRadius: radius.pill, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, paddingHorizontal: spacing.md, paddingVertical: spacing.sm },
  pinRetryText: { ...typography.label, color: colors.primary },
  pinReading: { opacity: 0.6 },
  pinReadNotice: { ...typography.caption, color: colors.textMuted, marginBottom: spacing.md },
  scroll: {
    backgroundColor: colors.background,
    flex: 1
  },
  container: {
    paddingBottom: 32
  },
  content: {
    width: "100%",
    maxWidth: HOME_CONTENT_MAX_WIDTH,
    alignSelf: "center"
  },
  wordmark: {
    ...typography.display,
    color: colors.text
  },
  searchEntry: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.sm,
    height: 48,
    marginTop: spacing.md,
    paddingHorizontal: spacing.lg
  },
  searchPlaceholder: {
    ...typography.body,
    color: colors.textMuted
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 28,
    marginBottom: spacing.md
  },
  sectionTitle: {
    ...typography.title,
    color: colors.text
  },
  sectionActionButton: {
    alignItems: "center",
    flexDirection: "row",
    gap: 2,
    minHeight: 44
  },
  sectionAction: {
    ...typography.label,
    color: colors.primary
  },
  grid: {
    alignItems: "stretch",
    flexDirection: "row",
    flexWrap: "wrap"
  },
  pinCell: {
    alignSelf: "stretch",
    minWidth: 0
  },
  pinIntroduction: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    padding: spacing.lg
  },
  pinIntroductionBody: {
    flex: 1,
    gap: 2
  },
  pinIntroductionTitle: {
    ...typography.headline,
    color: colors.text
  },
  pinIntroductionDescription: {
    ...typography.body,
    color: colors.textMuted
  },
  upcomingList: {
    gap: spacing.md,
    paddingBottom: spacing.xs
  }
});
