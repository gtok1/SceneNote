import { useCallback, useRef, useState } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useNavigation, useRouter } from "expo-router";
import { useQueryClient } from "@tanstack/react-query";
import { queryKeys } from "@/lib/query";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useAppUIStore } from "@/stores/appUIStore";
import { openSavedPin } from "@/stores/savedPinReturnStore";
import { savedPinRouteAllowed, type SavedPinReceipt, type SavedPinScope } from "@/utils/savedPinReturn";

export function SavedPinNotice({ receipt, scope, onBeforeOpen }: { receipt: SavedPinReceipt | null; scope: SavedPinScope | null; onBeforeOpen?: (pinId: string) => void }) {
  const currentScope = useRef(scope);
  currentScope.current = scope;
  const router = useRouter();
  const navigation = useNavigation();
  const addToast = useAppUIStore(state => state.addToast);
  const queryClient = useQueryClient();
  const lock = useRef(false);
  const [opening, setOpening] = useState(false);
  useFocusEffect(useCallback(() => { lock.current = false; setOpening(false); }, []));
  if (!receipt) return null;
  const open = () => {
    if (lock.current || !navigation.isFocused()) return;
    if (Platform.OS === "web") {
      const url = new URL(window.location.href);
      if (url.pathname !== `/content/${receipt.contentId}/pins` || !savedPinRouteAllowed(receipt, url.pathname, url.searchParams.get("episodeId"))) return;
    }
    const pinId = openSavedPin(receipt, currentScope.current);
    if (!pinId) return;
    lock.current = true;
    setOpening(true);
    try {
      const key = queryKeys.pins.single(receipt.owner, pinId);
      const previous = queryClient.getQueryState(key);
      // A deliberate reopen retries an earlier absence/error, even within staleTime.
      if (previous?.data === null || previous?.status === "error") void queryClient.invalidateQueries({ queryKey: key, exact: true });
      onBeforeOpen?.(pinId);
      router.push({ pathname: "/pins/[id]", params: { id: pinId } });
    }
    catch {
      lock.current = false;
      setOpening(false);
      addToast("핀을 열지 못했어요. 다시 눌러 주세요.", "error");
    }
  };
  return (
    <View style={styles.notice}>
      <Text accessibilityLiveRegion="polite" aria-live="polite" style={styles.message}>저장한 핀을 바로 열 수 있어요.</Text>
      <Pressable accessibilityRole="button" disabled={opening} aria-disabled={opening} aria-busy={opening} onPress={open} style={[styles.action, opening && styles.disabled]}>
        <Text style={styles.actionText}>방금 저장한 핀 보기</Text>
      </Pressable>
    </View>
  );
}
const styles = StyleSheet.create({
  notice: { marginHorizontal: spacing.lg, marginBottom: spacing.md, padding: spacing.md, gap: spacing.sm, backgroundColor: colors.surfaceMuted, borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth, borderRadius: radius.lg },
  message: { ...typography.caption, color: colors.textMuted },
  action: { alignSelf: "flex-start", justifyContent: "center", minHeight: 48, minWidth: 44, paddingHorizontal: spacing.md, backgroundColor: colors.primary, borderRadius: radius.pill },
  actionText: { ...typography.label, color: colors.surface },
  disabled: { opacity: 0.6 }
});
