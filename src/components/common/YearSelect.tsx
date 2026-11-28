import { useEffect, useMemo, useState } from "react";
import { Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { colors, radius, spacing, typography } from "@/constants/theme";
import { useModalFocus } from "@/hooks/useModalFocus";
import { selectionAriaProps } from "@/utils/selectionAria";

interface YearSelectProps {
  value: string;
  onChange: (year: string) => void;
  label?: string;
  emptyLabel?: string;
  disabled?: boolean;
  startYear?: number;
  endYear?: number;
}

export function YearSelect({
  value,
  onChange,
  label,
  emptyLabel = "전체 연도",
  disabled = false,
  startYear = 1970,
  endYear = new Date().getFullYear() + 1
}: YearSelectProps) {
  const [open, setOpen] = useState(false);
  const focus = useModalFocus(open);
  const { isTopModal } = focus;
  useEffect(() => {
    if (!open || Platform.OS !== "web") return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !isTopModal()) return;
      // RN-web activates animated modals only after onShow. Own the Escape
      // before then, so it cannot dismiss an already-active parent instead.
      event.preventDefault();
      event.stopImmediatePropagation();
      setOpen(false);
    };
    document.addEventListener("keyup", closeOnEscape, true);
    return () => document.removeEventListener("keyup", closeOnEscape, true);
  }, [open, isTopModal]);
  const insets = useSafeAreaInsets();
  const years = useMemo(() => {
    const result: string[] = [];
    for (let year = endYear; year >= startYear; year -= 1) {
      result.push(String(year));
    }
    return result;
  }, [endYear, startYear]);
  const displayedValue = value ? `${value}년` : emptyLabel;
  const selectYear = (year: string) => {
    if (!disabled) onChange(year);
    setOpen(false);
  };

  return (
    <View style={styles.container}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label ? `${label}, ${displayedValue}` : displayedValue}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-disabled={disabled}
        disabled={disabled}
        onPress={() => setOpen(true)}
        style={({ pressed }) => [styles.trigger, pressed && styles.pressed, disabled && styles.disabled]}
      >
        <Text style={[styles.triggerText, !value && styles.placeholder]}>{displayedValue}</Text>
        <Text aria-hidden accessible={false} style={styles.chevron}>{open ? "▲" : "▼"}</Text>
      </Pressable>
      {open && (
        <Modal onShow={focus.focusFirst} animationType="fade" onRequestClose={() => setOpen(false)} transparent visible={open}>
          <View style={[styles.overlay, {
            paddingTop: Math.max(spacing.lg, insets.top),
            paddingBottom: Math.max(spacing.lg, insets.bottom),
            paddingLeft: Math.max(spacing.lg, insets.left),
            paddingRight: Math.max(spacing.lg, insets.right)
          }]}>
            <Pressable accessible={false} focusable={false} onPress={() => setOpen(false)} style={StyleSheet.absoluteFill} />
            <View ref={focus.panelRef} role="dialog" aria-modal accessibilityViewIsModal accessibilityLabel="연도 선택" style={styles.menu}>
              <View style={styles.header}>
                <Text accessibilityRole="header" style={styles.title}>연도 선택</Text>
                <Pressable accessibilityRole="button" onPress={() => setOpen(false)} style={({ pressed }) => [styles.option, pressed && styles.pressed]}>
                  <Text style={styles.optionText}>닫기</Text>
                </Pressable>
              </View>
              <ScrollView keyboardShouldPersistTaps="handled" style={styles.scroll}>
                <Pressable
                  ref={years.includes(value) ? undefined : focus.firstRef}
                  accessibilityRole="button"
                  {...selectionAriaProps("button", !value, Platform.OS)}
                  onPress={() => selectYear("")}
                  style={({ pressed }) => [styles.option, !value && styles.optionSelected, pressed && styles.pressed]}
                >
                  <Text style={[styles.optionText, !value && styles.optionTextSelected]}>{emptyLabel}</Text>
                </Pressable>
                <View style={styles.years}>
                  {years.map((year) => {
                    const selected = year === value;
                    return (
                      <Pressable
                        ref={selected ? focus.firstRef : undefined}
                        accessibilityRole="button"
                        {...selectionAriaProps("button", selected, Platform.OS)}
                        key={year}
                        onPress={() => selectYear(year)}
                        style={({ pressed }) => [styles.option, styles.year, selected && styles.optionSelected, pressed && styles.pressed]}
                      >
                        <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{year}년</Text>
                      </Pressable>
                    );
                  })}
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { minWidth: 140 },
  trigger: {
    minHeight: 44,
    minWidth: 44,
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.sm,
    justifyContent: "space-between",
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm
  },
  triggerText: { ...typography.label, color: colors.text },
  placeholder: { color: colors.textMuted },
  chevron: { ...typography.micro, color: colors.textMuted },
  disabled: { opacity: 0.55 },
  overlay: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.overlay },
  menu: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    maxHeight: "90%",
    maxWidth: 360,
    width: "100%",
    padding: spacing.lg
  },
  header: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.sm },
  title: { ...typography.headline, color: colors.text },
  scroll: { flexShrink: 1, maxHeight: 360 },
  years: { flexDirection: "row", flexWrap: "wrap", rowGap: spacing.xs, marginTop: spacing.xs },
  year: { width: "33.333%" },
  option: { minHeight: 44, minWidth: 44, justifyContent: "center", alignItems: "center", borderRadius: radius.sm },
  pressed: { backgroundColor: colors.surfaceMuted },
  optionSelected: { backgroundColor: colors.primarySoft },
  optionText: { ...typography.label, color: colors.text },
  optionTextSelected: { color: colors.primary }
});
