import { ReadRetryButton } from "@/components/common/ReadRetryButton";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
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
import { useNetworkOnline } from "@/hooks/useNetworkOnline";
import { useAuthStore } from "@/stores/authStore";
import { confirmDestructive } from "@/utils/confirmDestructive";
import { CHOICE_RAIL_REVEAL_FALLBACK_MS, choicePageOffset, choiceRailPlacement, visibleChoiceOffset } from "@/utils/episodeChoiceRail";
import { EPISODE_PROGRESS_COMPLETED_COPY, MANUAL_PROGRESS_COPY, resolveEpisodeChoiceMode, episodeChoiceInfoText, episodeChoiceSeasonNumber, isEpisodeProgressCompletedMode, createEpisodeProgressDraft, progressDraftWatchedThrough, needsReleasedEpisodeLookup, episodeProgressHeader, episodeProgressSaveState } from "@/utils/contentDetailView";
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
  onSave: (progress: { seasonNumber: number | null; episodeNumber: number } | null) => void;
  onOpenEpisodes: () => void;
  highlighted?: boolean;
}

export function EpisodeProgressCard({
  item,
  totalEpisodes,
  isSaving,
  isUnavailable = false,
  onSave,
  onOpenEpisodes,
  highlighted = false,
}: EpisodeProgressCardProps) {
  const isOffline = !useNetworkOnline();
  const completedMode = isEpisodeProgressCompletedMode({ statuses: item.statuses, totalEpisodes });
  const seasons = selectLibraryProgressSeasons(item, item.season_episode_counts);
  const hasSeasonSelector = seasons.length > 1;
  const { seasonNumber: savedSeasonNumber, episodeNumber: savedEpisodeNumber } = createEpisodeProgressDraft(item);
  const [selectedSeasonNumber, setSelectedSeasonNumber] = useState<number | null>(savedSeasonNumber);
  const [rawEpisodeNumber, setRawEpisodeNumber] = useState(String(savedEpisodeNumber));
  const selectedSeasonButton = useRef<View>(null);
  const selectedEpisodeButton = useRef<View>(null);
  const [error, setError] = useState<string | null>(null);
  const savedDraft = useRef({ libraryItemId: item.library_item_id, completedMode, savedSeasonNumber, savedEpisodeNumber });

  useEffect(() => {
    const previous = savedDraft.current;
    const contextChanged = previous.libraryItemId !== item.library_item_id || previous.completedMode !== completedMode;
    // Optimistic values are not a saved baseline. A failed save returning to
    // that baseline must leave the local input available for retry.
    if (!contextChanged && (isSaving || (
      previous.savedSeasonNumber === savedSeasonNumber && previous.savedEpisodeNumber === savedEpisodeNumber
    ))) return;
    savedDraft.current = { libraryItemId: item.library_item_id, completedMode, savedSeasonNumber, savedEpisodeNumber };
    setSelectedSeasonNumber(savedSeasonNumber);
    setRawEpisodeNumber(String(savedEpisodeNumber));
    setError(null);
  }, [item.library_item_id, savedSeasonNumber, savedEpisodeNumber, completedMode, isSaving]);

  const selectedSeasonIndex = seasons.findIndex((season) => season.season_number === selectedSeasonNumber);
  const selectedSeason = seasons[selectedSeasonIndex];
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
  const selectedEpisodeIndex = choiceMode.kind === "manual" ? -1 : choiceMode.numbers.indexOf(draftEpisodeNumber);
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
  const disabled = isSaving || isUnavailable;
  const { saveDisabled, statusLabel } = episodeProgressSaveState({
    progressSource: item.progress_source,
    hasManualValue: item.manual_watched_episode_number !== null,
    completedMode,
    initialDraft: { seasonNumber: savedSeasonNumber, episodeNumber: savedEpisodeNumber },
    draft: { seasonNumber: selectedSeasonNumber, episodeNumber: draftEpisodeNumber },
    rawEmpty: rawEpisodeNumber === "",
    blocked: disabled || isOffline
  });
  const derivedDiffers = (completedMode || item.progress_source === "manual")
    && item.derived_watched_through !== null
    && item.derived_watched_through !== item.effective_watched_through;

  const changeDraft = (next: number) => {
    setRawEpisodeNumber(String(Math.min(upperBound, Math.max(0, Math.floor(next)))));
    setError(null);
  };

  const selectSeason = (seasonNumber: number) => {
    if (seasonNumber === selectedSeasonNumber) return;
    setSelectedSeasonNumber(seasonNumber);
    setRawEpisodeNumber(String(seasonNumber === savedSeasonNumber ? savedEpisodeNumber : 0));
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
          {showReadRetry ? <ReadRetryButton subject="공개 회차" isFetching={availability.readState.isFetching} onPress={() => void retryRead()} compact isError={availability.readState.isError} style={{ alignItems: "center" }} /> : null}
        </View>
      ) : null}

      {!completedMode && hasSeasonSelector ? (
        <View style={styles.section}>
          <Text style={styles.label}>시즌</Text>
          <HorizontalChoiceRail
            contentContainerStyle={styles.seasons}
            disabled={disabled}
            hasNextChoice={selectedSeasonIndex >= 0 && selectedSeasonIndex < seasons.length - 1}
            nextLabel="다음 시즌 보기"
            previousLabel="이전 시즌 보기"
            selectedValue={selectedSeasonNumber}
            selectedButton={selectedSeasonButton}
          >
            {seasons.map((season) => {
              const selected = season.season_number === selectedSeasonNumber;
              return (
                <Pressable
                  key={season.season_number}
                  ref={selected ? selectedSeasonButton : undefined}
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
              hasNextChoice={selectedEpisodeIndex >= 0 && selectedEpisodeIndex < choiceMode.numbers.length - 1}
              nextLabel="다음 회차 보기"
              previousLabel="이전 회차 보기"
              selectedValue={draftEpisodeNumber}
              selectedButton={selectedEpisodeButton}
            >
              {choiceMode.numbers.map((episodeNumber) => {
                const selected = episodeNumber === draftEpisodeNumber;
                return (
                  <Pressable
                    key={episodeNumber}
                    ref={selected ? selectedEpisodeButton : undefined}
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
            accessibilityHint="숫자만 입력해요. 0은 아직 보지 않음을 뜻해요."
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
        <Text style={styles.notice}>서버 업데이트 후 사용할 수 있어요</Text>
      ) : null}
      {isOffline ? <Text style={styles.notice}>오프라인에서는 저장할 수 없어요</Text> : null}
      {derivedDiffers ? (
        <Text style={styles.notice}>
          에피소드 체크로는 {item.derived_watched_through}화까지 기록되어 있어요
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
  hasNextChoice,
  nextLabel,
  previousLabel,
  selectedButton,
  selectedValue,
}: {
  children: ReactNode;
  contentContainerStyle: StyleProp<ViewStyle>;
  disabled: boolean;
  hasNextChoice: boolean;
  nextLabel: string;
  previousLabel: string;
  selectedButton: RefObject<View | null>;
  selectedValue: number | null;
}) {
  const scrollRef = useRef<ScrollView>(null);
  const choicesRef = useRef<View>(null);
  const offsetRef = useRef(0);
  const [railWidth, setRailWidth] = useState(0);
  const [viewport, setViewport] = useState(0);
  const [contentWidth, setContentWidth] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [edge, setEdge] = useState<"start" | "middle" | "end">("start");
  // Compare against the full row so adding or removing arrows cannot change the fit decision.
  const overflow = railWidth > 0 && contentWidth > railWidth + 1;
  const end = Math.max(0, contentWidth - viewport);
  const trackOffset = useCallback((x: number) => {
    const offset = Math.max(0, Math.min(end, x));
    offsetRef.current = offset;
    setEdge(offset <= 1 ? "start" : end - offset <= 1 ? "end" : "middle");
  }, [end]);

  useEffect(() => {
    if (revealed) return;
    const timeout = setTimeout(() => setRevealed(true), CHOICE_RAIL_REVEAL_FALLBACK_MS);
    return () => clearTimeout(timeout);
  }, [revealed]);

  useEffect(() => {
    trackOffset(offsetRef.current);
    if (!revealed) {
      const placement = choiceRailPlacement(railWidth, viewport, contentWidth);
      if (placement === "measuring") return;
      if (placement === "fits") {
        setRevealed(true);
        return;
      }
    }
    if (!overflow || !viewport || !choicesRef.current) return;
    const button = selectedButton.current;
    if (!button) {
      scrollRef.current?.scrollTo({ x: 0, animated: false });
      setRevealed(true);
      return;
    }
    let cancelled = false;
    button.measureLayout(choicesRef.current, (left, _top, width) => {
      if (cancelled) return;
      if (width > 0) {
        const offset = offsetRef.current;
        const lookahead = hasNextChoice ? width + spacing.sm : 0;
        const target = visibleChoiceOffset(offset, viewport, end, left, width, lookahead);
        if (Math.abs(target - offset) > 1) scrollRef.current?.scrollTo({ x: target, animated: false });
      }
      setRevealed(true);
    });
    return () => { cancelled = true; };
  }, [contentWidth, end, hasNextChoice, overflow, railWidth, revealed, selectedButton, selectedValue, trackOffset, viewport]);

  const scrollBy = (direction: -1 | 1) => {
    const x = choicePageOffset(offsetRef.current, viewport, end, direction);
    scrollRef.current?.scrollTo({ x, animated: true });
  };
  const backDisabled = disabled || edge === "start";
  const forwardDisabled = disabled || edge === "end";

  return (
    <View style={[styles.choiceRail, !revealed && styles.hiddenChoiceRail]} onLayout={event => setRailWidth(event.nativeEvent.layout.width)}>
      {overflow && <Pressable
        accessibilityLabel={previousLabel}
        accessibilityRole="button"
        disabled={backDisabled}
        aria-disabled={backDisabled}
        onPress={() => scrollBy(-1)}
        style={[styles.choiceRailButton, backDisabled && styles.disabled]}
      >
        <Ionicons color={colors.textMuted} name="chevron-back" size={20} />
      </Pressable>}
      <ScrollView
        ref={scrollRef}
        directionalLockEnabled
        horizontal
        keyboardShouldPersistTaps="handled"
        nestedScrollEnabled
        onLayout={event => setViewport(event.nativeEvent.layout.width)}
        onContentSizeChange={setContentWidth}
        onScroll={event => trackOffset(event.nativeEvent.contentOffset.x)}
        scrollEnabled={!disabled}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator
        style={styles.choiceRailScroll}
      >
        <View ref={choicesRef} collapsable={false} style={[styles.choiceRow, contentContainerStyle]}>
          {children}
        </View>
      </ScrollView>
      {overflow && <Pressable
        accessibilityLabel={nextLabel}
        accessibilityRole="button"
        disabled={forwardDisabled}
        aria-disabled={forwardDisabled}
        onPress={() => scrollBy(1)}
        style={[styles.choiceRailButton, forwardDisabled && styles.disabled]}
      >
        <Ionicons color={colors.textMuted} name="chevron-forward" size={20} />
      </Pressable>}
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
  hiddenChoiceRail: { opacity: 0 },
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
  choiceRow: { flexDirection: "row" },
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
