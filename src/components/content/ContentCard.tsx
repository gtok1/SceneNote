import { EXTENDED_FEATURES_ENABLED } from "@/constants/features";
import { memo } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

import { GenreBadgeList } from "@/components/GenreBadge";
import { PosterThumbnail } from "./PosterThumbnail";
import type { PosterViewerImage } from "./PosterViewer";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { ContentCast } from "@/components/content/ContentCast";
import { useAiringAvailability } from "@/hooks/useAiringAvailability";
import type { LibraryListItem } from "@/types/library";
import { createAirDateLabel, createEpisodeCountLabel, createWatchCountLabel } from "@/utils/contentMetaDisplay";
import { airingBadge } from "@/utils/airingAvailability";
import { createLastWatchedEpisodeLabel } from "@/utils/lastWatchedEpisode";
import { createContinueWatchingLabel } from "@/utils/continueWatching";
import { createCrewSummary } from "@/utils/contentCrew";
import { CONTENT_TYPE_LABELS, libraryContentCategory } from "@/utils/libraryFilters";
import { createReviewLabel } from "@/utils/reviewDisplay";
import { createLibraryCardDisplay } from "@/utils/seasonDisplay";
import { WatchStatusBadge } from "./WatchStatusBadge";

interface ContentCardProps {
  item: LibraryListItem;
  onPress: () => void;
  onOpenPoster: (poster: PosterViewerImage) => void;
  onOpenEpisodes?: () => void;
  onOpenProgressSetting?: () => void;
  compact?: boolean;
}

export const ContentCard = memo(function ContentCard({
  item,
  onPress,
  onOpenPoster,
  onOpenEpisodes,
  onOpenProgressSetting,
  compact = false
}: ContentCardProps) {
  const { title: displayTitle, registrationLabel, accessibilityTitle } = createLibraryCardDisplay(item);
  const crew = createCrewSummary(item.crew, 1);
  const reviewLabel = createReviewLabel(item.rating, item.one_line_review);
  const airDateLabel = createAirDateLabel(item.air_date, item.air_year);
  const episodeLabel = createEpisodeCountLabel(item.episode_count);
  const watchCountLabel = createWatchCountLabel(item.watch_count);
  const lastWatchedLabel = createLastWatchedEpisodeLabel(item);
  const continueLabel = createContinueWatchingLabel(item);
  const badge = airingBadge(useAiringAvailability(item));
  const onOpenContinue = continueLabel?.action === "open_progress_setting"
    ? onOpenProgressSetting ?? onOpenEpisodes
    : onOpenEpisodes;

  return (
    <View style={[styles.card, compact ? styles.cardCompact : null]}>
      <PosterThumbnail
        uri={item.poster_url}
        title={displayTitle}
        accessibilityTitle={accessibilityTitle}
        onOpen={onOpenPoster}
        style={[styles.poster, compact ? styles.posterCompact : null]}
      />
      <View style={[styles.body, compact ? styles.bodyCompact : null]}>
        <Pressable
          testID={`library-card-${item.library_item_id}`}
          accessibilityLabel={`${accessibilityTitle} 상세 보기`}
          accessibilityRole="button"
          onPress={onPress}
          style={[styles.details, compact ? styles.bodyCompact : null]}
        >
          <Text numberOfLines={compact ? 1 : 2} style={[styles.title, compact ? styles.titleCompact : null]}>
            {displayTitle}
          </Text>
          {badge ? (
            <Text
              accessibilityLabel={badge.accessibilityLabel}
              style={badge.tone === "new" ? styles.availableBadge : styles.upcomingBadge}
            >
              {badge.text}
            </Text>
          ) : null}
          <Text numberOfLines={1} style={[styles.meta, compact ? styles.metaCompact : null]}>
            {[airDateLabel, CONTENT_TYPE_LABELS[libraryContentCategory(item)], episodeLabel, watchCountLabel].filter(Boolean).join(" · ")}
          </Text>
          {registrationLabel ? <Text numberOfLines={1} style={styles.registrationMeta}>{registrationLabel}</Text> : null}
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
        </Pressable>
        {continueLabel && onOpenContinue ? (
          <Pressable
            accessibilityLabel={`${accessibilityTitle} ${continueLabel.accessibilityLabel}`}
            accessibilityRole="button"
            onPress={onOpenContinue}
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
    </View>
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
  details: {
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
  registrationMeta: {
    ...typography.micro,
    color: colors.textMuted,
    fontVariant: ["tabular-nums"]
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
