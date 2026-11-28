import { useMemo, useRef, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { GenreBadgeList } from "@/components/GenreBadge";
import { AppImage as Image } from "@/components/common/AppImage";
import { WatchStatusBadge } from "@/components/content/WatchStatusBadge";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useHydrated } from "@/hooks/useHydrated";
import { getLibraryShare } from "@/services/libraryShare";
import { extractShareId, LIBRARY_SHARE_OPEN_TEMPORARY_MESSAGE } from "@/utils/libraryShareErrors";
import type { SharedLibraryItem } from "@/types/libraryShare";
import { createAirDateLabel, createEpisodeCountLabel, createWatchCountLabel } from "@/utils/contentMetaDisplay";
import { CONTENT_TYPE_LABELS } from "@/utils/libraryFilters";
import { createCrewShortLine } from "@/utils/contentCrew";
import { createSharedReviewView, SHARED_REVIEW_COPY } from "@/utils/sharedReviewDisplay";
import { getHomeLayout, HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { EDGE_LIST_QUERY_OPTIONS } from "@/utils/metadataQuery";

interface LibraryShareScreenContentProps {
  shareId?: string;
}

export function LibraryShareScreenContent({ shareId }: LibraryShareScreenContentProps) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { width: windowWidth } = useWindowDimensions();
  const width = hydrated ? windowWidth : 0;
  const { gutter } = getHomeLayout(width);
  const insets = useSafeAreaInsets();
  const columns = width >= 1280 ? 6 : width >= 960 ? 5 : width >= 700 ? 4 : 2;
  const cardWidth = `${100 / columns}%` as const;
  const normalizedShareId = hydrated ? extractShareId(shareId) : null;
  const hasShareId = Boolean(normalizedShareId);
  const receivedShareId = shareId?.trim() ?? "";
  const share = useQuery({
    ...EDGE_LIST_QUERY_OPTIONS,
    queryKey: ["library-share", normalizedShareId],
    queryFn: () => getLibraryShare(normalizedShareId ?? ""),
    enabled: hasShareId,
    staleTime: 5 * 60_000
  });
  // Keep the explicitly used recovery action mounted; never move focus after an async response.
  const readScope = useMemo(() => ({ id: normalizedShareId }), [normalizedShareId]);
  const [retryScope, setRetryScope] = useState<typeof readScope | null>(null);
  const pendingRead = useRef<typeof readScope | null>(null);
  const retryRead = () => {
    if (!readScope.id || share.isFetching || share.isPaused || pendingRead.current === readScope) return;
    pendingRead.current = readScope;
    setRetryScope(readScope);
    void share.refetch({ cancelRefetch: false }).finally(() => {
      if (pendingRead.current === readScope) pendingRead.current = null;
    });
  };
  const showRecovery = hasShareId && (share.isError || retryScope === readScope);
  const filterLabel = useMemo(() => {
    const filters = share.data?.filters;
    if (!filters) return "";
    return [
      filters.statusFilter === "all" ? "전체" : undefined,
      filters.contentTypeFilter ? CONTENT_TYPE_LABELS[filters.contentTypeFilter] : undefined,
      filters.genreFilter && filters.genreFilter !== "all" ? filters.genreFilter : undefined,
      filters.year || undefined,
      filters.searchQuery ? `"${filters.searchQuery}"` : undefined
    ].filter(Boolean).join(" · ");
  }, [share.data?.filters]);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.container, { paddingLeft: Math.max(gutter, insets.left), paddingRight: Math.max(gutter, insets.right), paddingBottom: spacing.xl + insets.bottom }]}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" onPress={() => router.replace("/")} style={styles.homeButton}>
          <Ionicons color={colors.text} name="home-outline" size={18} />
          <Text style={styles.homeButtonText}>SceneNote</Text>
        </Pressable>
        <View style={styles.titleBox}>
          <Text style={styles.eyebrow}>{share.data?.ownerDisplayName ?? "SceneNote"}님의 공유 목록</Text>
          <Text style={styles.title}>{share.data?.title ?? "공유 목록"}</Text>
          {filterLabel ? <Text style={styles.meta}>{filterLabel}</Text> : null}
        </View>
      </View>

      {hydrated && !hasShareId ? (
        <View style={styles.errorPanel}>
          <Ionicons color={colors.danger} name="warning-outline" size={22} />
          <View style={styles.errorTextBox}>
            <Text style={styles.errorTitle}>공유 목록을 열 수 없습니다</Text>
            <Text style={styles.errorText}>
              {receivedShareId
                ? "링크 주소가 잘렸거나 바뀐 것 같아요. 공유한 사람에게 링크를 다시 받아 주세요."
                : "공유 링크에 필요한 ID가 없습니다."}
            </Text>
            {receivedShareId ? (
              <Text selectable style={styles.errorText}>{`받은 링크 ID: ${receivedShareId.slice(0, 60)}`}</Text>
            ) : null}
          </View>
        </View>
      ) : null}

      {!hydrated || (share.isLoading && !showRecovery) ? (
        <View style={styles.centerPanel}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.centerText}>공유 목록을 불러오고 있습니다.</Text>
        </View>
      ) : null}

      {showRecovery ? (
        <View style={[styles.errorPanel, !share.isError && styles.recoveryPanel]}>
          <Ionicons color={share.isError ? colors.danger : colors.textMuted} name={share.isError ? "warning-outline" : "refresh-outline"} size={22} />
          <View style={styles.errorTextBox}>
            <Text accessibilityLiveRegion="polite" style={[styles.errorTitle, !share.isError && styles.recoveryText]}>
              {share.isError ? "공유 목록을 열 수 없습니다" : share.isPaused ? "연결을 기다리고 있습니다." : share.isFetching ? "공유 목록을 다시 불러오고 있습니다." : "공유 목록을 불러왔습니다."}
            </Text>
            {share.isError ? (
              <Text accessibilityLiveRegion="polite" style={styles.errorText}>
                {userFacingErrorMessage(share.error, LIBRARY_SHARE_OPEN_TEMPORARY_MESSAGE)}
              </Text>
            ) : null}
            <Pressable
              accessibilityRole="button"
              aria-busy={share.isFetching}
              aria-disabled={share.isFetching || share.isPaused}
              onPress={retryRead}
              style={({ pressed }) => [styles.retryButton, pressed && styles.retryPressed]}
            >
              <Text style={styles.retryLabel}>다시 시도</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {share.data && !share.data.items.length ? (
        <View style={styles.centerPanel}>
          <Text style={styles.centerTitle}>공유된 작품이 없습니다</Text>
          <Text style={styles.centerText}>공유 후 라이브러리 항목이 삭제되었을 수 있습니다.</Text>
        </View>
      ) : null}

      {share.data?.items.length ? (
        <View style={styles.grid}>
          {share.data.items.map((item) => (
            <SharedGalleryItem cardWidth={cardWidth} item={item} key={item.library_item_id} />
          ))}
        </View>
      ) : null}
    </ScrollView>
  );
}

function SharedGalleryItem({ item, cardWidth }: { item: SharedLibraryItem; cardWidth: `${number}%` }) {
  const [revealed, setRevealed] = useState(false);
  const episodeLabel = createEpisodeCountLabel(item.episode_count);
  const airDateLabel = createAirDateLabel(item.air_date, item.air_year);
  const watchCountLabel = createWatchCountLabel(item.watch_count, { includeZero: true });
  const { label, spoilerHidden } = createSharedReviewView({
    rating: item.rating,
    oneLineReview: item.one_line_review,
    isSpoiler: item.review_is_spoiler,
    revealed
  });
  const crew = createCrewShortLine(item.crew);

  return (
    <View style={[styles.cell, { width: cardWidth }]}>
      <View style={styles.card}>
        <Image
          contentFit="cover"
          source={item.poster_url ? { uri: item.poster_url } : null}
          style={styles.poster}
        />
        <View style={styles.body}>
          <Text numberOfLines={2} style={styles.itemTitle}>{item.title_primary}</Text>
          <Text numberOfLines={1} style={styles.itemMeta}>
            {[airDateLabel, CONTENT_TYPE_LABELS[item.content_type], episodeLabel, watchCountLabel].filter(Boolean).join(" · ")}
          </Text>
          {crew.text ? <Text accessibilityLabel={crew.accessibilityLabel} numberOfLines={1} style={styles.crew}>{crew.text}</Text> : null}
          <GenreBadgeList genres={item.genres} maxVisible={2} />
          {label ? <Text numberOfLines={1} style={styles.review}>{label}</Text> : null}
          {spoilerHidden ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`스포일러 포함 한줄 후기 보기, ${item.title_primary}`}
              onPress={() => setRevealed(true)}
              style={styles.spoilerBox}
            >
              <Text numberOfLines={1} style={styles.spoilerText}>{SHARED_REVIEW_COPY.reveal}</Text>
            </Pressable>
          ) : null}
          <View style={styles.badges}>
            {item.statuses.slice(0, 2).map((status) => (
              <WatchStatusBadge key={status} status={status} size="sm" />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  crew: { ...typography.caption, color: colors.textMuted },
  container: {
    alignSelf: "center",
    backgroundColor: colors.background,
    gap: spacing.lg,
    maxWidth: HOME_CONTENT_MAX_WIDTH,
    minHeight: "100%",
    paddingTop: spacing.lg,
    width: "100%"
  },
  header: {
    gap: spacing.lg
  },
  homeButton: {
    alignItems: "center",
    alignSelf: "flex-start",
    flexDirection: "row",
    gap: spacing.xs,
    paddingVertical: spacing.xs
  },
  homeButtonText: {
    color: colors.text,
    fontWeight: "900"
  },
  titleBox: {
    gap: spacing.xs
  },
  eyebrow: {
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "800"
  },
  title: {
    color: colors.text,
    fontSize: 26,
    fontWeight: "900"
  },
  meta: {
    color: colors.textMuted,
    fontSize: 14,
    fontWeight: "700"
  },
  centerPanel: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.sm,
    padding: spacing.xl
  },
  centerTitle: {
    color: colors.text,
    fontSize: 17,
    fontWeight: "900"
  },
  centerText: {
    color: colors.textMuted,
    fontWeight: "700"
  },
  errorPanel: {
    alignItems: "flex-start",
    backgroundColor: colors.dangerSoft,
    borderColor: colors.danger,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.sm,
    padding: spacing.md
  },
  recoveryPanel: { backgroundColor: colors.surface, borderColor: colors.border },
  recoveryText: { color: colors.textMuted },
  errorTextBox: {
    flex: 1,
    gap: spacing.xs
  },
  retryButton: {
    alignSelf: "flex-start",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 44,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radius.md
  },
  retryPressed: { backgroundColor: colors.surfaceMuted },
  retryLabel: { ...typography.label, color: colors.text },
  errorTitle: {
    color: colors.danger,
    fontSize: 15,
    fontWeight: "900"
  },
  errorText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: "700",
    lineHeight: 19
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -spacing.sm
  },
  cell: {
    padding: spacing.sm
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    overflow: "hidden"
  },
  poster: {
    aspectRatio: 2 / 3,
    backgroundColor: colors.surfaceMuted,
    width: "100%"
  },
  body: {
    gap: spacing.xs,
    minHeight: 104,
    padding: spacing.sm
  },
  itemTitle: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800",
    lineHeight: 17
  },
  itemMeta: {
    color: colors.textMuted,
    fontSize: 11,
    fontWeight: "700"
  },
  review: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: "800"
  },
  spoilerBox: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: spacing.sm
  },
  spoilerText: { ...typography.label, color: colors.textMuted, textAlign: "center" },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    minHeight: 22
  }
});
