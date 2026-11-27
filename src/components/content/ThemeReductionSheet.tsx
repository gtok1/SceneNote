import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useModalFocus } from "@/hooks/useModalFocus";
import { ActivityIndicator, Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { colors, radius, sheetPanel, spacing } from "@/constants/theme";
import type { ContentTheme } from "../../../supabase/functions/_shared/recommendationThemes";

export interface ThemeReductionSheetProps {
  themes: readonly ContentTheme[];
  visible: boolean;
  submittingThemeKey: string | null;
  onClose: () => void;
  onSelect: (theme: ContentTheme) => void;
}

export function ThemeReductionSheet({
  themes,
  visible,
  submittingThemeKey,
  onClose,
  onSelect
}: ThemeReductionSheetProps) {
  const insets = useSafeAreaInsets();
  const { panelRef, firstRef, focusFirst } = useModalFocus(visible);
  const isSubmitting = submittingThemeKey !== null;

  return (
    <Modal
      onShow={focusFirst}
      animationType="slide"
      onRequestClose={isSubmitting ? undefined : onClose}
      transparent
      visible={visible}
    >
      <View style={styles.backdrop}>
        <Pressable
          accessibilityLabel="테마 선택 닫기"
          accessibilityRole="button"
          disabled={isSubmitting}
          onPress={onClose}
          style={StyleSheet.absoluteFill}
        />
        <View
          accessibilityLabel="추천에서 줄일 테마 선택"
          accessibilityViewIsModal
          aria-modal
          role="dialog"
          ref={panelRef}
          style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, spacing.xl) }]}
        >
          <View style={styles.handle} />
          <View style={styles.header}>
            <Text style={styles.title}>이런 요소 줄이기</Text>
            <Pressable
              accessibilityLabel="테마 선택 닫기"
              disabled={isSubmitting}
              ref={firstRef}
              accessibilityRole="button"
              hitSlop={8}
              onPress={onClose}
              style={styles.closeButton}
            >
              <Ionicons color={colors.text} name="close" size={22} />
            </Pressable>
          </View>

          <ScrollView style={styles.scroll} contentContainerStyle={styles.options}>
            <Text style={styles.description}>추천에서 덜 보고 싶은 작품 요소를 선택하세요.</Text>
            {themes.map((theme) => {
              const themeKey = `${theme.family}:${theme.key}`;
              const isCurrentTheme = submittingThemeKey === themeKey;

              return (
                <Pressable
                  accessibilityHint="선택하면 이후 추천에서 이 요소의 비중을 줄입니다"
                  accessibilityLabel={`${theme.label} 요소 줄이기`}
                  accessibilityRole="button"
                  disabled={isSubmitting}
                  key={themeKey}
                  onPress={() => onSelect(theme)}
                  style={({ pressed }) => [
                    styles.option,
                    pressed && !isSubmitting ? styles.optionPressed : null,
                    isSubmitting && !isCurrentTheme ? styles.optionDisabled : null
                  ]}
                >
                  <Text style={styles.optionText}>{theme.label}</Text>
                  {isCurrentTheme ? (
                    <ActivityIndicator accessibilityLabel="피드백 저장 중" color={colors.primary} size="small" />
                  ) : (
                    <Ionicons color={colors.textMuted} name="chevron-forward" size={18} />
                  )}
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    backgroundColor: colors.overlay,
    flex: 1,
    justifyContent: "flex-end",
    paddingHorizontal: spacing.lg
  },
  sheet: {
    ...sheetPanel,
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    gap: spacing.lg,
    maxHeight: "85%",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm
  },
  handle: {
    alignSelf: "center",
    backgroundColor: colors.border,
    borderRadius: radius.md,
    height: 4,
    width: 40
  },
  header: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.md,
    justifyContent: "space-between"
  },
  title: {
    color: colors.text,
    flex: 1,
    fontSize: 18,
    fontWeight: "900"
  },
  description: {
    color: colors.textMuted,
    fontSize: 14,
    lineHeight: 20
  },
  closeButton: {
    alignItems: "center",
    height: 44,
    justifyContent: "center",
    width: 44
  },
  scroll: { flexShrink: 1, minHeight: 0 },
  options: {
    gap: spacing.sm
  },
  option: {
    alignItems: "center",
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    justifyContent: "space-between",
    minHeight: 52,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  optionPressed: {
    borderColor: colors.primary
  },
  optionDisabled: {
    opacity: 0.5
  },
  optionText: {
    color: colors.text,
    flex: 1,
    fontSize: 16,
    fontWeight: "700"
  }
});
