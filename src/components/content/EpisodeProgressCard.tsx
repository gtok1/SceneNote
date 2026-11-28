import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useIsFocused } from "@react-navigation/native";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type ViewStyle,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "@/constants/theme";
import { useEpisodeAvailability } from "@/hooks/useAiringAvailability";
import { useAuthStore } from "@/stores/authStore";
import { confirmDestructive } from "@/utils/confirmDestructive";
import { EPISODE_PROGRESS_COMPLETED_COPY, MANUAL_PROGRESS_COPY, resolveEpisodeChoiceMode, episodeChoiceInfoText, episodeChoiceSeasonNumber, isEpisodeProgressCompletedMode, createEpisodeProgressDraft, progressDraftWatchedThrough, needsReleasedEpisodeLookup, episodeProgressHeader } from "@/utils/contentDetailView";
import type { LibraryListItem } from "@/types/library";
import {
  MAX_MANUAL_EPISODE_NUMBER,
  normalizeManualEpisodeInput,
  resolveEpisodeProgress,
  selectLibraryProgressSeasons,
} from "@/utils/episodeProgress";
import { selectionAriaProps } from "@/utils/selectionAria";

interface EpisodeProgressCardProps {
  item: LibraryListItem;
  totalEpisodes: number | null;
  isSaving: boolean;
  isUnavailable?: boolean;
  isOffline?: boolean;
  onSave: (progress: { seasonNumber: number | null; episodeNumber: number } | null) => void;
  onOpenEpisodes: () => void;
  highlighted?: boolean;
}

export function EpisodeProgressCard({
  item,
  totalEpisodes,
  isSaving,
  isUnavailable = false,
  isOffline = false,
  onSave,
  onOpenEpisodes,
  highlighted = false,
}: EpisodeProgressCardProps) {
  const completedMode = isEpisodeProgressCompletedMode({ statuses: item.statuses, totalEpisodes });
  const seasons = selectLibraryProgressSeasons(item, item.season_episode_counts);
  const hasSeasonSelector = seasons.length > 1;
  const initialDraft = createEpisodeProgressDraft(item);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number | null>(initialDraft.seasonNumber);
  const [rawEpisodeNumber, setRawEpisodeNumber] = useState(String(initialDraft.episodeNumber));
  const [error, setError] = useState<string | null>(null);
  const savedDraft = useRef({ libraryItemId: item.library_item_id, completedMode, ...initialDraft });

  useEffect(() => {
    const previous = savedDraft.current;
    const contextChanged = previous.libraryItemId !== item.library_item_id || previous.completedMode !== completedMode;
    // Optimistic values are not a saved baseline. A failed save returning to
    // that baseline must leave the local input available for retry.
    if (!contextChanged && (isSaving || (
      previous.seasonNumber === initialDraft.seasonNumber && previous.episodeNumber === initialDraft.episodeNumber
    ))) return;
    savedDraft.current = { libraryItemId: item.library_item_id, completedMode, ...initialDraft };
    setSelectedSeasonNumber(initialDraft.seasonNumber);
    setRawEpisodeNumber(String(initialDraft.episodeNumber));
    setError(null);
  }, [item.library_item_id, initialDraft.seasonNumber, initialDraft.episodeNumber, completedMode, isSaving]);

  const selectedSeason = seasons.find((season) => season.season_number === selectedSeasonNumber);
  const choiceSeasonNumber = episodeChoiceSeasonNumber(selectedSeasonNumber, item.season_number, seasons);
  const readEnabled = !completedMode && seasons.length > 0 && needsReleasedEpisodeLookup({
    seasonEpisodeCount: selectedSeason?.episode_count,
    totalEpisodes
  });
  const availability = useEpisodeAvailability(item.content_id, choiceSeasonNumber, readEnabled, item.library_item_id);
  const owner = useAuthStore(state => state.user?.id);
  const focused = useIsFocused();
  const readScope = useMemo(() => ({ owner, itemId: item.library_item_id, contentId: item.content_id, seasonNumber: choiceSeasonNumber }),
    [owner, item.library_item_id, item.content_id, choiceSeasonNumber]);
  const currentRead = useRef({ scope: readScope, focused, completed: completedMode });
  currentRead.current = { scope: readScope, focused, completed: completedMode };
  const mounted = useRef(false);
  const readOperation = useRef<{ scope: typeof readScope; token: symbol } | null>(null);
  const [retryScope, setRetryScope] = useState<typeof readScope | null>(null);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (availability.readState.isError) setRetryScope(readScope);
  }, [availability.readState.isError, readScope]);
  const retryRead = async () => {
    const now = currentRead.current, auth = useAuthStore.getState();
    if (!mounted.current || now.scope !== readScope || !now.focused || now.completed || !readScope.owner ||
        auth.isLoading || auth.user?.id !== readScope.owner || isOffline || availability.readState.isPaused ||
        availability.readState.isFetching || (!readEnabled && retryScope !== readScope) ||
        readOperation.current?.scope === readScope) return;
    const operation = { scope: readScope, token: Symbol("episode-choice-read") };
    readOperation.current = operation;
    setRetryScope(readScope);
    try { await availability.retryRead(); }
    finally { if (readOperation.current === operation) readOperation.current = null; }
  };
  const showReadRetry = !completedMode && (availability.readState.isError || retryScope === readScope);
  const choiceMode = resolveEpisodeChoiceMode({
    seasonEpisodeCount: selectedSeason?.episode_count,
    totalEpisodes,
    releasedEpisodes: availability.data?.releasedEpisodes ?? []
  });
  const choiceInfo = episodeChoiceInfoText({
    mode: choiceMode, totalEpisodes, ...availability.readState, isPaused: availability.readState.isPaused || isOffline
  });
  const upperBound = selectedSeason?.episode_count
    ?? totalEpisodes
    ?? MAX_MANUAL_EPISODE_NUMBER;
  const draftEpisodeNumber = rawEpisodeNumber === "" ? 0 : Number(rawEpisodeNumber);
  const draftWatchedThrough = progressDraftWatchedThrough(item, { seasonNumber: selectedSeasonNumber, episodeNumber: draftEpisodeNumber });
  const draftProgress = resolveEpisodeProgress({
    contentType: item.content_type,
    episodeCount: totalEpisodes,
    watchedEpisodeCount: item.watched_episode_count,
    derivedWatchedThrough: null,
    manualWatchedThrough: draftWatchedThrough,
    completed: completedMode,
  });
  const progressHeader = episodeProgressHeader({
    watchedThrough: draftProgress.watchedThrough,
    draftEpisodeNumber,
    totalEpisodes,
    mode: choiceMode,
    hasSeasonSelector
  });
  const unchanged = item.manual_watched_episode_number !== null
    && initialDraft.seasonNumber === selectedSeasonNumber
    && initialDraft.episodeNumber === draftEpisodeNumber;
  const disabled = isSaving || isUnavailable;
  const saveDisabled = disabled || isOffline || unchanged || rawEpisodeNumber === "";
  const statusLabel = completedMode
    ? EPISODE_PROGRESS_COMPLETED_COPY.modeLabel
    : !unchanged
    ? "저장 전"
    : item.progress_source === "manual"
      ? "직접 설정함"
      : item.progress_source === "episode_progress"
        ? "에피소드 체크 기준"
        : null;
  const derivedDiffers = (completedMode || item.progress_source === "manual")
    && item.derived_watched_through !== null
    && item.derived_watched_through !== item.effective_watched_through;

  const changeDraft = (next: number) => {
    setRawEpisodeNumber(String(Math.min(upperBound, Math.max(0, Math.floor(next)))));
    setError(null);
  };

  const selectSeason = (seasonNumber: number) => {
    setSelectedSeasonNumber(seasonNumber);
    const savedValue = item.manual_watched_episode_number !== null
      && item.manual_watched_season_number === seasonNumber
      ? item.manual_watched_episode_number
      : 0;
    setRawEpisodeNumber(String(savedValue));
    setError(null);
  };

  const save = () => {
    if (saveDisabled) return;
    const normalized = normalizeManualEpisodeInput({
      rawEpisodeNumber,
      seasonNumber: selectedSeasonNumber,
      seasons,
      totalEpisodes,
    });
    if (!normalized.ok) {
      setError(getErrorMessage(normalized.reason));
      return;
    }
    onSave({ seasonNumber: selectedSeasonNumber, episodeNumber: normalized.episodeNumber });
  };

  const reset = () => {
    confirmDestructive({
      title: MANUAL_PROGRESS_COPY.resetTitle,
      message: MANUAL_PROGRESS_COPY.resetMessage,
      confirmLabel: MANUAL_PROGRESS_COPY.resetConfirm,
      onConfirm: () => onSave(null),
    });
  };

  return (
    <View
      style={[
        styles.card,
        !completedMode && (item.progress_source === "none" || highlighted) ? styles.cardHighlighted : null,
        disabled ? styles.disabled : null,
      ]}
    >
      <View style={styles.header}>
        <Text style={styles.title}>시청 진행</Text>
        <View style={styles.headerMeta}>
          <Text style={styles.summary}>
            {progressHeader.summary}
          </Text>
          {statusLabel ? <Text style={styles.mode}>{statusLabel}</Text> : null}
        </View>
      </View>

      {progressHeader.barMax !== null ? (
        <View
          accessibilityRole="progressbar"
          accessibilityValue={{ min: 0, max: progressHeader.barMax, now: progressHeader.barNow }}
          aria-valuemin={0}
          aria-valuemax={progressHeader.barMax}
          aria-valuenow={progressHeader.barNow}
          style={styles.progressTrack}
        >
          <View
            style={[
              styles.progressFill,
              { width: `${progressHeader.barMax > 0 ? Math.round(progressHeader.barNow / progressHeader.barMax * 100) : 0}%` },
            ]}
          />
        </View>
      ) : null}

      {!completedMode && (choiceInfo !== null || showReadRetry) ? (
        <View style={styles.availabilityInfo}>
          <Text accessibilityLiveRegion="polite" style={styles.availabilityText}>{choiceInfo}</Text>
          {showReadRetry ? <Pressable accessibilityRole="button" accessibilityLabel="공개 회차 다시 불러오기"
            aria-busy={availability.readState.isFetching} onPress={() => void retryRead()} style={styles.quickButton}>
            <Text style={styles.availabilityText}>{availability.readState.isFetching ? "불러오는 중…" : availability.readState.isError ? "다시 시도" : "다시 불러오기"}</Text>
          </Pressable> : null}
        </View>
      ) : null}

      {!completedMode && hasSeasonSelector ? (
        <View style={styles.section}>
          <Text style={styles.label}>시즌</Text>
          <HorizontalChoiceRail
            contentContainerStyle={styles.seasons}
            disabled={disabled}
            itemStride={84}
            nextLabel="다음 시즌 보기"
            previousLabel="이전 시즌 보기"
            selectedIndex={Math.max(0, seasons.findIndex((season) => season.season_number === selectedSeasonNumber))}
          >
            {seasons.map((season) => {
              const selected = season.season_number === selectedSeasonNumber;
              return (
                <Pressable
                  key={season.season_number}
                  accessibilityRole="button"
                  {...selectionAriaProps("button", selected, Platform.OS)} aria-disabled={disabled}
                  disabled={disabled}
                  onPress={() => selectSeason(season.season_number)}
                  style={[styles.seasonButton, selected ? styles.seasonButtonSelected : null]}
                >
                  <Text style={[styles.seasonText, selected ? styles.seasonTextSelected : null]}>
                    시즌 {season.season_number}
                  </Text>
                </Pressable>
              );
            })}
          </HorizontalChoiceRail>
        </View>
      ) : null}

      {!completedMode ? <View style={styles.section}>
        <Text style={styles.label}>여기까지 봤어요</Text>
        {choiceMode.kind !== "manual" ? (
          <View accessibilityRole="radiogroup" style={styles.episodeChoicesSection}>
            <Text style={styles.choiceHint}>회차 빠른 선택</Text>
            <HorizontalChoiceRail
              contentContainerStyle={styles.episodeChoices}
              disabled={disabled}
              itemStride={60}
              nextLabel="다음 회차 보기"
              previousLabel="이전 회차 보기"
              selectedIndex={Math.max(0, choiceMode.numbers.indexOf(draftEpisodeNumber))}
            >
              {choiceMode.numbers.map((episodeNumber) => {
                const selected = episodeNumber === draftEpisodeNumber;
                return (
                  <Pressable
                    key={episodeNumber}
                    accessibilityLabel={`${episodeNumber}화까지 봄`}
                    accessibilityRole="radio"
                    {...selectionAriaProps("radio", selected, Platform.OS)} aria-disabled={disabled}
                    disabled={disabled}
                    onPress={() => changeDraft(episodeNumber)}
                    {...(Platform.OS === "web" ? {
                      onKeyDown: (event: { key: string; preventDefault: () => void }) => {
                        if (event.key === " " && !disabled) {
                          event.preventDefault();
                          changeDraft(episodeNumber);
                        }
                      }
                    } : {})}
                    style={[styles.episodeChoice, selected ? styles.episodeChoiceSelected : null]}
                  >
                    <Text style={[styles.episodeChoiceText, selected ? styles.episodeChoiceTextSelected : null]}>
                      {episodeNumber}화
                    </Text>
                  </Pressable>
                );
              })}
            </HorizontalChoiceRail>
          </View>
        ) : null}
        {choiceMode.kind === "manual" ? <View style={styles.stepper}>
          <Pressable
            accessibilityLabel="시청 회차 1 줄이기"
            accessibilityRole="button"
            aria-disabled={disabled || draftEpisodeNumber <= 0}
            disabled={disabled || draftEpisodeNumber <= 0}
            hitSlop={4}
            onPress={() => changeDraft(draftEpisodeNumber - 1)}
            style={styles.stepButton}
          >
            <Ionicons color={colors.text} name="remove" size={20} />
          </Pressable>
          <TextInput
            accessibilityHint="숫자만 입력합니다. 0은 아직 보지 않음을 뜻합니다."
            accessibilityLabel="여기까지 본 회차 입력"
            editable={!disabled}
            keyboardType="number-pad"
            onChangeText={(value) => {
              const digits = value.replace(/\D/g, "");
              if (!digits) {
                setRawEpisodeNumber("");
              } else {
                setRawEpisodeNumber(String(Math.min(upperBound, Number(digits))));
              }
              setError(null);
            }}
            selectTextOnFocus
            style={styles.input}
            value={rawEpisodeNumber}
          />
          <Text style={styles.unit}>화</Text>
          <Pressable
            accessibilityLabel="시청 회차 1 늘리기"
            accessibilityRole="button"
            aria-disabled={disabled || draftEpisodeNumber >= upperBound}
            disabled={disabled || draftEpisodeNumber >= upperBound}
            hitSlop={4}
            onPress={() => changeDraft(draftEpisodeNumber + 1)}
            style={styles.stepButton}
          >
            <Ionicons color={colors.text} name="add" size={20} />
          </Pressable>
        </View> : null}
        {error ? <Text style={styles.error}>{error}</Text> : null}
      </View> : null}

      <Text accessibilityLiveRegion="polite" style={styles.next}>
        {completedMode
          ? EPISODE_PROGRESS_COMPLETED_COPY.summary
          : draftProgress.isComplete
          ? "모든 화 시청 완료"
          : `다음에 볼 화 · ${draftProgress.nextEpisodeNumber ?? 1}화`}
      </Text>

      {completedMode ? <Text style={styles.completedHint}>{EPISODE_PROGRESS_COMPLETED_COPY.hint}</Text> : null}

      {!completedMode ? <>
      <View style={styles.quickActions}>
        <Pressable accessibilityRole="button" disabled={disabled} onPress={() => changeDraft(0)} style={styles.quickButton}>
          <Text style={styles.quickText}>아직 안 봄</Text>
        </Pressable>
        {totalEpisodes !== null ? (
          <Pressable accessibilityRole="button" disabled={disabled} onPress={() => changeDraft(upperBound)} style={styles.quickButton}>
            <Text style={styles.quickText}>전부 봤음</Text>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          aria-disabled={disabled || item.progress_source !== "manual"}
          disabled={disabled || item.progress_source !== "manual"}
          onPress={reset}
          style={styles.quickButton}
        >
          <Text style={styles.quickText}>되돌리기</Text>
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        aria-disabled={saveDisabled}
        disabled={saveDisabled}
        onPress={save}
        style={[styles.saveButton, saveDisabled ? styles.buttonDisabled : null]}
      >
        <Text style={styles.saveText}>{isSaving ? "저장 중" : "저장"}</Text>
      </Pressable>

      </> : null}

      {isUnavailable ? (
        <Text style={styles.notice}>서버 업데이트 후 사용할 수 있습니다</Text>
      ) : null}
      {isOffline ? <Text style={styles.notice}>오프라인에서는 저장할 수 없습니다</Text> : null}
      {derivedDiffers ? (
        <Text style={styles.notice}>
          에피소드 체크로는 {item.derived_watched_through}화까지 기록되어 있습니다
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        disabled={disabled}
        onPress={onOpenEpisodes}
        style={styles.episodesButton}
      >
        <Text style={styles.episodesText}>에피소드를 하나씩 체크하려면 · 에피소드 보기</Text>
        <Ionicons color={colors.primary} name="chevron-forward" size={16} />
      </Pressable>
    </View>
  );
}

function HorizontalChoiceRail({
  children,
  contentContainerStyle,
  disabled,
  itemStride,
  nextLabel,
  previousLabel,
  selectedIndex,
}: {
  children: ReactNode;
  contentContainerStyle: StyleProp<ViewStyle>;
  disabled: boolean;
  itemStride: number;
  nextLabel: string;
  previousLabel: string;
  selectedIndex: number;
}) {
  const scrollRef = useRef<ScrollView>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const nextOffset = Math.max(0, selectedIndex * itemStride - itemStride);
      offsetRef.current = nextOffset;
      scrollRef.current?.scrollTo({ x: nextOffset, animated: false });
    });
    return () => cancelAnimationFrame(frame);
  }, [itemStride, selectedIndex]);

  const scrollBy = (direction: -1 | 1) => {
    const nextOffset = Math.max(0, offsetRef.current + direction * itemStride * 4);
    offsetRef.current = nextOffset;
    scrollRef.current?.scrollTo({ x: nextOffset, animated: true });
  };

  return (
    <View style={styles.choiceRail}>
      <Pressable
        accessibilityLabel={previousLabel}
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => scrollBy(-1)}
        style={styles.choiceRailButton}
      >
        <Ionicons color={colors.textMuted} name="chevron-back" size={20} />
      </Pressable>
      <ScrollView
        ref={scrollRef}
        contentContainerStyle={contentContainerStyle}
        directionalLockEnabled
        horizontal
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        onScroll={(event) => {
          offsetRef.current = event.nativeEvent.contentOffset.x;
        }}
        scrollEnabled={!disabled}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator
        style={styles.choiceRailScroll}
      >
        {children}
      </ScrollView>
      <Pressable
        accessibilityLabel={nextLabel}
        accessibilityRole="button"
        disabled={disabled}
        onPress={() => scrollBy(1)}
        style={styles.choiceRailButton}
      >
        <Ionicons color={colors.textMuted} name="chevron-forward" size={20} />
      </Pressable>
    </View>
  );
}

function getErrorMessage(reason: string): string {
  switch (reason) {
    case "empty": return "회차를 입력해 주세요";
    case "not_a_number": return "숫자로 입력해 주세요";
    case "negative": return "0 이상의 회차를 입력해 주세요";
    case "exceeds_season_total": return "선택한 시즌의 총 화수 이하로 입력해 주세요";
    default: return "회차는 9999 이하로 입력해 주세요";
  }
}

const styles = StyleSheet.create({
  availabilityInfo: { gap: spacing.sm },
  availabilityText: { ...typography.caption, color: colors.textMuted },
  completedHint: { ...typography.caption, color: colors.textMuted },
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: 1,
    gap: spacing.lg,
    padding: spacing.lg,
  },
  cardHighlighted: { borderColor: colors.primary, borderWidth: 2 },
  disabled: { opacity: 0.55 },
  header: { alignItems: "flex-start", flexDirection: "row", justifyContent: "space-between" },
  title: { ...typography.headline, color: colors.text },
  headerMeta: { alignItems: "flex-end", gap: spacing.xs },
  summary: { ...typography.label, color: colors.text, fontVariant: ["tabular-nums"] },
  mode: { ...typography.caption, color: colors.textMuted },
  progressTrack: { backgroundColor: colors.surfaceMuted, borderRadius: radius.sm, height: 8, overflow: "hidden" },
  progressFill: { backgroundColor: colors.primary, height: "100%" },
  section: { gap: spacing.sm },
  label: { ...typography.label, color: colors.textMuted },
  episodeChoicesSection: { gap: spacing.xs },
  choiceHint: { ...typography.caption, color: colors.textMuted },
  choiceRail: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs,
    maxWidth: "100%",
    minWidth: 0,
    overflow: "hidden",
    width: "100%",
  },
  choiceRailButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    flexShrink: 0,
    height: 44,
    justifyContent: "center",
    width: 44,
  },
  choiceRailScroll: {
    flex: 1,
    maxWidth: "100%",
    minWidth: 0,
  },
  episodeChoices: { gap: spacing.sm },
  episodeChoice: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 52,
    paddingHorizontal: spacing.sm,
  },
  episodeChoiceSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  episodeChoiceText: { ...typography.label, color: colors.text, fontVariant: ["tabular-nums"] },
  episodeChoiceTextSelected: { color: colors.surface },
  seasons: { gap: spacing.sm },
  seasonButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  seasonButtonSelected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  seasonText: { ...typography.label, color: colors.textMuted },
  seasonTextSelected: { color: colors.primary },
  stepper: { alignItems: "center", flexDirection: "row", gap: spacing.sm },
  stepButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    height: 40,
    justifyContent: "center",
    width: 40,
  },
  input: {
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    color: colors.text,
    ...typography.title,
    fontVariant: ["tabular-nums"],
    minHeight: 44,
    minWidth: 88,
    paddingHorizontal: spacing.sm,
    textAlign: "center",
  },
  unit: { ...typography.body, color: colors.textMuted },
  error: { ...typography.caption, color: colors.danger },
  next: { ...typography.headline, color: colors.primary },
  quickActions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  quickButton: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.sm,
    borderWidth: 1,
    justifyContent: "center",
    minHeight: 44,
    paddingHorizontal: spacing.md,
  },
  quickText: { ...typography.label, color: colors.text },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    justifyContent: "center",
    minHeight: 48,
  },
  buttonDisabled: { backgroundColor: colors.border },
  saveText: { ...typography.headline, color: colors.surface },
  notice: { ...typography.caption, color: colors.textMuted },
  episodesButton: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 44,
  },
  episodesText: { ...typography.label, color: colors.primary, flex: 1 },
});
