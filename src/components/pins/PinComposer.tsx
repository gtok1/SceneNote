import { useAppUIStore } from "@/stores/appUIStore";
import { isPinDraftDirty } from "@/utils/pinDraft";
import { createPinSaveIdentity } from "@/utils/pinSave";
import { useAuthStore } from "@/stores/authStore";
import { usePinDraftRecovery } from "@/hooks/usePinDraftRecovery";
import { pinDraftBaseline, type PinDraftScope } from "@/utils/pinDraftRecovery";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, usePreventRemove } from "@react-navigation/native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { usePinContext } from "@/hooks/usePinContext";
import { getPinContext } from "@/services/pinContext";
import { confirmDiscard } from "@/utils/confirmDiscard";
import { confirmDestructive } from "@/utils/confirmDestructive";
import { ERROR_COPY } from "@/utils/errorCopy";
import { isNetworkOffline } from "@/utils/networkStatus";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { runWithSaveDeadline } from "@/utils/saveDeadline";
import { useNetworkState } from "expo-network";
import { useCallback, useEffect, useMemo, useState, useRef } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";

import { Provider, useAtom } from "jotai";

import { initialPinFormDraft, pinFormDraftAtom } from "@/atoms/pinFormAtom";
import { EMOTION_LABELS, EMOTION_OPTIONS } from "@/constants/emotions";
import { FORM_CONTENT_MAX_WIDTH } from "@/constants/layout";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useTags } from "@/hooks/useTags";
import { useCreatePin, useDeletePin, useUpdatePin } from "@/hooks/useTimelinePins";
import type { TimelinePin } from "@/types/pins";
import { createPinSchema } from "@/utils/validation";
import { resolveTimecodeInput, formatSecondsToTimecode } from "@/utils/timecode";
import { getHomeLayout } from "@/utils/homeLayout";
import { addTagsFromInput, PIN_TAG_COPY, removeLastTagFragment, suggestPinTags } from "@/utils/pinTagInput";
import { selectionAriaProps } from "@/utils/selectionAria";
import { SpoilerToggle } from "./SpoilerToggle";
import { TagChip } from "./TagChip";
import { TimecodeInput } from "./TimecodeInput";

interface PinComposerProps {
  contentId: string;
  episodeId?: string | null;
  defaultValues?: TimelinePin | null;
  mode: "create" | "edit";
  onSuccess: (pin: TimelinePin) => void;
  onCancel: () => void;
  onDeleted?: () => void;
  recoveryBaselineStatus?: "checking" | "ready" | "unavailable";
}

export function PinComposer(props: PinComposerProps) {
  const owner = useAuthStore(state => state.user?.id ?? "");
  const context = usePinContext(props.contentId, props.episodeId ?? null);
  // A reused new-pin route must never carry another account/context's atom or UUID.
  const key = JSON.stringify([owner, props.contentId, props.episodeId ?? null, props.mode, props.defaultValues?.id ?? null]);
  return <Provider key={key}><PinComposerForm {...props} context={context} /></Provider>;
}

function PinComposerForm({
  contentId,
  episodeId = null,
  defaultValues,
  mode,
  onSuccess,
  onCancel,
  onDeleted,
  recoveryBaselineStatus = "ready",
  context
}: PinComposerProps & { context: ReturnType<typeof usePinContext> }) {
  const addToast = useAppUIStore(state => state.addToast);
  const [draft, setDraft] = useAtom(pinFormDraftAtom);
  const [tagInput, setTagInput] = useState("");
  const { data: allTags, isFetching: fetchingTags, isSuccess: tagsLoaded } = useTags();
  const [error, setError] = useState<string | null>(null);
  const episodeDurationSeconds = context.data?.duration ?? null;
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { gutter } = getHomeLayout(width);
  const headerHeight = useHeaderHeight();
  const navigation = useNavigation();
  const network = useNetworkState();
  const saveLock = useRef(false);
  const [createIdentity] = useState(() => createPinSaveIdentity());
  const timeRef = useRef<TextInput>(null);
  const memoRef = useRef<TextInput>(null);
  const tagRef = useRef<TextInput>(null);
  const scrollRef = useRef<ScrollView>(null);
  const [timeError, setTimeError] = useState<string | undefined>();
  const [tagError, setTagError] = useState<string | null>(null);
  const [initialized, setInitialized] = useState(false);
  const owner = useAuthStore(state => state.user?.id ?? "");
  const authLoading = useAuthStore(state => state.isLoading);
  const [leaving, setLeaving] = useState(false);
  const leaveAction = useRef<(() => void) | null>(null);
  const [initialDraft] = useState(() => ({
    timestamp_seconds: defaultValues?.timestamp_seconds ?? null,
    timecodeDisplay: defaultValues?.timestamp_seconds == null ? "" : formatSecondsToTimecode(defaultValues.timestamp_seconds),
    memo: defaultValues?.memo ?? "", tags: defaultValues?.tags?.map(tag => tag.name) ?? [],
    emotion: defaultValues?.emotion ?? "none", is_spoiler: defaultValues?.is_spoiler ?? false
  }));
  const [baseline] = useState(() => pinDraftBaseline(initialDraft, mode === "edit" ? defaultValues?.updated_at : ""));
  const seasonId = context.data?.seasonId ?? null;
  const pinId = mode === "edit" ? defaultValues?.id ?? null : null;
  const editIdentity = useMemo(() => ({ owner, pinId, contentId, episodeId }), [owner, pinId, contentId, episodeId]);
  const currentEditIdentity = useRef(editIdentity);
  currentEditIdentity.current = editIdentity;
  const editMounted = useRef(false);
  useEffect(() => {
    editMounted.current = true;
    return () => { editMounted.current = false; };
  }, []);
  const editSaveIsCurrent = () => {
    if (mode !== "edit") return true;
    const auth = useAuthStore.getState();
    return editMounted.current && navigation.isFocused() && currentEditIdentity.current === editIdentity &&
      Boolean(owner) && !auth.isLoading && auth.user?.id === owner && defaultValues?.id === pinId &&
      defaultValues.user_id === owner && defaultValues.content_id === contentId && defaultValues.episode_id === episodeId;
  };
  const scope = useMemo<PinDraftScope>(() => ({ owner, contentId, seasonId, episodeId, mode, pinId, baseline }),
    [owner, contentId, seasonId, episodeId, mode, pinId, baseline]);
  const dirty = initialized && isPinDraftDirty(draft, initialDraft, tagInput);
  const leave = (action: () => void) => { leaveAction.current = action; setLeaving(true); };

  useEffect(() => {
    setDraft(initialDraft);
    setInitialized(true);

    return () => setDraft(initialPinFormDraft);
  }, [initialDraft, setDraft]);

  const createMutation = useCreatePin();
  const updateMutation = useUpdatePin(defaultValues?.id);
  const deleteMutation = useDeletePin();
  const [checking, setChecking] = useState(false);
  const isSaving = checking || createMutation.isPending || updateMutation.isPending || deleteMutation.isPending;
  const currentBaseline = pinDraftBaseline({
    timestamp_seconds: defaultValues?.timestamp_seconds ?? null,
    timecodeDisplay: defaultValues?.timestamp_seconds == null ? "" : formatSecondsToTimecode(defaultValues.timestamp_seconds),
    memo: defaultValues?.memo ?? "", tags: defaultValues?.tags?.map(tag => tag.name) ?? [],
    emotion: defaultValues?.emotion ?? "none", is_spoiler: defaultValues?.is_spoiler ?? false
  }, mode === "edit" ? defaultValues?.updated_at : "");
  const recovery = usePinDraftRecovery({
    eligible: !context.isError && recoveryBaselineStatus !== "unavailable" && (!episodeId || !context.isSuccess || Boolean(context.data.seasonId)) && (mode === "create" || scope.baseline === currentBaseline),
    scope, draft, initial: initialDraft, tagInput, getNewRequestId: () => createIdentity.getId(),
    ready: recoveryBaselineStatus === "ready" && initialized && !authLoading && Boolean(owner) && context.isSuccess &&
      (mode === "create" || Boolean(defaultValues && defaultValues.user_id === owner && defaultValues.content_id === contentId && defaultValues.episode_id === episodeId)),
    apply: record => { setDraft(record.draft); setTagInput(record.tagInput); setTimeError(undefined); setTagError(null); setError(null); requestAnimationFrame(() => timeRef.current?.focus()); }
  });
  const formLocked = isSaving || recovery.locked;
  const discardAndLeave = (action: () => void) => { recovery.finish(); leave(action); };
  usePreventRemove(!leaving && (dirty || isSaving), ({ data }) => {
    if (saveLock.current || isSaving) return;
    confirmDiscard(() => discardAndLeave(() => navigation.dispatch(data.action)));
  });
  useEffect(() => { if (leaving) leaveAction.current?.(); }, [leaving]);
  const cancel = () => {
    if (isSaving || saveLock.current) return;
    if (dirty) confirmDiscard(() => discardAndLeave(onCancel));
    else leave(onCancel);
  };
  useEffect(() => {
    if (Platform.OS !== "web" || leaving || (!dirty && !isSaving)) return;
    const handler = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty, isSaving, leaving]);

  const tagObjects = useMemo(
    () => draft.tags.map((name) => ({ id: name, name, user_id: "", created_at: "" })),
    [draft.tags]
  );
  const suggestions = useMemo(
    () => tagsLoaded && !fetchingTags ? suggestPinTags(allTags, draft.tags, tagInput) : [],
    [allTags, draft.tags, fetchingTags, tagInput, tagsLoaded]
  );

  const changeTimestampSeconds = useCallback(
    (seconds: number | null) => {
      setDraft((current) =>
        current.timestamp_seconds === seconds ? current : { ...current, timestamp_seconds: seconds }
      );
    },
    [setDraft]
  );

  const changeTimecodeDisplay = useCallback(
    (timecodeDisplay: string) => {
      setTimeError(undefined);
      setError(null);
      setDraft((current) =>
        current.timecodeDisplay === timecodeDisplay ? current : { ...current, timecodeDisplay }
      );
    },
    [setDraft]
  );

  const addTag = (raw: string, remainingInput = "") => {
    if (formLocked) return;
    const { tags, error } = addTagsFromInput(draft.tags, raw);
    setTagError(error);
    if (error) return;
    setDraft((current) => ({ ...current, tags }));
    setTagInput(remainingInput);
  };

  const save = async () => {
    if (saveLock.current || formLocked || !editSaveIsCurrent()) return;
    if (isNetworkOffline(network)) {
      setError(ERROR_COPY.offlineSave);
      return;
    }
    let tagNames = draft.tags;
    if (tagInput.trim()) {
      const { tags, error } = addTagsFromInput(draft.tags, tagInput);
      if (error === PIN_TAG_COPY.tooLong || error === PIN_TAG_COPY.tooMany) {
        setTagError(error);
        tagRef.current?.focus();
        return;
      }
      if (!error) {
        tagNames = tags;
        setDraft((current) => ({ ...current, tags }));
      }
    }
    setTagInput("");
    setTagError(null);
    const timecode = resolveTimecodeInput(draft.timecodeDisplay, "save");
    if (timecode.kind === "invalid_nonempty") {
      setTimeError("시간은 MM:SS 또는 HH:MM:SS 형식으로 입력해 주세요");
      scrollRef.current?.scrollTo({ y: 0, animated: true }); timeRef.current?.focus();
      return;
    }
    const result = createPinSchema.safeParse({
      timestamp_seconds: timecode.seconds,
      memo: draft.memo.trim() ? draft.memo.trim() : null,
      tagNames,
      emotion: draft.emotion,
      is_spoiler: draft.is_spoiler,
      episodeDurationSeconds: null
    });

    if (!result.success) {
      const issue = result.error.issues[0];
      setError(issue?.message ?? "입력값을 확인해 주세요");
      if (issue?.path[0] === "timestamp_seconds") { setTimeError(issue.message); scrollRef.current?.scrollTo({ y: 0, animated: true }); timeRef.current?.focus(); }
      else memoRef.current?.focus();
      return;
    }

    setError(null);

    saveLock.current = true;
    setChecking(true);
    try {
      const latestContext = await runWithSaveDeadline((signal) => getPinContext(contentId, episodeId, signal));
      if (!editSaveIsCurrent()) return;
      const checked = createPinSchema.safeParse({ ...result.data, episodeDurationSeconds: latestContext.duration });
      if (!checked.success) { setTimeError(checked.error.issues[0]?.message); scrollRef.current?.scrollTo({ y: 0, animated: true }); timeRef.current?.focus(); return; }
      changeTimecodeDisplay(timecode.text);
      const payload = {
        timestamp_seconds: result.data.timestamp_seconds,
        memo: result.data.memo,
        emotion: result.data.emotion,
        is_spoiler: result.data.is_spoiler,
        tagNames: result.data.tagNames
      };

      const pin =
        mode === "create"
          ? await createMutation.mutateAsync({ ...payload, content_id: contentId, episode_id: episodeId, client_request_id: recovery.getRequestId() })
          : await updateMutation.mutateAsync(payload);

      if (!editSaveIsCurrent()) return;
      addToast("핀을 저장했어요.", "success");
      discardAndLeave(() => onSuccess(pin));
    } catch (caught) {
      if (editSaveIsCurrent()) setError(userFacingErrorMessage(caught, "핀을 저장하지 못했어요. 잠시 후 다시 시도해 주세요."));
    } finally {
      saveLock.current = false;
      if (mode !== "edit" || editMounted.current) setChecking(false);
    }
  };

  const remove = () => {
    if (!defaultValues?.id || formLocked || saveLock.current) return;
    const pinId = defaultValues.id;
    confirmDestructive({
      title: "핀 삭제",
      message: "이 핀을 삭제할까요? 삭제한 핀은 되돌릴 수 없어요.",
      confirmLabel: "삭제",
      onConfirm: () => {
        if (saveLock.current) return;
        saveLock.current = true;
        deleteMutation.mutate(pinId, {
          onSuccess: () => { addToast("핀을 삭제했어요.", "success"); discardAndLeave(onDeleted ?? onCancel); },
          onError: (caught) => setError(userFacingErrorMessage(caught, "핀을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.")),
          onSettled: () => { saveLock.current = false; }
        });
      }
    });
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={headerHeight}>
    <ScrollView showsVerticalScrollIndicator={false} ref={scrollRef} contentContainerStyle={[styles.container, { paddingLeft: Math.max(gutter, insets.left), paddingRight: Math.max(gutter, insets.right) }]} keyboardShouldPersistTaps="handled">
      <View style={styles.header}>
        <Text style={[styles.label, { flex: 1 }]}>{context.data ? `${context.data.title} · ${context.data.label}` : context.isError ? userFacingErrorMessage(context.error, "작품·회차 정보를 불러오지 못했어요. 다시 시도해 주세요.") : "작품·회차 확인 중"}</Text>
        <Pressable accessibilityRole="button" disabled={isSaving} onPress={cancel} style={{ minWidth: 48, minHeight: 48, justifyContent: "center", alignItems: "center" }}>
          <Text style={styles.cancel}>취소</Text>
        </Pressable>
      </View>

      {recovery.available ? (
        <View style={styles.recovery}>
          <Text accessibilityLiveRegion="polite" style={styles.label}>이전에 입력한 미저장 내용이 있어요.</Text>
          <Text style={styles.helper}>이 탭에서 작성한 내용입니다. 이어서 작성할지 선택해 주세요.</Text>
          {dirty ? <Text style={styles.helper}>이어서 작성하면 현재 입력 대신 이전 초안을 불러옵니다.</Text> : null}
          <View style={styles.recoveryActions}>
            <Pressable accessibilityRole="button" onPress={recovery.resume} style={styles.recoveryButton}><Text style={styles.cancel}>이어서 작성</Text></Pressable>
            <Pressable accessibilityRole="button" onPress={recovery.discardOffer} style={styles.recoveryButton}><Text style={styles.cancel}>초안 버리기</Text></Pressable>
          </View>
        </View>
      ) : null}

      {context.isError ? <Pressable accessibilityRole="button" style={{ minHeight: 48, justifyContent: "center" }} onPress={() => context.refetch()}><Text>다시 확인</Text></Pressable> : null}
      <View style={styles.field}>
        <Text style={styles.label}>시간</Text>
        <TimecodeInput
          editable={!formLocked}
          inputRef={timeRef}
          errorMessage={timeError}
          maxSeconds={episodeDurationSeconds ?? null}
          onChangeSeconds={changeTimestampSeconds}
          onChangeText={changeTimecodeDisplay}
          onSubmitEditing={() => { if (!formLocked) memoRef.current?.focus(); }}
          value={draft.timecodeDisplay}
        />
        <Text style={styles.helper}>
          {context.isPending ? "작품·회차를 확인하는 중입니다." : context.isError ? "정보 조회에 실패했습니다. 다시 확인 후 저장해 주세요." : episodeId && !episodeDurationSeconds ? "회차 길이 정보가 없습니다. 시간 형식을 확인해 주세요." : "시간 없이 메모만 저장할 수도 있어요."}
          {"\n1432 → 14:32, 90 → 01:30"}
        </Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>메모</Text>
        <TextInput
          editable={!formLocked}
          accessibilityLabel="메모"
          ref={memoRef}
          maxLength={500}
          multiline
          onChangeText={(memo) => setDraft((current) => ({ ...current, memo }))}
          placeholder="이 장면을 어떻게 기억하고 싶나요?"
          placeholderTextColor={colors.textSubtle}
          style={[styles.input, styles.memo]}
          value={draft.memo}
        />
        <Text style={styles.helper}>{draft.memo.length}/500자</Text>
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>태그 · 20자 / 최대 10개 ({draft.tags.length}/10)</Text>
        {tagError ? <Text accessibilityRole="alert" style={styles.error}>{tagError}</Text> : null}
        <View style={styles.tagInputRow}>
          <TextInput
            editable={!formLocked}
            accessibilityLabel="새 태그"
            ref={tagRef}
            returnKeyType="done"
            autoCapitalize="none"
            autoCorrect={false}
            submitBehavior="submit"
            blurOnSubmit={false}
            onChangeText={(text) => { setTagInput(text); setTagError(null); }}
            onSubmitEditing={() => addTag(tagInput)}
            placeholder={PIN_TAG_COPY.placeholder}
            placeholderTextColor={colors.textSubtle}
            style={[styles.input, styles.tagInput]}
            value={tagInput}
          />
          <Pressable accessibilityRole="button" aria-disabled={formLocked} disabled={formLocked} onPress={() => addTag(tagInput)} style={[styles.smallButton, formLocked && styles.disabled]}>
            <Text style={styles.smallButtonText}>추가</Text>
          </Pressable>
        </View>
        <View style={styles.tags}>
          {tagObjects.map((tag) => (
            <TagChip
              key={tag.name}
              disabled={formLocked}
              onRemove={() =>
                setDraft((current) => ({
                  ...current,
                  tags: current.tags.filter((name) => name !== tag.name)
                }))
              }
              tag={tag}
            />
          ))}
        </View>
        {suggestions.length > 0 && (
          <>
            <Text style={styles.suggestionsLabel}>{PIN_TAG_COPY.suggestionsLabel}</Text>
            <View role="group" accessibilityLabel="내 태그 후보" aria-disabled={formLocked} style={[styles.tags, formLocked && styles.disabled]}>
              {suggestions.map((name) => (
                <TagChip
                  key={name}
                  tag={{ id: name, name }}
                  disabled={formLocked}
                  onPress={() => addTag(name, removeLastTagFragment(tagInput))}
                />
              ))}
            </View>
          </>
        )}
      </View>

      <View style={styles.field}>
        <Text style={styles.label}>감정</Text>
        <View style={styles.emotions}>
          {EMOTION_OPTIONS.map((option) => {
            const selected = draft.emotion === option;
            return (
              <Pressable
                accessibilityRole="button"
                disabled={formLocked}
                {...selectionAriaProps("button", selected, Platform.OS)}
                aria-disabled={formLocked}
                key={option}
                onPress={() =>
                  setDraft((current) => ({ ...current, emotion: selected ? "none" : option }))
                }
                style={[styles.emotionButton, selected && styles.emotionSelected]}
              >
                <Text style={[styles.emotionText, selected && styles.emotionTextSelected]}>
                  {EMOTION_LABELS[option]}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      <SpoilerToggle
        isSpoiler={draft.is_spoiler}
        onToggle={(is_spoiler) => { if (!formLocked) setDraft((current) => ({ ...current, is_spoiler })); }}
      />

      {mode === "edit" ? (
        <Pressable accessibilityRole="button" disabled={formLocked} onPress={remove} style={styles.deleteButton}>
          <Text style={styles.deleteText}>삭제</Text>
        </Pressable>
      ) : null}
    </ScrollView>
    <View style={styles.footer}>
    <View style={[styles.footerContent, { paddingLeft: Math.max(gutter, insets.left), paddingRight: Math.max(gutter, insets.right), paddingBottom: spacing.xl + insets.bottom }]}>
      {error ? <Text accessibilityLiveRegion="polite" style={[styles.error, styles.footerError]}>{error}</Text> : null}
      <Pressable
        accessibilityRole="button"
        disabled={formLocked || context.isPending || context.isError}
        aria-disabled={formLocked || context.isPending || context.isError} aria-busy={isSaving}
        onPress={save}
        style={[styles.saveButton, formLocked && styles.disabled]}
      >
        <Text style={styles.saveText}>{isSaving ? "저장 중" : "저장"}</Text>
      </Pressable>

    </View>
    </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  recovery: { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, padding: spacing.md, gap: spacing.sm },
  recoveryActions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  recoveryButton: { minWidth: 44, minHeight: 48, justifyContent: "center", paddingHorizontal: spacing.md, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md },
  container: {
    alignSelf: "center",
    gap: spacing.lg,
    maxWidth: FORM_CONTENT_MAX_WIDTH,
    paddingVertical: spacing.lg,
    width: "100%"
  },
  footer: {
    backgroundColor: colors.surface
  },
  footerContent: {
    alignSelf: "center",
    maxWidth: FORM_CONTENT_MAX_WIDTH,
    paddingTop: spacing.md,
    width: "100%"
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  cancel: {
    ...typography.label,
    color: colors.textMuted
  },
  field: {
    gap: spacing.sm
  },
  label: {
    ...typography.headline,
    color: colors.text
  },
  helper: {
    ...typography.caption,
    color: colors.textMuted
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md
  },
  memo: {
    minHeight: 120,
    textAlignVertical: "top"
  },
  tagInputRow: {
    flexDirection: "row",
    gap: spacing.sm
  },
  tagInput: {
    flex: 1
  },
  smallButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    justifyContent: "center",
    paddingHorizontal: spacing.lg
  },
  smallButtonText: {
    ...typography.label,
    color: colors.surface
  },
  tags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.xs
  },
  suggestionsLabel: {
    ...typography.caption,
    color: colors.textMuted
  },
  emotions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  emotionButton: {
    minHeight: 44,
    minWidth: 44,
    justifyContent: "center",
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  emotionSelected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary
  },
  emotionText: {
    ...typography.label,
    color: colors.textMuted
  },
  emotionTextSelected: {
    color: colors.surface
  },
  error: {
    ...typography.caption,
    color: colors.danger
  },
  footerError: {
    marginBottom: spacing.sm
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.lg
  },
  disabled: {
    opacity: 0.6
  },
  saveText: {
    ...typography.headline,
    color: colors.surface
  },
  deleteButton: {
    alignItems: "center",
    borderColor: colors.danger,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    padding: spacing.lg
  },
  deleteText: {
    ...typography.label,
    color: colors.danger
  }
});
