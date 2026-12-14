import { useCallback, useEffect, useRef, useState } from "react";
import { AccessibilityInfo, findNodeHandle, Platform, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { Stack, useFocusEffect, useLocalSearchParams, useNavigation, useRouter } from "expo-router";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { ScreenStateFrame } from "@/components/common/ScreenStateFrame";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { PinComposer } from "@/components/pins/PinComposer";
import { EMOTION_LABELS } from "@/constants/emotions";
import { FORM_CONTENT_MAX_WIDTH } from "@/constants/layout";
import { usePinContext } from "@/hooks/usePinContext";
import { formatSecondsToTimecode } from "@/utils/timecode";
import { TagChip } from "@/components/pins/TagChip";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { usePin } from "@/hooks/useTimelinePins";
import { useAuthStore } from "@/stores/authStore";
import { getHomeLayout } from "@/utils/homeLayout";
import { ERROR_COPY } from "@/utils/errorCopy";
import { userFacingErrorMessage } from "@/utils/profileDashboard";
import { READ_OFFLINE_MESSAGE } from "@/utils/readRetry";
import { pinForDetail } from "@/utils/pinDetailState";
import type { TimelinePin } from "@/types/pins";
import { acknowledgeSavedPinFocus, clearSavedPinReturn, savedPinAccountCurrent, useSavedPinReturnStore } from "@/stores/savedPinReturnStore";
import { currentSavedPin, savedPinForScope, savedPinMatchesDetail, savedPinScope } from "@/utils/savedPinReturn";

export default function PinDetailScreen() {
  const { id } = useLocalSearchParams<{
    id: string;
  }>();
  const userId = useAuthStore(state => state.user?.id);
  return <PinDetail key={userId} id={id} userId={userId} />;
}

function PinDetail({ id, userId }: { id: string; userId: string | undefined }) {
  const router = useRouter();
  const pin = usePin(userId, id);
  const context = usePinContext(pin.data?.content_id ?? "", pin.data?.episode_id ?? null);
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { gutter } = getHomeLayout(width);
  const [isSpoilerRevealed, setSpoilerRevealed] = useState(false);
  const [isEditing, setEditing] = useState(false);
  const lastLoaded = useRef<TimelinePin | null>(null);
  useEffect(() => {
    if (pin.data?.id === id) lastLoaded.current = pin.data;
  }, [id, pin.data]);
  useEffect(() => { setEditing(false); }, [id]);
  const currentPin = pinForDetail(pin.data, lastLoaded.current, id, isEditing);
  const authLoading = useAuthStore(state => state.isLoading);
  const savedSession = useSavedPinReturnStore();
  const savedReceipt = authLoading ? null : savedPinForScope(savedSession, savedPinScope(userId, currentPin?.content_id, currentPin?.episode_id));
  const savedDetail = Boolean(savedReceipt?.opened && savedPinMatchesDetail(savedReceipt, currentPin));
  const savedHeading = useRef<View>(null);
  const navigation = useNavigation();
  useFocusEffect(useCallback(() => {
    if (isEditing || !savedDetail || !savedReceipt?.focusPending || !pin.isSuccess || pin.isFetching) return;
    const frame = requestAnimationFrame(() => {
      if (!navigation.isFocused() || !savedPinAccountCurrent(savedReceipt, savedReceipt.epoch) || !currentSavedPin(useSavedPinReturnStore.getState(), savedReceipt)) return;
      if (Platform.OS === "web") {
        if (window.location.pathname !== `/pins/${savedReceipt.pinId}`) return;
        const element = savedHeading.current as unknown as HTMLElement | null;
        element?.focus({ preventScroll: true });
        if (document.activeElement !== element) return;
      } else {
        const handle = findNodeHandle(savedHeading.current);
        if (!handle) return;
        AccessibilityInfo.setAccessibilityFocus(handle);
      }
      acknowledgeSavedPinFocus(savedReceipt);
    });
    return () => cancelAnimationFrame(frame);
  }, [isEditing, savedDetail, savedReceipt, pin.isSuccess, pin.isFetching, navigation]));

  useFocusEffect(useCallback(() => { setSpoilerRevealed(false); return () => setSpoilerRevealed(false); }, []));

  if (pin.isPaused && !currentPin) return <ScreenStateFrame maxWidth={FORM_CONTENT_MAX_WIDTH}><ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => pin.refetch()} /></ScreenStateFrame>;
  if (id && (pin.isPending || pin.isFetching) && !currentPin) return <ScreenStateFrame maxWidth={FORM_CONTENT_MAX_WIDTH}><LoadingSkeleton variant="pin-item" accessibilityLabel="핀을 불러오는 중이에요" /></ScreenStateFrame>;
  if (pin.isError && !currentPin) return <ScreenStateFrame maxWidth={FORM_CONTENT_MAX_WIDTH}><ErrorState message={userFacingErrorMessage(pin.error, ERROR_COPY.pinLoad)} onRetry={() => pin.refetch()} /></ScreenStateFrame>;
  if (!currentPin) return <ScreenStateFrame maxWidth={FORM_CONTENT_MAX_WIDTH}><EmptyState title="핀을 찾을 수 없어요" actionLabel="핀 목록으로" onAction={() => router.replace("/pins")} /></ScreenStateFrame>;
  const contentTitle = context.data?.title ?? currentPin.content_title ?? "작품";

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ title: isEditing ? "핀 편집" : "핀 상세" }} />
      {isEditing ? (
        <PinComposer
          contentId={currentPin.content_id}
          defaultValues={currentPin}
          episodeId={currentPin.episode_id}
          mode="edit"
          recoveryBaselineStatus={pin.isFetching ? "checking" : pin.isError || pin.data?.id !== currentPin.id ? "unavailable" : "ready"}
          onCancel={() => setEditing(false)}
          onSuccess={() => setEditing(false)}
          onDeleted={() => {
            if (savedReceipt && savedPinMatchesDetail(savedReceipt, currentPin) && savedPinAccountCurrent(savedReceipt, savedReceipt.epoch) && currentSavedPin(useSavedPinReturnStore.getState(), savedReceipt)) clearSavedPinReturn();
            if (router.canGoBack()) router.back(); else router.replace("/pins");
          }}
        />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.detailBody, { paddingLeft: Math.max(gutter, insets.left), paddingRight: Math.max(gutter, insets.right), paddingBottom: insets.bottom + spacing.xl }]}>
          {savedDetail ? (
            <View
              ref={savedHeading}
              nativeID={`saved-pin-result-${currentPin.id}`}
              accessibilityRole="header"
              accessibilityLabel={`방금 저장한 핀 · ${contentTitle}`}
              {...(Platform.OS === "web" ? { tabIndex: -1 as const } : { accessible: true })}
              style={styles.savedHeading}
            >
              <Text style={styles.savedHeadingText}>방금 저장한 핀</Text>
            </View>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${contentTitle} 상세 보기`}
            onPress={() => router.push({ pathname: "/content/[id]", params: { id: currentPin.content_id } })}
            style={({ pressed }) => [styles.contentButton, pressed && styles.pressed]}
          >
            <Text style={styles.contentTitle}>{contentTitle}</Text>
            <Ionicons accessible={false} color={colors.primary} name="chevron-forward" size={20} />
          </Pressable>
          <Text style={styles.detailLabel}>{context.data?.label ?? (currentPin.episode_id ? `${currentPin.episode_number ?? ""}화` : "영화")} · {currentPin.timestamp_seconds === null ? "시간 없음" : formatSecondsToTimecode(currentPin.timestamp_seconds)}</Text>
          <Text style={styles.detailLabel}>메모</Text>
          {currentPin.is_spoiler && !isSpoilerRevealed ? (
            <Pressable accessibilityRole="button" onPress={() => setSpoilerRevealed(true)} style={styles.spoilerGate}>
              <Text style={styles.spoilerGateText}>스포일러 포함 · 보기</Text>
            </Pressable>
          ) : (
            <Text style={styles.memo}>{currentPin.memo?.trim() || "메모 없음"}</Text>
          )}
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>{currentPin.tags?.map(tag => <TagChip key={tag.id} tag={tag} />)}</View>
          {currentPin.emotion && currentPin.emotion !== "none" ? (
            <Text style={styles.detailLabel}>감정 · {EMOTION_LABELS[currentPin.emotion]}</Text>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => setEditing(true)} style={styles.editButton}>
            <Text style={styles.editButtonText}>핀 편집</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={() => router.canGoBack() ? router.back() : router.replace("/pins")} style={styles.backButton}>
            <Text style={styles.backButtonText}>목록으로</Text>
          </Pressable>
        </ScrollView>
      )}

    </View>
  );
}

const styles = StyleSheet.create({
  savedHeading: { padding: spacing.md, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.md, backgroundColor: colors.surfaceMuted },
  savedHeadingText: { ...typography.headline, color: colors.primary },
  container: {
    backgroundColor: colors.background,
    flex: 1
  },
  actionRow: {
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg
  },
  shareButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    flexDirection: "row",
    gap: spacing.sm,
    minHeight: 42,
    paddingHorizontal: spacing.lg
  },
  shareButtonText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "900"
  },
  captureLayer: {
    left: -1200,
    opacity: 0,
    position: "absolute",
    top: 0
  },
  detailBody: { alignSelf: "center", gap: spacing.md, maxWidth: FORM_CONTENT_MAX_WIDTH, paddingTop: spacing.lg, width: "100%" },
  contentButton: { alignItems: "center", flexDirection: "row", gap: spacing.sm, minHeight: 44 },
  contentTitle: { ...typography.title, color: colors.text, flexShrink: 1 },
  pressed: { opacity: 0.72 },
  detailLabel: { color: colors.textMuted, fontSize: 13, fontWeight: "800" },
  memo: { color: colors.text, fontSize: 16, lineHeight: 25 },
  spoilerGate: { alignItems: "center", borderColor: colors.border, borderRadius: radius.md, borderWidth: 1, justifyContent: "center", minHeight: 56 },
  spoilerGateText: { color: colors.primary, fontWeight: "800" },
  editButton: { alignItems: "center", backgroundColor: colors.primary, borderRadius: radius.md, justifyContent: "center", minHeight: 48 },
  editButtonText: { color: colors.surface, fontWeight: "900" },
  backButton: { alignItems: "center", justifyContent: "center", minHeight: 44 },
  backButtonText: { color: colors.textMuted, fontWeight: "800" }
});
