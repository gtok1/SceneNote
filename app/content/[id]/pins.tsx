import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useContent } from "@/hooks/useLibrary";
import { useCallback, useRef } from "react";
import { Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { Stack, useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useSetAtom } from "jotai";

import { revealedSpoilerPinIdsAtom } from "@/atoms/spoilerAtom";
import { PinTimelineList } from "@/components/pins/PinTimelineList";
import { ErrorState } from "@/components/common/ErrorState";
import { SavedPinNotice } from "@/components/pins/SavedPinNotice";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { getHomeLayout, HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { usePinsByContent, usePinsByEpisode } from "@/hooks/useTimelinePins";
import { useAuthStore } from "@/stores/authStore";
import { useSavedPinReturnStore } from "@/stores/savedPinReturnStore";
import { savedPinForScope, savedPinScope } from "@/utils/savedPinReturn";
import { usePinListReturn } from "@/hooks/usePinListReturn";
import { shouldPreservePinListRetryFocus } from "@/utils/pinListReadState";
import { isUncachedReadPaused, READ_OFFLINE_MESSAGE } from "@/utils/readRetry";

export default function ContentPinsScreen() {
  const { id, episodeId, libraryItemId, season } = useLocalSearchParams<{ id: string; episodeId?: string; libraryItemId?: string; season?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const { gutter } = getHomeLayout(width);
  const owner = useAuthStore(state => state.user?.id);
  const authLoading = useAuthStore(state => state.isLoading);
  const savedSession = useSavedPinReturnStore();
  const scope = savedPinScope(owner, id, episodeId);
  const savedPin = authLoading ? null : savedPinForScope(savedSession, scope);
  const content = useContent(id);
  const setRevealedIds = useSetAtom(revealedSpoilerPinIdsAtom);
  const contentPins = usePinsByContent(episodeId ? undefined : id);
  const episodePins = usePinsByEpisode(id, episodeId);
  const active = episodeId ? episodePins : contentPins;
  const titleRef = useRef<Text>(null);
  const initialReadPaused = isUncachedReadPaused(active);
  const pinReturn = usePinListReturn({ scope, pins: active.data ?? [], ready: !active.isLoading && !active.isFetching && !initialReadPaused });
  const retryPins = () => {
    if (Platform.OS === "web" && shouldPreservePinListRetryFocus(active)) {
      const focused = document.activeElement;
      const title = titleRef.current as unknown as HTMLElement | null;
      if (focused?.getAttribute("role") === "button" && focused.textContent?.trim() === "다시 시도") {
        title?.focus({ preventScroll: true });
      }
    }
    void active.refetch();
  };

  useFocusEffect(useCallback(() => () => setRevealedIds(new Set()), [setRevealedIds]));

  return (
    <View style={[styles.container, { paddingBottom: spacing.xl + insets.bottom, paddingLeft: Math.max(gutter, insets.left) - spacing.lg, paddingRight: Math.max(gutter, insets.right) - spacing.lg }]}>
      <Stack.Screen options={{ title: episodeId ? "에피소드 핀" : "작품 핀" }} />
      <View style={styles.header}>
        <Text ref={titleRef} {...(Platform.OS === "web" ? { tabIndex: -1 as const, accessibilityRole: "header" as const } : {})} numberOfLines={2} style={styles.title}>{content.data?.title_primary ?? "작품 정보 확인 중"}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (!episodeId && content.data?.content_type !== "movie") {
              router.push({ pathname: "/content/[id]/episodes", params: { id, ...(libraryItemId ? { libraryItemId } : {}), ...(season ? { season } : {}) } });
              return;
            }
            pinReturn.captureCreate();
            router.push({
              pathname: "/pins/new",
              params: { contentId: id, episodeId: episodeId ?? "" }
            });
          }}
          style={styles.addButton}
        >
          <Text style={styles.addText}>핀 추가</Text>
        </Pressable>
      </View>
      <SavedPinNotice receipt={savedPin} scope={scope} onBeforeOpen={pinReturn.captureSavedPin} />
      {initialReadPaused ? (
        <View accessibilityLiveRegion="polite" aria-live="polite">
          <ErrorState message={READ_OFFLINE_MESSAGE} onRetry={() => { void active.refetch(); }} />
        </View>
      ) : (
        <PinTimelineList
        {...(savedPin ? {
          emptyTitle: "목록에서 저장한 핀을 아직 불러오지 못했어요",
          emptyDescription: "위의 ‘방금 저장한 핀 보기’로 저장한 기록을 확인할 수 있어요."
        } : {})}
        hasError={active.isError}
        isLoading={active.isLoading}
        onRetry={retryPins}
        onPinPress={(pin) => {
          if (!scope || pin.user_id !== scope.owner || pin.content_id !== scope.contentId || (scope.episodeId && pin.episode_id !== scope.episodeId)) return;
          pinReturn.capturePin(pin);
          router.push({ pathname: "/pins/[id]", params: { id: pin.id } });
        }}
        position={pinReturn.position}
        pins={active.data ?? []}
        />
      )}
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
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between",
    padding: spacing.lg
  },
  title: {
    ...typography.title,
    color: colors.text,
    flex: 1,
  },
  addButton: {
    minHeight: 48,
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  addText: {
    ...typography.label,
    color: colors.surface,
  }
});
