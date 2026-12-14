import { EXTENDED_FEATURES_ENABLED } from "@/constants/features";
import { memo } from "react";
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { GenreBadgeList } from "@/components/GenreBadge";
import { PosterThumbnail } from "./PosterThumbnail";
import type { PosterViewerImage } from "./PosterViewer";
import { colors, elevation, radius, spacing, typography } from "@/constants/theme";
import { useAiringAvailability } from "@/hooks/useAiringAvailability";
import { ContentCast } from "@/components/content/ContentCast";
import type { LibraryListItem } from "@/types/library";
import {
  createAirDateLabel,
  createEpisodeCountLabel,
  createWatchCountLabel
} from "@/utils/contentMetaDisplay";
import { airingBadge } from "@/utils/airingAvailability";
import { createLastWatchedEpisodeLabel } from "@/utils/lastWatchedEpisode";
import { createContinueWatchingLabel } from "@/utils/continueWatching";
import { createCrewShortLine } from "@/utils/contentCrew";
import { CONTENT_TYPE_LABELS, libraryContentCategory } from "@/utils/libraryFilters";
import { createReviewLabel } from "@/utils/reviewDisplay";
import { createLibraryCardDisplay } from "@/utils/seasonDisplay";
import { WatchStatusBadge } from "./WatchStatusBadge";

interface ContentGalleryCardProps {
  item: LibraryListItem;
  onPress: () => void;
  onOpenPoster: (poster: PosterViewerImage) => void;
  onOpenEpisodes?: () => void;
  onOpenProgressSetting?: () => void;
  onAddPin?: () => void;
  bodyMinHeight?: number;
  onBodyHeight?: (height: number) => void;
}

export const ContentGalleryCard = memo(function ContentGalleryCard({
  item,
  onPress,
  onOpenPoster,
  onOpenEpisodes,
  onOpenProgressSetting,
  onAddPin,
  bodyMinHeight = 0,
  onBodyHeight
}: ContentGalleryCardProps) {
  const { fontScale } = useWindowDimensions();
  const { title: displayTitle, registrationLabel, accessibilityTitle } = createLibraryCardDisplay(item);
  const crew = createCrewShortLine(item.crew);
  const reviewLabel = createReviewLabel(item.rating, item.one_line_review);
  const airDateLabel = createAirDateLabel(item.air_date, item.air_year);
  const episodeLabel = createEpisodeCountLabel(item.episode_count);
  const watchCountLabel = createWatchCountLabel(item.watch_count);
  const lastWatchedLabel = createLastWatchedEpisodeLabel(item);
  const continueLabel = createContinueWatchingLabel(item);
  const badge = airingBadge(useAiringAvailability(item));
  const onOpenContinue =
    continueLabel?.action === "open_progress_setting"
      ? (onOpenProgressSetting ?? onOpenEpisodes)
      : onOpenEpisodes;

  return (
    <View style={styles.cell}>
      <View style={styles.card}>
        <PosterThumbnail
          uri={item.poster_url}
          title={displayTitle}
          accessibilityTitle={accessibilityTitle}
          onOpen={onOpenPoster}
          style={styles.poster}
        />
        <View style={[styles.body, { minHeight: bodyMinHeight }]}>
          <View
            onLayout={(event) =>
              onBodyHeight?.(Math.ceil(event.nativeEvent.layout.height) + spacing.sm * 2)
            }
            style={styles.bodyContent}
          >
            <Pressable
              testID={`library-card-${item.library_item_id}`}
              accessibilityLabel={`${accessibilityTitle} 상세 보기`}
              accessibilityRole="button"
              onPress={onPress}
              style={styles.details}
            >
              <Text
                numberOfLines={2}
                style={[styles.title, { minHeight: typography.label.lineHeight * 2 * fontScale }]}
              >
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
              <Text numberOfLines={1} style={styles.meta}>
                {[airDateLabel, CONTENT_TYPE_LABELS[libraryContentCategory(item)], episodeLabel, watchCountLabel]
                  .filter(Boolean)
                  .join(" · ")}
              </Text>
              {registrationLabel ? <Text numberOfLines={1} style={styles.registrationMeta}>{registrationLabel}</Text> : null}
              <GenreBadgeList genres={item.genres} maxVisible={2} />
              {crew.text ? <Text accessibilityLabel={crew.accessibilityLabel} numberOfLines={1} style={styles.cast}>{crew.text}</Text> : null}
              <ContentCast
                source={item.source_api}
                externalId={item.source_id}
                contentType={item.content_type}
                genres={item.genres}
                cast={item.cast}
              />
              {lastWatchedLabel ? (
                <Text accessibilityLabel={`마지막 시청: ${lastWatchedLabel}`} style={styles.lastWatched}>
                  {lastWatchedLabel}
                </Text>
              ) : null}
              {EXTENDED_FEATURES_ENABLED && reviewLabel ? (
                <Text numberOfLines={1} style={styles.review}>
                  {reviewLabel}
                </Text>
              ) : null}
            </Pressable>
            {continueLabel && onOpenContinue ? (
              <Pressable
                accessibilityLabel={`${accessibilityTitle} ${continueLabel.accessibilityLabel}`}
                accessibilityRole="button"
                onPress={(event) => {
                  event.stopPropagation();
                  onOpenContinue();
                }}
                style={[
                  styles.continueButton,
                  continueLabel.action === "open_progress_setting" ? styles.continueButtonCta : null
                ]}
              >
                <Text numberOfLines={1} style={styles.continueText}>
                  {continueLabel.text}
                </Text>
              </Pressable>
            ) : null}
            <View style={styles.badges}>
              {item.statuses.slice(0, 2).map((status) => (
                <WatchStatusBadge key={status} status={status} size="sm" />
              ))}
            </View>
          </View>
        </View>
        {onAddPin ? (
          <Pressable
            accessibilityLabel={`${accessibilityTitle} 핀 추가`}
            accessibilityRole="button"
            onPress={onAddPin}
            style={styles.pinButton}
          >
            <Ionicons color={colors.primary} name="pin" size={16} />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  cell: {
    flex: 1,
    alignSelf: "stretch",
    minWidth: 0,
    padding: spacing.sm
  },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    flexGrow: 1
  },
  pinButton: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    height: 44,
    justifyContent: "center",
    position: "absolute",
    right: spacing.sm,
    ...elevation.card,
    top: spacing.sm,
    width: 44
  },
  poster: {
    aspectRatio: 2 / 3,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    backgroundColor: colors.surfaceMuted,
    width: "100%"
  },
  body: {
    padding: spacing.sm,
    minWidth: 0
  },
  bodyContent: {
    gap: spacing.xs,
    minWidth: 0
  },
  details: {
    gap: spacing.xs,
    minWidth: 0
  },
  title: {
    color: colors.text,
    ...typography.label
  },
  meta: {
    color: colors.textMuted,
    ...typography.micro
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
    ...typography.micro,
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  upcomingBadge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    color: colors.primary,
    ...typography.micro,
    overflow: "hidden",
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs
  },
  review: {
    color: colors.primary,
    ...typography.micro
  },
  cast: {
    color: colors.textMuted,
    ...typography.micro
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
    maxWidth: "100%",
    paddingHorizontal: spacing.xs,
    justifyContent: "center",
    minHeight: 44,
    paddingVertical: spacing.xs
  },
  continueButtonCta: {
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 1
  },
  continueText: {
    color: colors.primary,
    ...typography.micro
  },
  badges: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs,
    minHeight: 22
  }
});
