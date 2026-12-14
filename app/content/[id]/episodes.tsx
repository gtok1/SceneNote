import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { useLocalSearchParams, useRouter } from "expo-router";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ScreenStateFrame } from "@/components/common/ScreenStateFrame";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { EpisodeSelector } from "@/components/content/EpisodeSelector";
import { SeasonSelector } from "@/components/content/SeasonSelector";
import { colors, spacing, typography } from "@/constants/theme";
import { useAppUIStore } from "@/stores/appUIStore";
import { useAuthStore } from "@/stores/authStore";
import { MANUAL_PROGRESS_COPY, manualProgressSavedToast } from "@/utils/contentDetailView";
import { getHomeLayout, HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { selectLibraryProgressSeasons } from "@/utils/episodeProgress";
import { isUncachedReadPaused, READ_OFFLINE_MESSAGE } from "@/utils/readRetry";
import { ERROR_COPY } from "@/utils/errorCopy";
import { useEpisodeScreenReturn } from "@/hooks/useEpisodeScreenReturn";
import { useEpisodeAvailability } from "@/hooks/useAiringAvailability";
import { koreaToday, planAiringAvailability } from "@/utils/airingAvailability";
import { episodeScreenHeading, episodeListInitialAnchorId, episodeListMarkers, findEpisodeScreenLibraryItem, initialEpisodeSeasonNumber } from "@/utils/episodeListView";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import {
  useEpisodeProgress,
  useEpisodes,
  useLibrary,
  useSeasons,
  useToggleEpisodeProgress,
  useUpdateLibraryManualProgress
} from "@/hooks/useLibrary";

export default function EpisodesScreen() {
  const { id, libraryItemId, season: requestedSeason } = useLocalSearchParams<{ id: string; libraryItemId?: string; season?: string }>();
  const router = useRouter();
  const addToast = useAppUIStore((state) => state.addToast);
  const owner = useAuthStore((state) => state.user?.id);
  const pendingWrites = useRef(new Set<string>());
  const [pendingWriteKeys, setPendingWriteKeys] = useState<ReadonlySet<string>>(new Set());
  const writeKey = (episodeId: string) => JSON.stringify([owner, id, episodeId]);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { gutter } = getHomeLayout(width);
  const [selectedSeasonId, setSeason] = useState<string | null>(null);
  const episodeHeadingRef = useRef<Text>(null);
  const seasons = useSeasons(id);
  const progress = useEpisodeProgress(id);
  const library = useLibrary("all");
  const libraryItem = useMemo(() => findEpisodeScreenLibraryItem(library.data, {
    contentId: id, ...(libraryItemId ? { libraryItemId } : {}), ...(requestedSeason ? { season: requestedSeason } : {})
  }), [library.data, id, libraryItemId, requestedSeason]);
  const positionItem = library.isError ? undefined : libraryItem;
  const toggleProgress = useToggleEpisodeProgress(id);
  const updateManualProgress = useUpdateLibraryManualProgress();
  const selectableSeasons = useMemo(() => libraryItem
    ? selectLibraryProgressSeasons(libraryItem, seasons.data ?? [])
    : seasons.data ?? [], [libraryItem, seasons.data]);
  const selectedSeason = selectableSeasons.find((season) => season.id === selectedSeasonId);
  const episodes = useEpisodes(id, selectedSeason?.id ?? null);

  useEffect(() => {
    const validSelection = selectableSeasons.some((season) => season.id === selectedSeasonId);
    if (validSelection || (!requestedSeason && library.isFetching)) return;
    const initialSeason = initialEpisodeSeasonNumber({ ...(requestedSeason ? { requestedSeason } : {}), ...(positionItem ? { item: positionItem } : {}) });
    setSeason(selectableSeasons.find(season => season.season_number === initialSeason)?.id ?? selectableSeasons[0]?.id ?? null);
  }, [selectableSeasons, selectedSeasonId, requestedSeason, positionItem, library.isFetching]);

  const seasonNumber = selectedSeason?.season_number ?? null;
  const markers = useMemo(() => episodeListMarkers(positionItem, seasonNumber), [positionItem, seasonNumber]);
  const initialAnchorId = useMemo(() => episodeListInitialAnchorId(episodes.data ?? [], markers.next), [episodes.data, markers.next]);
  const plan = positionItem ? planAiringAvailability(positionItem, koreaToday()) : null;
  const airingSeason = plan?.kind === "remote" && plan.seasonNumber === seasonNumber ? seasonNumber : null;
  const availability = useEpisodeAvailability(id, airingSeason);

  const episodeReturn = useEpisodeScreenReturn({
    scope: owner && selectedSeason ? { owner, contentId: id, seasonId: selectedSeason.id } : null,
    episodes: episodes.data ?? [],
    initialAnchorId,
    ready: episodes.data !== undefined && !episodes.isFetching && !library.isLoading && !library.isFetching && !progress.isFetching
  });

  if (seasons.isLoading) return <ScreenStateFrame><LoadingSkeleton variant="episode-row" /></ScreenStateFrame>;
  if (seasons.isError) return <ScreenStateFrame><ErrorState message={userFacingErrorMessage(seasons.error, ERROR_COPY.seasonsLoad)} onRetry={() => seasons.refetch()} /></ScreenStateFrame>;
  if (isUncachedReadPaused(seasons)) {
    return <ScreenStateFrame><ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => seasons.refetch()} /></ScreenStateFrame>;
  }
  if (!selectableSeasons.length) {
    return (
      <ScreenStateFrame>
      <EmptyState
        description="아직 시즌 정보를 찾지 못했거나, 회차 정보가 없는 작품이에요."
        title="시즌 정보가 없어요"
      />
      </ScreenStateFrame>
    );
  }

  const retryRead = (query: typeof episodes | typeof progress) => {
    // A retry can remove its focused error action, including after a cached read fails.
    // Later results do not move focus again, so subsequent user input wins.
    if (Platform.OS === "web" && query.fetchStatus !== "paused") {
      const focused = document.activeElement;
      if (focused?.getAttribute("role") === "button" && focused.textContent?.trim() === "다시 시도") {
        (episodeHeadingRef.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      }
    }
    void query.refetch({ cancelRefetch: false });
  };

  let listNotice = null;
  if (isUncachedReadPaused(episodes)) {
    listNotice = <ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => retryRead(episodes)} />;
  } else if (episodes.isPending) {
    listNotice = <LoadingSkeleton variant="episode-row" accessibilityLabel="회차 목록을 불러오는 중이에요" />;
  } else if (episodes.isError) {
    listNotice = <ErrorState message={userFacingErrorMessage(episodes.error, ERROR_COPY.episodesLoad)} onRetry={() => retryRead(episodes)} />;
  } else if (!episodes.data.length) {
    listNotice = <EmptyState title="이 시즌에는 등록된 회차가 없어요." />;
  } else if (progress.isError) {
    listNotice = (
      <View>
        <ErrorState message={userFacingErrorMessage(progress.error, "시청 기록을 불러오지 못했어요.")} onRetry={() => retryRead(progress)} />
        {progress.data !== undefined ? <Text accessibilityLiveRegion="polite" style={styles.notice}>마지막으로 불러온 체크 상태예요. 다시 불러온 뒤 체크를 변경할 수 있어요.</Text> : null}
      </View>
    );
  } else if (progress.isPending) {
    listNotice = <Text accessibilityLiveRegion="polite" style={styles.notice}>시청 기록을 불러오는 중이에요.</Text>;
  }

  return (
    <View style={[styles.container, { paddingBottom: spacing.xl + insets.bottom, paddingLeft: Math.max(gutter, insets.left) - spacing.lg, paddingRight: Math.max(gutter, insets.right) - spacing.lg }]}>
      <Text ref={episodeHeadingRef} testID="episode-screen-heading" {...(Platform.OS === "web" ? { tabIndex: -1 as const, accessibilityRole: "header" as const } : {})} style={styles.notice}>{episodeScreenHeading({ title: libraryItem?.title_primary, seasonNumber })}</Text>
      <SeasonSelector seasons={selectableSeasons} selectedSeasonId={selectedSeasonId} onSelect={setSeason} />
      <EpisodeSelector
        key={JSON.stringify([owner, id, selectedSeason?.id ?? null])}
        position={episodeReturn.position}
        episodes={episodes.data ?? []}
        markers={markers}
        availability={airingSeason !== null && !availability.isError ? availability.data : undefined}
        progressReadError={progress.isError}
        pendingEpisodeIds={new Set((episodes.data ?? []).filter(episode => pendingWriteKeys.has(writeKey(episode.id))).map(episode => episode.id))}
        listNotice={listNotice}
        {...(libraryItem ? { libraryItem } : {})}
        onAddPin={(episode) => {
          episodeReturn.capture(episode, "create");
          router.push({
            pathname: "/pins/new",
            params: {
              contentId: id,
              episodeId: episode.id
            }
          });
        }}
        onOpenPins={(episode) => {
          episodeReturn.capture(episode, "pins");
          router.push({
            pathname: "/content/[id]/pins",
            params: { id, episodeId: episode.id }
          });
        }}
        onOpenProgressSetting={() =>
          router.push({ pathname: "/content/[id]", params: { id, ...(libraryItemId ? { libraryItemId } : {}), ...(requestedSeason ? { season: requestedSeason } : {}), focus: "progress" } })
        }
        onSetManualProgress={(episode) => {
          if (!libraryItem || !selectedSeason || episode.season_id !== selectedSeason.id || pendingWrites.current.has(writeKey(episode.id))) return;
          if (libraryItem.statuses.includes("completed")) {
            addToast(MANUAL_PROGRESS_COPY.completedNotice, "info");
            return;
          }
          const previous = libraryItem.manual_watched_episode_number === null
            ? null
            : { seasonNumber: libraryItem.manual_watched_season_number, episodeNumber: libraryItem.manual_watched_episode_number };
          updateManualProgress.mutate({
            libraryItemId: libraryItem.library_item_id,
            progress: { seasonNumber: selectedSeason?.season_number ?? null, episodeNumber: episode.episode_number }
          }, {
            onSuccess: () => addToast(manualProgressSavedToast(episode.episode_number), "success", {
              actionLabel: MANUAL_PROGRESS_COPY.undo,
              onAction: () => updateManualProgress.mutate({
                libraryItemId: libraryItem.library_item_id,
                progress: previous
              }, { onError: () => addToast(MANUAL_PROGRESS_COPY.saveFailed, "error") })
            }),
            onError: () => addToast(MANUAL_PROGRESS_COPY.saveFailed, "error")
          });
        }}
        onToggleProgress={async (episode, watched) => {
          if (progress.data === undefined || progress.isError || !selectedSeason || episode.season_id !== selectedSeason.id) return;
          const key = writeKey(episode.id);
          if (pendingWrites.current.has(key)) return;
          pendingWrites.current.add(key);
          setPendingWriteKeys(new Set(pendingWrites.current));
          try {
            await toggleProgress.mutateAsync({ episode, watched, ...(libraryItem ? { libraryItem } : {}) });
          } catch {
            if (useAuthStore.getState().user?.id === owner) {
              addToast("시청 기록을 저장하지 못했어요. 다시 시도해 주세요.", "error");
            }
          } finally {
            pendingWrites.current.delete(key);
            setPendingWriteKeys(new Set(pendingWrites.current));
          }
        }}
        progress={progress.data}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignSelf: "center",
    backgroundColor: colors.background,
    flex: 1,
    maxWidth: HOME_CONTENT_MAX_WIDTH,
    width: "100%"
  },
  notice: {
    ...typography.caption,
    color: colors.textMuted,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg
  }
});
