import { useEffect, useRef, type ReactNode } from "react";
import { Modal, Platform, Pressable, ScrollView, Text, View, useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useModalFocus } from "@/hooks/useModalFocus";
import { colors, sheetPanel, spacing, typography } from "@/constants/theme";

interface FilterSheetProps {
  visible: boolean;
  onClose: () => void;
  onApply: () => void;
  onReset: () => void;
  children: ReactNode;
  isApplying?: boolean;
  applyError?: string | null;
}

export function FilterSheet({
  visible,
  onClose,
  onApply,
  onReset,
  children,
  isApplying = false,
  applyError
}: FilterSheetProps) {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const focus = useModalFocus(visible);
  const applyRef = useRef<View>(null);
  useEffect(() => {
    if (Platform.OS === "web" && visible && applyError && !isApplying) applyRef.current?.focus();
  }, [visible, applyError, isApplying]);
  const close = () => {
    if (!isApplying) onClose();
  };
  return (
    <Modal
      transparent
      animationType="slide"
      visible={visible}
      onRequestClose={close}
      onShow={focus.focusFirst}
    >
      <View style={{ flex: 1, justifyContent: "flex-end", paddingHorizontal: spacing.lg, backgroundColor: colors.overlay }}>
        <Pressable
          accessible={false}
          disabled={isApplying}
          onPress={close}
          style={{ position: "absolute", inset: 0 }}
        />
        <View
          ref={focus.panelRef}
          role="dialog"
          aria-modal
          accessibilityViewIsModal
          accessibilityLabel="검색 필터"
          style={{
            ...sheetPanel,
            backgroundColor: colors.surface,
            borderTopLeftRadius: 22,
            borderTopRightRadius: 22,
            maxHeight: height * 0.85,
            paddingBottom: Math.max(insets.bottom, 12)
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              paddingHorizontal: 16
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "800" }}>검색 필터</Text>
            <Pressable
              ref={focus.firstRef}
              accessibilityRole="button"
              accessibilityLabel="필터 취소"
              aria-disabled={isApplying}
              disabled={isApplying}
              onPress={close}
              style={{
                minWidth: 48,
                minHeight: 48,
                justifyContent: "center",
                opacity: isApplying ? 0.5 : 1
              }}
            >
              <Text>취소</Text>
            </Pressable>
          </View>
          <ScrollView keyboardShouldPersistTaps="handled" style={{ flexShrink: 1, minHeight: 0 }}>
            {children}
          </ScrollView>
          {applyError ? (
            <Text
              accessibilityLiveRegion="assertive"
              style={{ ...typography.body, color: colors.danger, paddingHorizontal: spacing.md, paddingTop: spacing.sm }}
            >
              {applyError}
            </Text>
          ) : null}
          <View style={{ flexDirection: "row", gap: 12, padding: 12 }}>
            <Pressable
              accessibilityRole="button"
              aria-disabled={isApplying}
              disabled={isApplying}
              onPress={onReset}
              style={{
                minHeight: 48,
                justifyContent: "center",
                paddingHorizontal: 12,
                opacity: isApplying ? 0.5 : 1
              }}
            >
              <Text>선택 초기화</Text>
            </Pressable>
            <Pressable
              ref={applyRef}
              accessibilityRole="button"
              aria-busy={isApplying} aria-disabled={isApplying}
              disabled={isApplying}
              onPress={onApply}
              style={{
                flex: 1,
                minHeight: 48,
                justifyContent: "center",
                alignItems: "center",
                backgroundColor: colors.primary,
                borderRadius: 12,
                opacity: isApplying ? 0.6 : 1
              }}
            >
              <Text style={{ color: colors.surface }}>{isApplying ? "저장 중…" : applyError ? "다시 시도" : "적용"}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}
