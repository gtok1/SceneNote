import { useNavigation, usePreventRemove, useRoute } from "@react-navigation/native";
import { useNetworkState } from "expo-network";
import { useEffect, useMemo, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from "react-native";

import { ErrorState } from "@/components/common/ErrorState";
import { YearSelect } from "@/components/common/YearSelect";
import { RatingInput } from "@/components/form/RatingInput";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useUpdateLibraryWatchDates } from "@/hooks/useLibrary";
import { MANUAL_PROGRESS_COPY } from "@/utils/contentDetailView";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { ERROR_COPY } from "@/utils/errorCopy";
import { isNetworkOffline } from "@/utils/networkStatus";
import { useContentReview, useSaveContentReview } from "@/hooks/useReviews";
import { confirmDiscard } from "@/utils/confirmDiscard";
import { guardReviewBrowserTraversal } from "@/utils/reviewBrowserTraversalGuard";
import { createReviewDraftSnapshot, isReviewContentDirty, isReviewDraftDirty, parseWatchDateParts, rebaseReviewDraft, type ReviewDraft, type WatchDateParts } from "@/utils/reviewDraft";
import { reviewSubmitFeedbackMessage, type ReviewSubmitFeedback } from "@/utils/reviewSubmitFeedback";
import { todayWatchDateParts, WATCH_DATE_INPUT_COPY } from "@/utils/watchDateInput";

interface ContentReviewEditorProps {
  contentId: string;
  libraryItemId: string;
  firstWatchedAt: string | null;
  lastWatchedAt: string | null;
  contentAirDate: string | null;
  contentEndDate: string | null;
  contentAirYear: number | null;
  onSaved: (result: { existingReviewRetained: boolean }) => void;
}

interface ReleaseWatchDate extends WatchDateParts {
  isoDate: string;
  yearNumber: number;
}

export function ContentReviewEditor({
  contentId,
  libraryItemId,
  firstWatchedAt,
  lastWatchedAt,
  contentAirDate,
  contentEndDate,
  contentAirYear,
  onSaved
}: ContentReviewEditorProps) {
  const network = useNetworkState();
  const review = useContentReview(contentId);
  const saveReview = useSaveContentReview(contentId);
  const saveWatchDates = useUpdateLibraryWatchDates();
  const [submitError, setSubmitError] = useState<ReviewSubmitFeedback | null>(null);
  const releaseWatchDate = useMemo(() => createReleaseWatchDate(contentAirDate), [contentAirDate]);
  const completionWatchDate = useMemo(
    () => createCompletionWatchDate(contentEndDate, releaseWatchDate),
    [contentEndDate, releaseWatchDate]
  );
  const releaseYear = releaseWatchDate?.yearNumber ?? normalizeYear(contentAirYear);
  const sourceSnapshot = useMemo(() => createReviewDraftSnapshot({
    review: {
      rating: review.data?.rating ?? null,
      one_line_review: review.data?.one_line_review ?? null,
      body: review.data?.body ?? null,
      is_spoiler: review.data?.is_spoiler ?? false
    },
    firstWatchedAt,
    lastWatchedAt,
    firstFallback: null,
    lastFallback: null
  }), [
    review.data?.body,
    review.data?.is_spoiler,
    review.data?.one_line_review,
    review.data?.rating,
    firstWatchedAt,
    lastWatchedAt
  ]);
  const [draft, setDraft] = useState<ReviewDraft>(sourceSnapshot);
  const [baseline, setBaseline] = useState<ReviewDraft>(sourceSnapshot);
  const baselineRef = useRef(baseline);
  const sourceRef = useRef(sourceSnapshot);
  const [submitting, setSubmitting] = useState(false);
  const saveLock = useRef(false);
  const saving = submitting || saveReview.isPending || saveWatchDates.isPending;
  const { rating, oneLineReview, body, isSpoiler, firstWatchedDate, lastWatchedDate } = draft;
  const setOneLineReview = (oneLineReview: string) => setDraft((current) => ({ ...current, oneLineReview }));
  const setBody = (body: string) => setDraft((current) => ({ ...current, body }));

  useEffect(() => {
    // Watch-date mutations publish optimistic props, so only accept source values outside a save.
    if (review.isLoading || saving || sourceRef.current === sourceSnapshot) return;
    const previousBaseline = baselineRef.current;
    // Unchanged source fields may still be waiting to catch up with a successful save.
    const nextBaseline = rebaseReviewDraft(sourceSnapshot, sourceRef.current, previousBaseline);
    sourceRef.current = sourceSnapshot;
    baselineRef.current = nextBaseline;
    setDraft((current) => rebaseReviewDraft(current, previousBaseline, nextBaseline));
    setBaseline(nextBaseline);
  }, [review.isLoading, saving, sourceSnapshot]);

  const navigation = useNavigation();
  const route = useRoute();
  const routeContentId = (route.params as { id?: unknown } | undefined)?.id;
  const [leaving, setLeaving] = useState(false);
  const leaveAction = useRef<(() => void) | null>(null);
  const dirty = isReviewDraftDirty(draft, baseline);
  const leave = (action: () => void) => { leaveAction.current = action; setLeaving(true); };
  usePreventRemove(!leaving && (dirty || saving), ({ data }) => {
    if (saveLock.current || saving) return;
    confirmDiscard(() => leave(() => navigation.dispatch(data.action)));
  });
  useEffect(() => {
    if (!leaving) return;
    const action = leaveAction.current;
    leaveAction.current = null;
    action?.();
  }, [leaving]);
  useEffect(() => {
    if (Platform.OS !== "web" || leaving || (!dirty && !saving)) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, saving, leaving]);

  useEffect(() => {
    if (Platform.OS !== "web" || leaving || (!dirty && !saving) || typeof routeContentId !== "string") return;
    const editorPath = `/content/${encodeURIComponent(routeContentId)}`;
    const browser = window as Window & { navigation?: EventTarget };
    return guardReviewBrowserTraversal(browser.navigation, {
      currentUrl: () => window.location.href,
      isFocused: () => navigation.isFocused() && window.location.pathname === editorPath,
      confirmLeave: () => {
        if (saveLock.current || saving) return false;
        let discard = false;
        confirmDiscard(() => { discard = true; });
        return discard;
      }
    });
  }, [dirty, saving, leaving, navigation, routeContentId]);

  const acceptSaved = (fields: Partial<ReviewDraft>) => {
    const nextBaseline = { ...baselineRef.current, ...fields };
    baselineRef.current = nextBaseline;
    setBaseline(nextBaseline);
    setDraft((current) => ({ ...current, ...fields }));
  };

  const submit = async () => {
    if (saveLock.current || review.data === undefined) return;
    setSubmitError(null);
    if (isNetworkOffline(network)) {
      setSubmitError({ kind: "persistent", message: ERROR_COPY.offlineSave });
      return;
    }
    let nextFirstWatchedAt: string | null;
    let nextLastWatchedAt: string | null;
    let dateErrorScope: "first" | "last" | "range" = "first";
    try {
      nextFirstWatchedAt = toIsoWatchDate(firstWatchedDate, "처음 본 시기", releaseWatchDate?.isoDate);
      dateErrorScope = "last";
      nextLastWatchedAt = toIsoWatchDate(
        lastWatchedDate,
        "마지막 본 시기",
        releaseWatchDate?.isoDate
      );
      dateErrorScope = "range";
      if (nextFirstWatchedAt && nextLastWatchedAt && nextFirstWatchedAt > nextLastWatchedAt) {
        throw new Error("처음 본 시기가 마지막 본 시기보다 늦을 수 없습니다.");
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "본 시기를 확인해 주세요.";
      setSubmitError({
        kind: "date", scope: dateErrorScope, message,
        firstWatchedDate: { ...firstWatchedDate }, lastWatchedDate: { ...lastWatchedDate }
      });
      return;
    }

    const hasReviewInput = rating !== null || oneLineReview.trim().length > 0 || body.trim().length > 0;
    const shouldSaveReview = hasReviewInput && isReviewContentDirty(draft, baselineRef.current);
    const hasWatchDateChange =
      nextFirstWatchedAt !== (firstWatchedAt ?? null) || nextLastWatchedAt !== (lastWatchedAt ?? null);
    if (!hasReviewInput && !hasWatchDateChange) {
      setSubmitError({ kind: "persistent", message: "별점, 후기 또는 본 시기를 입력해 주세요." });
      return;
    }

    saveLock.current = true;
    setSubmitting(true);
    let savingWatchDates = false;
    try {
      if (shouldSaveReview) {
        const savedReview = await saveReview.mutateAsync({
          content_id: contentId,
          rating,
          one_line_review: oneLineReview,
          body,
          is_spoiler: isSpoiler
        });
        acceptSaved({
          rating: savedReview.rating,
          oneLineReview: savedReview.one_line_review ?? "",
          body: savedReview.body ?? "",
          isSpoiler: savedReview.is_spoiler
        });
      }

      if (hasWatchDateChange) {
        savingWatchDates = true;
        await saveWatchDates.mutateAsync({
          libraryItemId,
          firstWatchedAt: nextFirstWatchedAt,
          lastWatchedAt: nextLastWatchedAt
        });
        savingWatchDates = false;
        acceptSaved({
          firstWatchedDate: parseWatchDateParts(nextFirstWatchedAt, null),
          lastWatchedDate: parseWatchDateParts(nextLastWatchedAt, null)
        });
      }

      onSaved({
        existingReviewRetained: !hasReviewInput && Boolean(
          review.data?.rating != null || review.data?.one_line_review?.trim() || review.data?.body?.trim()
        )
      });
    } catch (error) {
      const reviewIsSaved = savingWatchDates && hasReviewInput;
      const message = userFacingErrorMessage(error, reviewIsSaved
        ? "본 시기 저장을 확인하지 못했어요. 잠시 후 다시 시도해 주세요."
        : MANUAL_PROGRESS_COPY.reviewSaveFailed);
      setSubmitError({
        kind: "persistent", message,
        ...(reviewIsSaved ? { savedReview: { ...baselineRef.current } } : {})
      });
    } finally {
      saveLock.current = false;
      setSubmitting(false);
    }
  };

  const submitErrorMessage = reviewSubmitFeedbackMessage(submitError, draft);
  const pending = review.isPending || saving;

  if (review.isLoadingError) {
    return (
      <View style={styles.panel}>
        <Text style={styles.title}>내 감상</Text>
        <ErrorState
          message={userFacingErrorMessage(review.error, ERROR_COPY.reviewLoad)}
          onRetry={() => review.refetch()}
        />
      </View>
    );
  }

  return (
    <View style={styles.panel}>
      <View style={styles.titleRow}>
        <Text style={styles.title}>내 감상</Text>
        <Text style={styles.ratingText}>{rating ? `${rating}/10` : "별점 없음"}</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>별점</Text>
        <RatingInput disabled={pending} value={draft.rating} onChange={(rating) => setDraft((current) => ({ ...current, rating }))} />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>한줄 후기</Text>
        <TextInput
          accessibilityLabel="한줄 후기"
          editable={!pending}
          maxLength={120}
          onChangeText={setOneLineReview}
          placeholder="짧게 남기는 한 문장"
          placeholderTextColor={colors.textMuted}
          style={styles.input}
          value={draft.oneLineReview}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>소감</Text>
        <TextInput
          accessibilityLabel="소감"
          editable={!pending}
          maxLength={2000}
          multiline
          onChangeText={setBody}
          placeholder="보고 난 뒤 남기고 싶은 감상"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, styles.bodyInput]}
          textAlignVertical="top"
          value={draft.body}
        />
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>본 시기</Text>
        <View style={styles.dateGroup}>
          <WatchDateInput
            disabled={pending}
            label="처음 본 시기"
            onChange={(firstWatchedDate) => setDraft((current) => ({ ...current, firstWatchedDate }))}
            startYear={releaseYear}
            value={draft.firstWatchedDate}
          />
          <WatchDateInput
            disabled={pending}
            label="마지막 본 시기"
            onChange={(lastWatchedDate) => setDraft((current) => ({ ...current, lastWatchedDate }))}
            onPickToday={() => setDraft((current) => ({ ...current, lastWatchedDate: todayWatchDateParts(new Date()) }))}
            startYear={completionWatchDate?.yearNumber ?? releaseYear}
            value={draft.lastWatchedDate}
          />
        </View>
        <Text style={styles.dateHint}>{createDateHint(releaseWatchDate, completionWatchDate, releaseYear)}</Text>
      </View>

      <View style={styles.spoilerRow}>
        <View style={styles.spoilerTextBox}>
          <Text style={styles.label}>스포일러 포함</Text>
          <Text style={styles.spoilerHint}>소감에 결말이나 반전이 들어가면 켜두세요.</Text>
        </View>
        <Switch
          accessibilityLabel="스포일러 포함"
          disabled={pending}
          onValueChange={(isSpoiler) => setDraft((current) => ({ ...current, isSpoiler }))}
          thumbColor={isSpoiler ? colors.primary : colors.surface}
          trackColor={{ false: colors.border, true: colors.primarySoft }}
          value={draft.isSpoiler}
        />
      </View>

      {review.isRefetchError ? <Text accessibilityLiveRegion="polite" style={styles.errorText}>{userFacingErrorMessage(review.error, ERROR_COPY.reviewLoad)}</Text> : null}
      {submitErrorMessage ? <Text accessibilityLiveRegion="polite" style={styles.errorText}>{submitErrorMessage}</Text> : null}

      <Pressable
        accessibilityRole="button"
        disabled={pending}
        onPress={submit}
        style={[styles.saveButton, pending ? styles.disabled : null]}
      >
        <Text style={styles.saveButtonText}>
          {saveReview.isPending || saveWatchDates.isPending ? "저장 중" : "감상 저장"}
        </Text>
      </Pressable>
    </View>
  );
}

function WatchDateInput({
  label,
  value,
  onChange,
  onPickToday,
  disabled,
  startYear
}: {
  label: string;
  value: WatchDateParts;
  onChange: (value: WatchDateParts) => void;
  onPickToday?: () => void;
  disabled: boolean;
  startYear?: number | undefined;
}) {
  const firstSelectableYear = startYear ?? 1970;
  const lastSelectableYear = Math.max(new Date().getFullYear() + 1, firstSelectableYear);

  return (
    <View style={styles.dateInputBox}>
      <Text style={styles.dateInputLabel}>{label}</Text>
      <View style={styles.dateInputRow}>
        <YearSelect
          disabled={disabled}
          label={`${label} 연도`}
          emptyLabel={WATCH_DATE_INPUT_COPY.emptyYear}
          endYear={lastSelectableYear}
          startYear={firstSelectableYear}
          value={value.year}
          onChange={(year) => onChange({ ...value, year })}
        />
        <DateNumberInput
          accessibilityLabel={`${label} 월 입력`}
          disabled={disabled}
          label="월"
          maxLength={2}
          onChange={(month) => onChange({ ...value, month })}
          value={value.month}
        />
        <DateNumberInput
          accessibilityLabel={`${label} 일 입력`}
          disabled={disabled}
          label="일"
          maxLength={2}
          onChange={(day) => onChange({ ...value, day })}
          value={value.day}
        />
        {onPickToday ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={WATCH_DATE_INPUT_COPY.todayAccessibilityLabel}
            aria-disabled={disabled}
            disabled={disabled}
            onPress={onPickToday}
            style={[styles.todayButton, disabled && styles.disabled]}
          >
            <Text style={styles.todayButtonText}>{WATCH_DATE_INPUT_COPY.today}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

function DateNumberInput({
  accessibilityLabel,
  label,
  value,
  onChange,
  maxLength,
  disabled
}: {
  accessibilityLabel: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
  disabled: boolean;
}) {
  return (
    <View style={styles.dateNumberBox}>
      <TextInput
        accessibilityLabel={accessibilityLabel}
        editable={!disabled}
        inputMode="numeric"
        keyboardType="number-pad"
        maxLength={maxLength}
        onChangeText={(text) => onChange(text.replace(/\D/g, "").slice(0, maxLength))}
        placeholder={label}
        placeholderTextColor={colors.textMuted}
        style={styles.dateNumberInput}
        value={value}
      />
      <Text style={styles.dateNumberLabel}>{label}</Text>
    </View>
  );
}

function toIsoWatchDate(value: WatchDateParts, label: string, minimumDate?: string): string | null {
  if (!value.year) return null;

  const year = Number(value.year);
  const month = value.month ? Number(value.month) : 1;
  const day = value.day ? Number(value.day) : 1;
  if (!Number.isInteger(year) || year < 1900 || year > new Date().getFullYear() + 1) {
    throw new Error(`${label}의 연도를 확인해 주세요.`);
  }
  if (!Number.isInteger(month) || month < 1 || month > 12) {
    throw new Error(`${label}의 월은 1부터 12까지 입력해 주세요.`);
  }
  if (!Number.isInteger(day) || day < 1 || day > 31) {
    throw new Error(`${label}의 일은 1부터 31까지 입력해 주세요.`);
  }

  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    throw new Error(`${label}에 존재하지 않는 날짜가 입력되었습니다.`);
  }

  const isoDate = `${year}-${padDatePart(month)}-${padDatePart(day)}`;
  if (minimumDate && isoDate < minimumDate) {
    throw new Error(`${label}는 작품 공개일(${formatKoreanDate(minimumDate)}) 이후로 입력해 주세요.`);
  }

  return isoDate;
}

function padDatePart(value: number): string {
  return String(value).padStart(2, "0");
}

function createReleaseWatchDate(airDate: string | null): ReleaseWatchDate | null {
  const exactDate = parseIsoDate(airDate);
  return exactDate;
}

function createCompletionWatchDate(
  endDate: string | null,
  releaseDate: ReleaseWatchDate | null
): ReleaseWatchDate | null {
  const exactEndDate = parseIsoDate(endDate);
  if (!exactEndDate) return null;
  if (releaseDate && exactEndDate.isoDate < releaseDate.isoDate) return releaseDate;
  return exactEndDate;
}

function parseIsoDate(value: string | null): ReleaseWatchDate | null {
  if (!value) return null;
  const [yearText = "", monthText = "", dayText = ""] = value.split("-");
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) return null;

  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) {
    return null;
  }

  return {
    year: yearText,
    month: monthText.padStart(2, "0"),
    day: dayText.padStart(2, "0"),
    isoDate: `${yearText}-${monthText.padStart(2, "0")}-${dayText.padStart(2, "0")}`,
    yearNumber: year
  };
}

function formatKoreanDate(value: string): string {
  const [year, month, day] = value.split("-");
  return [year ? `${year}년` : "", month ? `${Number(month)}월` : "", day ? `${Number(day)}일` : ""]
    .filter(Boolean)
    .join(" ");
}

function normalizeYear(value: number | null): number | undefined {
  if (!value || !Number.isInteger(value)) return undefined;
  return value;
}

function createDateHint(
  releaseDate: ReleaseWatchDate | null,
  completionDate: ReleaseWatchDate | null,
  releaseYear: number | undefined
): string {
  if (releaseDate && completionDate && completionDate.isoDate !== releaseDate.isoDate) {
    return `처음과 마지막은 공개일(${formatKoreanDate(
      releaseDate.isoDate
    )}) 이후로 입력돼요. 마지막 방영일은 ${formatKoreanDate(
      completionDate.isoDate
    )}로 기록되어 있어요.`;
  }

  if (releaseDate) {
    return `작품 공개일(${formatKoreanDate(releaseDate.isoDate)}) 이후로 입력돼요.`;
  }

  if (releaseYear) {
    return "작품 공개 연도 이후로 입력돼요. 공개 월/일이 없으면 월/일을 비워두세요.";
  }

  return "연도만 알면 월/일을 비워두세요. 저장 시 1월 1일로 기록됩니다.";
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
    padding: spacing.md
  },
  titleRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md
  },
  title: {
    color: colors.text,
    fontSize: 16,
    fontWeight: "900"
  },
  ratingText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: "900"
  },
  field: {
    gap: spacing.sm
  },
  label: {
    color: colors.text,
    fontSize: 13,
    fontWeight: "800"
  },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 14,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  bodyInput: {
    minHeight: 112
  },
  dateGroup: {
    gap: spacing.md
  },
  dateInputBox: {
    gap: spacing.sm
  },
  dateInputLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800"
  },
  dateInputRow: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  dateNumberBox: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.xs
  },
  todayButton: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radius.pill,
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: spacing.md
  },
  todayButtonText: { ...typography.label, color: colors.text },
  dateNumberInput: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 14,
    fontWeight: "800",
    minWidth: 56,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
    textAlign: "center"
  },
  dateNumberLabel: {
    color: colors.textMuted,
    fontSize: 12,
    fontWeight: "800"
  },
  dateHint: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17
  },
  spoilerRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: spacing.md
  },
  spoilerTextBox: {
    flex: 1,
    gap: 2
  },
  spoilerHint: {
    color: colors.textMuted,
    fontSize: 12,
    lineHeight: 17
  },
  errorText: {
    color: colors.danger,
    fontSize: 12,
    fontWeight: "700"
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md
  },
  saveButtonText: {
    color: colors.surface,
    fontWeight: "900"
  },
  disabled: {
    opacity: 0.6
  }
});
