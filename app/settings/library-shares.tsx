import { needsReadRecovery } from "@/utils/readRetry";
import { useReadRecoveryVisibility } from "@/hooks/useReadRecoveryVisibility";
import { ReadRetryButton } from "@/components/common/ReadRetryButton";
import { useQueryClient } from "@tanstack/react-query";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useMemo, useRef } from "react";
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { LoadingSkeleton } from "@/components/common/LoadingSkeleton";
import { DashboardPanel } from "@/components/profile/DashboardPanel";
import { SHARE_FEATURES_ENABLED } from "@/constants/features";
import { FORM_CONTENT_MAX_WIDTH } from "@/constants/layout";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useDeleteLibraryShare, useMyLibraryShares } from "@/hooks/useLibraryShares";
import { queryKeys } from "@/lib/query";
import { buildLibraryShareUrl, LIBRARY_SHARE_LINKS_AVAILABLE, MY_LIBRARY_SHARE_LIMIT, shareLibraryUrl } from "@/services/libraryShare";
import { useAppUIStore } from "@/stores/appUIStore";
import { useAuthStore } from "@/stores/authStore";
import type { MyLibraryShare } from "@/types/libraryShare";
import { confirmDestructive } from "@/utils/confirmDestructive";
import { getHomeLayout } from "@/utils/homeLayout";
import {
  LIBRARY_SHARE_APP_ONLY_COPY,
  LIBRARY_SHARE_MANAGEMENT_COPY as copy,
  libraryShareRowMeta,
  libraryShareActionLabel,
  libraryShareStopConfirm
} from "@/utils/libraryShareManagement";

export default function LibraryShareSettingsScreen() {
  const router = useRouter();
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { gutter } = getHomeLayout(width);
  const narrow = Math.min(width, FORM_CONTENT_MAX_WIDTH) / Math.max(1, fontScale) < 600;
  const shares = useMyLibraryShares();
  const { mutateAsync: deleteShare, pendingIds } = useDeleteLibraryShare();
  const addToast = useAppUIStore(state => state.addToast);
  const userId = useAuthStore(state => state.user?.id);
  const shareRecovery = useReadRecoveryVisibility(needsReadRecovery(shares), userId ? `${userId}:공유 링크` : null);
  const client = useQueryClient();
  const cacheQuery = userId
    ? client.getQueryCache().find({ queryKey: queryKeys.libraryShares.mine(userId), exact: true })
    : undefined;
  const readScope = useMemo(() => ({ owner: userId ?? null, query: cacheQuery, active: true }), [userId, cacheQuery]);
  const currentReadScope = useRef(readScope);
  currentReadScope.current = readScope;
  const readPending = useRef<{ scope: typeof readScope } | null>(null);
  useEffect(() => {
    readScope.active = true;
    return () => { readScope.active = false; };
  }, [readScope]);

  const refreshShares = () => {
    const auth = useAuthStore.getState();
    if (!readScope.owner || !readScope.query || !readScope.active || currentReadScope.current !== readScope ||
        auth.isLoading || auth.user?.id !== readScope.owner || shares.isFetching ||
        readPending.current?.scope === readScope ||
        client.getQueryCache().find({ queryKey: queryKeys.libraryShares.mine(readScope.owner), exact: true }) !== readScope.query) return;
    const operation = { scope: readScope };
    readPending.current = operation;
    void shares.refetch({ cancelRefetch: false }).finally(() => {
      if (readPending.current === operation) readPending.current = null;
    });
  };

  if (!SHARE_FEATURES_ENABLED) return <Redirect href="/profile" />;

  const isCurrentUser = () => Boolean(userId) && useAuthStore.getState().user?.id === userId;

  const resend = async ({ id, title }: MyLibraryShare) => {
    if (!isCurrentUser()) return;
    try {
      const delivery = await shareLibraryUrl({ title, url: buildLibraryShareUrl(id) });
      if (delivery === "copied" && isCurrentUser()) addToast(copy.copied, "success");
    } catch {
      if (isCurrentUser()) addToast(copy.resendFailed, "error");
    }
  };

  const stop = ({ id, title, createdAt }: MyLibraryShare) => {
    confirmDestructive({
      ...libraryShareStopConfirm(title, createdAt),
      onConfirm: async () => {
        if (!isCurrentUser()) return;
        try {
          await deleteShare(id);
          if (isCurrentUser()) addToast(copy.stopped, "success");
        } catch {
          if (isCurrentUser()) addToast(copy.stopFailed, "error");
        }
      }
    });
  };

  const hasData = shares.data !== undefined;
  const links = shares.data ?? [];
  return (
    <ScrollView style={styles.screen} showsVerticalScrollIndicator={false}>
      <View style={[styles.container, {
        paddingLeft: Math.max(gutter, insets.left),
        paddingRight: Math.max(gutter, insets.right),
        paddingBottom: spacing.xl + insets.bottom
      }]}>
        <DashboardPanel title={copy.screenTitle}>
          <Text style={styles.description}>{copy.description}</Text>
          {!LIBRARY_SHARE_LINKS_AVAILABLE ? (
            <Text style={styles.meta}>{LIBRARY_SHARE_APP_ONLY_COPY.resendUnavailable}</Text>
          ) : null}
          {shareRecovery.visible ? <View style={styles.actions}>
            <ReadRetryButton subject="공유 링크" isFetching={shares.isFetching} onPress={() => { shareRecovery.keep(); void refreshShares(); }} />
          </View> : null}
          {hasData && shares.isError ? (
            <Text accessibilityLiveRegion="polite" style={styles.meta}>최신 공유 링크를 불러오지 못했어요. 이전에 불러온 목록을 표시해요.</Text>
          ) : null}
          {!hasData && shares.isPending ? (
            <LoadingSkeleton accessibilityLabel="공유 링크를 불러오는 중이에요." count={3} variant="episode-row" />
          ) : !hasData && shares.isError ? (
            <ErrorState message={copy.loadFailed} />
          ) : links.length === 0 && shares.isError ? (
            <Text style={styles.meta}>이전에 불러온 공유 링크가 없어요.</Text>
          ) : links.length === 0 ? (
            <EmptyState
              title={copy.emptyTitle}
              description={LIBRARY_SHARE_LINKS_AVAILABLE ? copy.emptyDescription : LIBRARY_SHARE_APP_ONLY_COPY.emptyDescription}
              {...(LIBRARY_SHARE_LINKS_AVAILABLE && {
                actionLabel: copy.emptyAction,
                onAction: () => router.replace("/library")
              })}
            />
          ) : (
            <View>
              {links.map(share => {
                const stopping = pendingIds.has(share.id);
                return (
                  <View key={share.id} style={[styles.row, narrow && styles.narrowRow]}>
                    <View style={styles.details}>
                      <Text numberOfLines={2} style={styles.title}>{share.title}</Text>
                      <Text style={styles.meta}>{libraryShareRowMeta(share)}</Text>
                    </View>
                    <View style={styles.actions}>
                      {LIBRARY_SHARE_LINKS_AVAILABLE ? (
                        <Pressable
                          accessibilityLabel={libraryShareActionLabel(copy.resend, share)}
                          accessibilityRole="button"
                          aria-disabled={stopping}
                          disabled={stopping}
                          onPress={() => void resend(share)}
                          style={({ pressed }) => [styles.button, pressed && styles.pressed, stopping && styles.disabled]}
                        >
                          <Text style={styles.buttonText}>{copy.resend}</Text>
                        </Pressable>
                      ) : null}
                      <Pressable
                        accessibilityLabel={libraryShareActionLabel(copy.stop, share)}
                        accessibilityRole="button"
                        aria-busy={stopping}
                        aria-disabled={stopping}
                        disabled={stopping}
                        onPress={() => stop(share)}
                        style={({ pressed }) => [styles.button, pressed && styles.pressed, stopping && styles.disabled]}
                      >
                        <Text style={[styles.buttonText, styles.danger]}>{stopping ? copy.stopping : copy.stop}</Text>
                      </Pressable>
                    </View>
                  </View>
                );
              })}
              {links.length === MY_LIBRARY_SHARE_LIMIT ? <Text style={styles.meta}>{copy.tooManyNote}</Text> : null}
            </View>
          )}
        </DashboardPanel>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  container: { alignSelf: "center", maxWidth: FORM_CONTENT_MAX_WIDTH, paddingTop: spacing.lg, width: "100%" },
  description: { ...typography.body, color: colors.textMuted },
  row: {
    alignItems: "center",
    borderColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.md,
    paddingVertical: spacing.md
  },
  narrowRow: { alignItems: "stretch", flexDirection: "column" },
  details: { flexGrow: 1, flexShrink: 1, gap: spacing.xs, minWidth: 0 },
  title: { ...typography.headline, color: colors.text },
  meta: { ...typography.caption, color: colors.textMuted },
  actions: { alignItems: "center", flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, maxWidth: "100%" },
  button: {
    alignItems: "center",
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  buttonText: { ...typography.label, color: colors.text },
  danger: { color: colors.danger },
  pressed: { backgroundColor: colors.surfaceMuted },
  disabled: { opacity: 0.5 }
});
