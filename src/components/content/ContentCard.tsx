import { EXTENDED_FEATURES_ENABLED } from "@/constants/features";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GenreBadgeList } from "@/components/GenreBadge";
import { AppImage as Image } from "@/components/common/AppImage";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { ContentCast } from "@/components/content/ContentCast";
import { useAiringAvailability } from "@/hooks/useAiringAvailability";
import type { LibraryListItem } from "@/types/library";
import { createAirDateLabel, createEpisodeCountLabel, createWatchCountLabel } from "@/utils/contentMetaDisplay";
import { createLastWatchedEpisodeLabel } from "@/utils/lastWatchedEpisode";
import { createContinueWatchingLabel } from "@/utils/continueWatching";
import { createCrewSummary } from "@/utils/contentCrew";
import { CONTENT_TYPE_LABELS, libraryContentCategory } from "@/utils/libraryFilters";
import { createReviewLabel } from "@/utils/reviewDisplay";
import { WatchStatusBadge } from "./WatchStatusBadge";

interface ContentCardProps {
  item: LibraryListItem;
  onPress: () => void;
  onOpenEpisodes?: () => void;
  onOpenProgressSetting?: () => void;
  compact?: boolean;
}

export const ContentCard = memo(function ContentCard({
  item,
  onPress,
  onOpenEpisodes,
  onOpenProgressSetting,
  compact = false
}: ContentCardProps) {
  const crew = createCrewSummary(item.crew, 1);
  const reviewLabel = createReviewLabel(item.rating, item.one_line_review);
  const airDateLabel = createAirDateLabel(item.air_date, item.air_year);
  const episodeLabel = createEpisodeCountLabel(item.episode_count);
  const watchCountLabel = createWatchCountLabel(item.watch_count, { includeZero: true });
  const lastWatchedLabel = createLastWatchedEpisodeLabel(item);
  const continueLabel = createContinueWatchingLabel(item);
  const { availableCount, upcomingLabel } = useAiringAvailability(item);
  const onOpenContinue = continueLabel?.action === "open_progress_setting"
    ? onOpenProgressSetting ?? onOpenEpisodes
    : onOpenEpisodes;

  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={[styles.card, compact ? styles.cardCompact : null]}>
      <Image
        source={item.poster_url ? { uri: item.poster_url } : null}
        style={[styles.poster, compact ? styles.posterCompact : null]}
        contentFit="cover"
      />
      <View style={[styles.body, compact ? styles.bodyCompact : null]}>
        <Text numberOfLines={compact ? 1 : 2} style={[styles.title, compact ? styles.titleCompact : null]}>
          {item.title_primary}{item.season_number != null ? ` · 시즌 ${item.season_number}` : ""}
        </Text>
        {availableCount > 0 ? (
          <Text accessibilityLabel={`공개된 미시청 회차 ${availableCount}개`} style={styles.availableBadge}>
            새 회차 · 지금 볼 {availableCount}개
          </Text>
        ) : upcomingLabel ? (
          <Text accessibilityLabel={`다음 화 ${upcomingLabel}`} style={styles.upcomingBadge}>
            {upcomingLabel}
          </Text>
        ) : null}
        <Text numberOfLines={1} style={[styles.meta, compact ? styles.metaCompact : null]}>
          {[airDateLabel, CONTENT_TYPE_LABELS[libraryContentCategory(item)], episodeLabel, watchCountLabel].filter(Boolean).join(" · ")}
        </Text>
        <GenreBadgeList genres={item.genres} maxVisible={2} />
        {crew.text ? <Text accessibilityLabel={crew.accessibilityLabel} numberOfLines={1} style={[styles.cast, compact ? styles.castCompact : null]}>{crew.text}</Text> : null}
        <ContentCast
          source={item.source_api}
          externalId={item.source_id}
          contentType={item.content_type}
          genres={item.genres}
          cast={item.cast}
        />
        {EXTENDED_FEATURES_ENABLED && reviewLabel ? (
          <Text numberOfLines={1} style={[styles.review, compact ? styles.reviewCompact : null]}>
            {reviewLabel}
          </Text>
        ) : null}
        {lastWatchedLabel ? (
          <Text accessibilityLabel={`마지막 시청: ${lastWatchedLabel}`} style={styles.lastWatched}>
            {lastWatchedLabel}
          </Text>
        ) : null}
        {continueLabel && onOpenContinue ? (
          <Pressable
            accessibilityLabel={`${item.title_primary} ${continueLabel.accessibilityLabel}`}
            accessibilityRole="button"
            onPress={(event) => {
              event.stopPropagation();
              onOpenContinue();
            }}
            style={[
              styles.continueButton,
              continueLabel.action === "open_progress_setting" ? styles.continueButtonCta : null,
              compact ? styles.continueButtonCompact : null
            ]}
          >
            <Text numberOfLines={1} style={[styles.continueText, compact ? styles.continueTextCompact : null]}>
              {continueLabel.text}
            </Text>
          </Pressable>
        ) : null}
        <View style={styles.badges}>
          {item.statuses.map((status) => (
            <WatchStatusBadge key={status} status={status} size="sm" />
          ))}
        </View>
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  card: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    marginHorizontal: spacing.lg,
    padding: spacing.md
  },
  cardCompact: {
    gap: spacing.sm,
    minHeight: 56,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6
  },
  poster: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.sm,
    height: 88,
    width: 60
  },
  posterCompact: {
    height: 48,
    width: 34
  },
  body: {
    flex: 1,
    minWidth: 0,
    gap: spacing.sm
  },
  bodyCompact: {
    gap: 2
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "700",
    lineHeight: 21
  },
  titleCompact: {
    fontSize: 14,
    lineHeight: 17
  },
  meta: {
    color: colors.textMuted,
    fontSize: 13
  },
  availableBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.successSoft,
    borderRadius: radius.sm,
    color: colors.success,
    fontSize: 11,
    fontWeight: "900",
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  upcomingBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    color: colors.primary,
    fontSize: 11,
    fontWeight: "900",
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  metaCompact: {
    fontSize: 11
  },
  cast: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "700"
  },
  castCompact: {
    fontSize: 11
  },
  review: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "800"
  },
  reviewCompact: {
    fontSize: 11
  },
  lastWatched: {
    color: colors.textMuted,
    ...typography.micro,
    fontVariant: ["tabular-nums"]
  },
  continueButton: {
    alignSelf: "flex-start",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    justifyContent: "center",
    minHeight: 44,
    paddingVertical: 5
  },
  continueButtonCta: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1
  },
  continueButtonCompact: {
    minHeight: 44,
    paddingHorizontal: spacing.xs,
    paddingVertical: 3
  },
  continueText: {
    color: colors.primary,
    fontSize: 12,
    fontWeight: "900"
  },
  continueTextCompact: {
    fontSize: 11
  }
});
