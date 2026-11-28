import { FlashList } from "@shopify/flash-list";
import { useHeaderHeight } from "@react-navigation/elements";
import { useNavigation, usePreventRemove, useRoute } from "@react-navigation/native";
import { usePathname, useRouter } from "expo-router";
import { memo, useCallback, useEffect, useId, useMemo, useRef, useState, type RefObject } from "react";
import { AccessibilityInfo, findNodeHandle, KeyboardAvoidingView, Platform, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { KeyboardScreen } from "@/components/common/KeyboardScreen";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { FORM_CONTENT_MAX_WIDTH } from "@/constants/layout";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useCreateManualContent, useDeleteManualContent, useManualContent, useManualContentList, useUpdateManualContent } from "@/hooks/useManualContents";
import { useManualListReturn } from "@/hooks/useManualListReturn";
import { useAppUIStore } from "@/stores/appUIStore";
import { useAuthStore } from "@/stores/authStore";
import { currentManualListEntry, getManualListDetailReturn } from "@/stores/manualListReturnStore";
import { confirmDestructive } from "@/utils/confirmDestructive";
import { confirmDiscard } from "@/utils/confirmDiscard";
import { getHomeLayout } from "@/utils/homeLayout";
import { createManualProgressSnapshot, getManualContentValidationIssue, MANUAL_CATEGORY_OPTIONS, MANUAL_STATUS_OPTIONS, parseManualEpisodeCount, rebaseManualProgressDraft, type ManualCategory, type ManualContent, type ManualContentDraft, type ManualContentValidationIssue, type ManualWatchStatus } from "@/utils/manualContent";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { guardReviewBrowserTraversal } from "@/utils/reviewBrowserTraversalGuard";
import { selectionAriaProps } from "@/utils/selectionAria";

interface InlineValidationError { id: string; message: string }

function Action({ label, onPress, disabled = false, selected, danger = false, loading, nativeID, focusRef, validationError }: {
  label: string; onPress: () => void; disabled?: boolean; selected?: boolean; danger?: boolean; loading?: boolean; nativeID?: string;
  focusRef?: RefObject<View | null> | undefined; validationError?: InlineValidationError | undefined;
}) {
  return <Pressable ref={focusRef} nativeID={nativeID} accessibilityRole="button" accessibilityLabel={label} disabled={disabled} aria-disabled={disabled} aria-busy={loading}
    aria-invalid={validationError ? true : undefined} aria-describedby={validationError?.id} accessibilityHint={validationError?.message}
    {...(selected === undefined ? {} : selectionAriaProps("button", selected, Platform.OS))}
    onPress={onPress} style={({ pressed }) => [styles.button, selected && styles.selected, danger && styles.dangerButton, validationError && styles.invalid, disabled && styles.disabled, pressed && styles.pressed]}>
    <Text style={[styles.buttonText, selected && styles.selectedText, danger && styles.dangerText]}>{label}</Text>
  </Pressable>;
}

type InputHandle = TextInput | null;
function Field({ label, value, onChange, inputRef, onSubmit, disabled = false, numeric = false, maxLength, next = false, validationError, required = false }: {
  label: string; value: string; onChange: (value: string) => void; inputRef?: RefObject<InputHandle>;
  onSubmit: () => void; disabled?: boolean; numeric?: boolean; maxLength?: number; next?: boolean;
  validationError?: InlineValidationError | undefined; required?: boolean;
}) {
  return <View style={styles.field}>
    <Text style={styles.label}>{label}</Text>
    <TextInput ref={inputRef} accessibilityLabel={label} value={value} editable={!disabled}
      aria-required={required || undefined} aria-invalid={validationError ? true : undefined} aria-describedby={validationError?.id} accessibilityHint={validationError?.message}
      onChangeText={onChange} autoCapitalize="none" autoCorrect={false} maxLength={maxLength}
      inputMode={numeric ? "numeric" : "text"} keyboardType={numeric ? "number-pad" : "default"}
      returnKeyType={next ? "next" : "done"} onSubmitEditing={onSubmit}
      placeholderTextColor={colors.textSubtle} style={[styles.input, numeric && styles.numbers, validationError && styles.invalid]} />
    {validationError ? <Text nativeID={validationError.id} accessibilityLiveRegion="polite" style={styles.error}>{validationError.message}</Text> : null}
    {value ? <Action label={`${label} 지우기`} disabled={disabled} onPress={() => { onChange(""); inputRef?.current?.focus(); }} /> : null}
  </View>;
}

// Each account owns a separately mounted screen. Ignore responses after that screen leaves.
function useAlive() {
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  return alive;
}

function useDraftGuard(owner: string, dirty: boolean, busy: boolean, lock: RefObject<boolean>) {
  const navigation = useNavigation();
  const pathname = usePathname();
  const [leaving, setLeaving] = useState(false);
  const leaveAction = useRef<(() => void) | null>(null);
  const leave = (action: () => void) => { leaveAction.current = action; setLeaving(true); };
  usePreventRemove(!leaving && (dirty || busy), ({ data }) => {
    if (useAuthStore.getState().user?.id !== owner) { navigation.dispatch(data.action); return; }
    if (lock.current) return;
    confirmDiscard(() => leave(() => navigation.dispatch(data.action)));
  });
  useEffect(() => {
    if (!leaving) return;
    const action = leaveAction.current;
    leaveAction.current = null;
    action?.();
  }, [leaving]);
  useEffect(() => {
    if (Platform.OS !== "web" || leaving || (!dirty && !busy)) return;
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (useAuthStore.getState().user?.id !== owner) return;
      event.preventDefault(); event.returnValue = "";
    };
    window.addEventListener("beforeunload", beforeUnload);
    const browser = window as Window & { navigation?: EventTarget };
    const cleanup = guardReviewBrowserTraversal(browser.navigation, {
      currentUrl: () => window.location.href,
      isFocused: () => useAuthStore.getState().user?.id === owner && navigation.isFocused() && window.location.pathname === pathname,
      confirmLeave: () => {
        if (lock.current) return false;
        let discarded = false;
        confirmDiscard(() => { discarded = true; });
        return discarded;
      }
    });
    return () => { window.removeEventListener("beforeunload", beforeUnload); cleanup(); };
  }, [owner, dirty, busy, leaving, navigation, pathname, lock]);
  return { leave, cancel: (action: () => void) => {
    if (lock.current) return;
    if (dirty) confirmDiscard(() => leave(action));
    else leave(action);
  } };
}

const ManualRow = memo(function ManualRow({ item, onOpen, nativeID }: { item: ManualContent; onOpen: (item: ManualContent) => void; nativeID: string }) {
  const category = MANUAL_CATEGORY_OPTIONS.find(option => option.value === item.category)?.label;
  const status = MANUAL_STATUS_OPTIONS.find(option => option.value === item.status)?.label;
  return <View style={styles.card}>
    <Text numberOfLines={2} style={styles.title}>{item.title}</Text>
    {item.edition ? <Text style={styles.body}>{item.edition}</Text> : null}
    <Text style={styles.note}>{category} · {status}</Text>
    <Text style={[styles.note, styles.numbers]}>{item.watched_episode_count === null ? "누적 시청 회차 수 미입력" : `누적 ${item.watched_episode_count.toLocaleString("ko-KR")}회차 시청`}</Text>
    <Action nativeID={nativeID} label={`${item.title}${item.edition ? ` (${item.edition})` : ""} 기록 열기`} onPress={() => onOpen(item)} />
  </View>;
});

export function ManualContentListScreen({ owner }: { owner: string }) {
  const router = useRouter();
  const list = useManualContentList(owner);
  const restoration = useManualListReturn({ owner, items: list.data ?? [], ready: list.data !== undefined && !list.isFetching });
  const { query, rows, captureOpen } = restoration;
  const open = useCallback((item: ManualContent) => { captureOpen(item); router.push(`/library/manual/${item.id}`); }, [captureOpen, router]);
  const input = useRef<TextInput>(null);
  const { width } = useWindowDimensions();
  const { gutter } = getHomeLayout(width);
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const hasCachedList = list.data !== undefined;
  return <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === "ios" ? "padding" : undefined} keyboardVerticalOffset={headerHeight}>
    <View style={[styles.listFrame, { paddingLeft: Math.max(gutter, insets.left), paddingRight: Math.max(gutter, insets.right) }]}>
      <FlashList ref={restoration.listRef} data={rows} keyExtractor={item => item.id} renderItem={({ item }) => <ManualRow item={item} onOpen={open} nativeID={restoration.itemNativeID(item.id)} />}
        onLoad={restoration.onLoad} onLayout={restoration.onLayout} onContentSizeChange={restoration.onContentSizeChange}
        onCommitLayoutEffect={restoration.onCommitLayoutEffect} onScroll={restoration.onScroll} onScrollBeginDrag={restoration.onScrollBeginDrag}
        keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: spacing.lg, paddingBottom: spacing.xl + (hasCachedList ? 0 : insets.bottom) }}
        ListHeaderComponent={<View style={styles.section}>
          <Text style={styles.note}>직접 등록한 작품은 이 계정에서만 볼 수 있어요. 기존 라이브러리 공유·통계에는 포함되지 않아요.</Text>
          <Action label="작품 직접 등록" onPress={() => router.push("/library/manual/new")} />
          <Field label="직접 등록 작품 검색" value={query} onChange={restoration.onQueryChange} inputRef={input} onSubmit={() => input.current?.blur()} />
        </View>}
        ListEmptyComponent={list.isLoading ? <LoadingSkeleton count={2} accessibilityLabel="직접 등록 작품을 불러오는 중이에요." />
          : list.isError && !list.data ? <ErrorState message="직접 등록 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => void list.refetch()} />
            : list.isRefetchError ? <EmptyState title={query.trim() ? "이전에 불러온 목록에서 검색 결과가 없어요" : "이전에 불러온 목록이 비어 있어요"} description="최신 목록 조회에 실패했어요. 아래에서 다시 불러올 수 있어요." />
              : <EmptyState title={query.trim() ? "검색 조건에 맞는 직접 등록 작품이 없어요" : "직접 등록한 작품이 없어요"} description="제공처에 없는 작품도 제목과 분류로 등록할 수 있어요." />} />
      {hasCachedList ? <View accessibilityLiveRegion="polite" aria-busy={list.isFetching}
        style={{ paddingTop: spacing.sm, paddingBottom: spacing.xl + insets.bottom }}>
        <Action label={list.isFetching ? "목록 불러오는 중" : list.isRefetchError ? "최신 목록 조회 실패 · 다시 시도" : "목록 다시 불러오기"}
          loading={list.isFetching} danger={list.isRefetchError}
          onPress={() => { restoration.interrupt(); if (!list.isFetching) void list.refetch({ cancelRefetch: false }); }} />
      </View> : null}
    </View>
  </KeyboardAvoidingView>;
}

export function ManualContentNewScreen({ owner }: { owner: string }) {
  const router = useRouter();
  const create = useCreateManualContent(owner);
  const alive = useAlive();
  const lock = useRef(false);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<ManualCategory | null>(null);
  const [edition, setEdition] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [validation, setValidation] = useState<ManualContentValidationIssue | null>(null);
  const [focusTarget, setFocusTarget] = useState<ManualContentValidationIssue["field"] | null>(null);
  const formId = useId();
  const titleInput = useRef<TextInput>(null);
  const editionInput = useRef<TextInput>(null);
  const categoryInput = useRef<View>(null);
  const dirty = Boolean(title || category || edition);
  const guard = useDraftGuard(owner, dirty, create.isPending, lock);
  const fieldError = (field: ManualContentValidationIssue["field"]): InlineValidationError | undefined => validation?.field === field
    ? { id: `manual-registration-${formId}-${field}-error`, message: validation.message } : undefined;
  const categoryError = fieldError("category");
  const revalidateEditedField = (field: ManualContentValidationIssue["field"], draft: ManualContentDraft) => {
    setValidation(previous => {
      if (previous?.field !== field) return previous;
      const next = getManualContentValidationIssue(draft);
      return next?.field === field ? next : null;
    });
  };
  useEffect(() => {
    if (!focusTarget) return;
    if (alive.current && useAuthStore.getState().user?.id === owner && validation?.field === focusTarget) {
      if (focusTarget === "title") titleInput.current?.focus();
      else if (focusTarget === "edition") editionInput.current?.focus();
      else if (Platform.OS === "web") (categoryInput.current as unknown as HTMLElement | null)?.focus();
      else {
        const handle = findNodeHandle(categoryInput.current);
        if (handle) AccessibilityInfo.setAccessibilityFocus(handle);
      }
    }
    setFocusTarget(null);
  }, [focusTarget, validation, owner, alive]);
  const submit = async () => {
    if (lock.current) return;
    const issue = getManualContentValidationIssue({ title, category, edition });
    setValidation(issue);
    if (issue) { setError(null); setFocusTarget(issue.field); return; }
    // The validator requires a real selection; never synthesize a category for the mutation.
    if (!category) return;
    const input = { title, category, edition };
    lock.current = true;
    setError(null);
    try {
      const id = await create.mutateAsync(input);
      if (alive.current && useAuthStore.getState().user?.id === owner) guard.leave(() => router.replace(`/library/manual/${id}`));
    } catch (failure) {
      if (alive.current && useAuthStore.getState().user?.id === owner) setError(userFacingErrorMessage(failure, "작품을 등록하지 못했어요. 입력은 유지했으니 잠시 후 다시 시도해 주세요."));
    } finally { lock.current = false; }
  };
  return <KeyboardScreen contentContainerStyle={styles.form}>
    <Text style={styles.body}>제공처나 작품 주소 없이 애니·드라마를 등록해요. 입력한 정보는 이 계정에서만 볼 수 있어요.</Text>
    <Field label="작품 제목" value={title} onChange={value => { setTitle(value); revalidateEditedField("title", { title: value, category, edition }); }}
      inputRef={titleInput} validationError={fieldError("title")} required maxLength={200} next onSubmit={() => editionInput.current?.focus()} disabled={create.isPending} />
    <Text style={styles.label}>분류</Text>
    <View role="group" accessibilityLabel="분류" aria-invalid={categoryError ? true : undefined} aria-describedby={categoryError?.id} accessibilityHint={categoryError?.message} style={styles.actions}>
      {MANUAL_CATEGORY_OPTIONS.map((option, index) => <Action key={option.value} label={option.label} selected={category === option.value}
        focusRef={index === 0 ? categoryInput : undefined} validationError={categoryError}
        onPress={() => { setCategory(option.value); revalidateEditedField("category", { title, category: option.value, edition }); }} disabled={create.isPending} />)}
    </View>
    {categoryError ? <Text nativeID={categoryError.id} accessibilityLiveRegion="polite" style={styles.error}>{categoryError.message}</Text> : null}
    <Field label="구분 정보 (선택)" value={edition} onChange={value => { setEdition(value); revalidateEditedField("edition", { title, category, edition: value }); }}
      inputRef={editionInput} validationError={fieldError("edition")} maxLength={80} onSubmit={() => void submit()} disabled={create.isPending} />
    <Text style={styles.note}>동명 신구작은 ‘1994년판’, ‘2026년판’처럼 구분해 주세요. 같은 제목·분류·구분 정보는 기존 기록을 열며 덮어쓰지 않아요.</Text>
    <Text style={styles.note}>제목을 잘못 입력했다면 작품을 삭제한 뒤 다시 등록할 수 있어요. 실제 시즌·회차 정보나 외부 작품 ID는 만들지 않아요.</Text>
    {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
    <View style={styles.actions} aria-busy={create.isPending}>
      <Action label={create.isPending ? "등록 중" : "등록"} onPress={() => void submit()} disabled={create.isPending} />
      <Action label="취소" onPress={() => guard.cancel(() => router.canGoBack() ? router.back() : router.replace("/library/manual"))} disabled={create.isPending} />
    </View>
  </KeyboardScreen>;
}

export function ManualContentDetailScreen({ owner, id }: { owner: string; id: string }) {
  const detail = useManualContent(owner, id);
  if (detail.isLoading) return <KeyboardScreen><LoadingSkeleton count={2} accessibilityLabel="직접 등록 작품을 불러오는 중이에요." /></KeyboardScreen>;
  if (detail.isError && !detail.data) return <KeyboardScreen><ErrorState message="작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요." onRetry={() => void detail.refetch()} /></KeyboardScreen>;
  if (!detail.data) return <KeyboardScreen><EmptyState title="작품을 찾을 수 없어요" description="삭제됐거나 이 계정에서 볼 수 없는 작품이에요." /></KeyboardScreen>;
  return <ManualContentEditor key={`${owner}:${id}`} owner={owner} item={detail.data}
    refreshFailed={detail.isRefetchError} refreshing={detail.isFetching}
    onRefresh={() => void detail.refetch({ cancelRefetch: false })} />;
}

function ManualContentEditor({ owner, item, refreshFailed, refreshing, onRefresh }: {
  owner: string; item: ManualContent; refreshFailed: boolean; refreshing: boolean; onRefresh: () => void;
}) {
  const router = useRouter();
  const route = useRoute();
  const update = useUpdateManualContent(owner);
  const remove = useDeleteManualContent(owner);
  const addToast = useAppUIStore(state => state.addToast);
  const alive = useAlive();
  const lock = useRef(false);
  const countInput = useRef<TextInput>(null);
  const sourceSnapshot = useMemo(() => createManualProgressSnapshot({
    status: item.status, watched_episode_count: item.watched_episode_count
  }), [item.status, item.watched_episode_count]);
  const [draft, setDraft] = useState(sourceSnapshot);
  const { status, count } = draft;
  const setStatus = (status: ManualWatchStatus) => setDraft(current => ({ ...current, status }));
  const setCount = (count: string) => setDraft(current => ({ ...current, count }));
  const [baseline, setBaseline] = useState(sourceSnapshot);
  const baselineRef = useRef(baseline);
  const sourceRef = useRef(sourceSnapshot);
  const [error, setError] = useState<string | null>(null);
  const busy = update.isPending || remove.isPending;
  useEffect(() => {
    if (busy || sourceRef.current === sourceSnapshot) return;
    const previousBaseline = baselineRef.current;
    const nextBaseline = rebaseManualProgressDraft(sourceSnapshot, sourceRef.current, previousBaseline);
    sourceRef.current = sourceSnapshot;
    baselineRef.current = nextBaseline;
    setDraft(current => rebaseManualProgressDraft(current, previousBaseline, nextBaseline));
    setBaseline(nextBaseline);
  }, [busy, sourceSnapshot]);
  const dirty = status !== baseline.status || count !== baseline.count;
  const guard = useDraftGuard(owner, dirty, busy, lock);
  const returnToList = () => {
    const departure = getManualListDetailReturn(owner, item.id, currentManualListEntry(route.key));
    if (departure && router.canGoBack()) router.back();
    else router.replace("/library/manual");
  };
  const save = async () => {
    if (lock.current) return;
    const parsed = parseManualEpisodeCount(count);
    if (parsed.error) { setError(parsed.error); return; }
    lock.current = true;
    setError(null);
    try {
      const saved = await update.mutateAsync({ id: item.id, status, watchedEpisodeCount: parsed.value });
      if (alive.current && useAuthStore.getState().user?.id === owner) {
        const savedSnapshot = createManualProgressSnapshot(saved);
        baselineRef.current = savedSnapshot;
        setDraft(savedSnapshot); setBaseline(savedSnapshot);
        addToast("시청 기록을 저장했어요.", "success");
      }
    } catch (failure) {
      if (alive.current && useAuthStore.getState().user?.id === owner) setError(userFacingErrorMessage(failure, "기록을 저장하지 못했어요. 입력은 유지했으니 잠시 후 다시 시도해 주세요."));
    } finally { lock.current = false; }
  };
  const deleteItem = async () => {
    if (lock.current) return;
    lock.current = true;
    setError(null);
    try {
      await remove.mutateAsync(item.id);
      if (alive.current && useAuthStore.getState().user?.id === owner) guard.leave(returnToList);
    } catch (failure) {
      if (alive.current && useAuthStore.getState().user?.id === owner) setError(userFacingErrorMessage(failure, "작품을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요."));
    } finally { lock.current = false; }
  };
  return <KeyboardScreen contentContainerStyle={styles.form}>
    <Text accessibilityRole="header" style={styles.title}>{item.title}</Text>
    {item.edition ? <Text style={styles.body}>{item.edition}</Text> : null}
    <Text style={styles.note}>{MANUAL_CATEGORY_OPTIONS.find(option => option.value === item.category)?.label} · 나만 보는 직접 등록 작품</Text>
    <View style={styles.section} aria-busy={refreshing}>
      {refreshFailed ? <Text accessibilityLiveRegion="polite" style={styles.error}>최신 기록을 불러오지 못했어요. 이전에 불러온 값과 작성 중인 입력을 유지하고 있어요.</Text> : null}
      <Action label={refreshing ? "최신 기록 불러오는 중" : "최신 기록 다시 불러오기"}
        loading={refreshing} disabled={busy} onPress={() => { if (!lock.current && !busy && !refreshing) onRefresh(); }} />
    </View>
    <Text style={styles.label}>시청 상태</Text>
    <View style={styles.actions}>{MANUAL_STATUS_OPTIONS.map(option => <Action key={option.value} label={option.label} selected={status === option.value} onPress={() => setStatus(option.value)} disabled={busy} />)}</View>
    <Field label="누적 시청 회차 수" value={count} onChange={setCount} inputRef={countInput} numeric onSubmit={() => void save()} disabled={busy} />
    <Text style={styles.note}>모르면 비워 두세요. 0은 아직 본 회차가 없다는 뜻이에요. 시즌별 마지막 회차나 전체 회차 수를 추정하지 않아요.</Text>
    {error ? <Text accessibilityLiveRegion="polite" style={styles.error}>{error}</Text> : null}
    <View style={styles.actions} aria-busy={busy}>
      <Action label={update.isPending ? "저장 중" : "기록 저장"} onPress={() => void save()} disabled={busy || !dirty} />
      <Action label="취소" onPress={() => guard.cancel(() => router.canGoBack() ? router.back() : router.replace("/library/manual"))} disabled={busy} />
      <Action label="직접 등록 작품 목록" onPress={() => guard.cancel(returnToList)} disabled={busy} />
    </View>
    <Text style={styles.note}>직접 등록 작품은 기존 공개 라이브러리 공유·통계에 포함되지 않아요. 제목·분류·구분 정보를 바꾸려면 삭제 후 다시 등록해 주세요.</Text>
    <Action label={remove.isPending ? "삭제 중" : "작품 삭제"} danger disabled={busy} onPress={() => confirmDestructive({ title: "작품을 삭제할까요?", message: "이 작품의 직접 입력한 시청 기록도 함께 삭제돼요.", confirmLabel: "삭제", onConfirm: () => void deleteItem() })} />
  </KeyboardScreen>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  listFrame: { flex: 1, width: "100%", maxWidth: FORM_CONTENT_MAX_WIDTH, alignSelf: "center" },
  form: { paddingTop: spacing.lg, gap: spacing.lg },
  section: { gap: spacing.md, paddingBottom: spacing.lg },
  card: { backgroundColor: colors.surface, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.sm, marginBottom: spacing.md },
  title: { ...typography.title, color: colors.text, minWidth: 0 },
  body: { ...typography.body, color: colors.text, minWidth: 0 },
  note: { ...typography.caption, color: colors.textMuted, minWidth: 0 },
  label: { ...typography.label, color: colors.text },
  field: { gap: spacing.sm },
  input: { ...typography.body, backgroundColor: colors.surface, color: colors.text, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, minHeight: 48, paddingHorizontal: spacing.md, paddingVertical: spacing.sm, minWidth: 0 },
  numbers: { fontVariant: ["tabular-nums"] },
  actions: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm },
  button: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "center", backgroundColor: colors.surface, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.pill, paddingVertical: spacing.sm, paddingHorizontal: spacing.lg, maxWidth: "100%" },
  buttonText: { ...typography.label, color: colors.text, flexShrink: 1, minWidth: 0, textAlign: "center" },
  selected: { backgroundColor: colors.primarySoft, borderColor: colors.primary },
  selectedText: { color: colors.primary },
  dangerButton: { borderColor: colors.danger, backgroundColor: colors.dangerSoft },
  dangerText: { color: colors.danger },
  error: { ...typography.caption, color: colors.danger },
  invalid: { borderColor: colors.danger },
  disabled: { opacity: 0.5 },
  pressed: { opacity: 0.72 }
});
