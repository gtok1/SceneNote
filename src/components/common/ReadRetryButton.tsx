import { Pressable, StyleSheet, Text, type GestureResponderEvent, type StyleProp, type ViewStyle } from "react-native";

import { colors, radius, spacing, typography } from "@/constants/theme";
import { getReadRetryCopy } from "@/utils/readRetry";

type ReadRetryButtonProps = {
  subject: string;
  isFetching: boolean;
  onPress: (event: GestureResponderEvent) => void;
  isError?: boolean;
  compact?: boolean;
  hint?: string | undefined;
  disableWhileFetching?: boolean;
  announce?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function ReadRetryButton({
  subject, isFetching, onPress, isError, compact = false, hint, disableWhileFetching, announce, style
}: ReadRetryButtonProps) {
  const { accessibilityLabel, text } = getReadRetryCopy({ subject, isFetching, compact });
  const disabled = disableWhileFetching && isFetching;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={hint}
      aria-busy={isFetching}
      aria-disabled={disabled}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, style, pressed ? styles.pressed : null, isFetching ? styles.pending : null]}
    >
      <Text numberOfLines={1} accessibilityLiveRegion={announce ? "polite" : undefined}
        style={[styles.label, isError ? styles.warning : null]}>{text}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: 44,
    minWidth: 44,
    flexShrink: 1,
    justifyContent: "center",
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    backgroundColor: colors.surface
  },
  pressed: { backgroundColor: colors.surfaceMuted },
  pending: { opacity: 0.6 },
  label: { ...typography.label, color: colors.primary },
  warning: { color: colors.warning }
});
