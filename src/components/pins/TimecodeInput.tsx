import { useCallback, useEffect, useRef, useState, type Ref } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { colors, radius, spacing, typography } from "@/constants/theme";
import {
  formatSecondsToTimecode,
  isTimeWithinEpisode,
  resolveTimecodeInput,
  parseTimecodeToSeconds
} from "@/utils/timecode";

interface TimecodeInputProps {
  inputRef?: Ref<TextInput>;
  editable?: boolean;
  value: string;
  onChangeText: (value: string) => void;
  onChangeSeconds: (seconds: number | null) => void;
  maxSeconds?: number | null;
  placeholder?: string;
  errorMessage?: string | undefined;
  onSubmitEditing?: () => void;
}

export function TimecodeInput({
  inputRef,
  editable = true,
  value,
  onChangeText,
  onChangeSeconds,
  maxSeconds,
  placeholder = "00:00",
  errorMessage,
  onSubmitEditing
}: TimecodeInputProps) {
  const [localError, setLocalError] = useState<string | null>(null);
  const fieldRef = useRef<TextInput>(null);
  const bindInputRef = useCallback((node: TextInput | null) => {
    fieldRef.current = node;
    if (typeof inputRef === "function") {
      const cleanup = inputRef(node);
      if (typeof cleanup === "function") return () => { fieldRef.current = null; cleanup(); };
    } else if (inputRef) {
      inputRef.current = node;
    }
  }, [inputRef]);

  useEffect(() => {
    const seconds = parseTimecodeToSeconds(value);
    onChangeSeconds(seconds);
  }, [onChangeSeconds, value]);

  const normalize = () => {
    const normalized = resolveTimecodeInput(value, "blur").text;
    if (normalized !== value) onChangeText(normalized);
    const seconds = parseTimecodeToSeconds(normalized);
    onChangeSeconds(seconds);

    if (!normalized) {
      setLocalError(null);
      return;
    }

    if (seconds === null) {
      setLocalError("MM:SS 또는 HH:MM:SS 형식으로 입력해 주세요");
      return;
    }

    if (!isTimeWithinEpisode(seconds, maxSeconds)) {
      setLocalError(
        `입력한 시간(${formatSecondsToTimecode(seconds)})이 에피소드 길이(${formatSecondsToTimecode(
          maxSeconds ?? 0
        )})를 초과했어요`
      );
      return;
    }

    setLocalError(null);
  };

  const clear = () => {
    if (!editable) return;
    setLocalError(null);
    onChangeText("");
    onChangeSeconds(null);
    fieldRef.current?.focus();
  };

  return (
    <View style={styles.container}>
      <View style={styles.inputRow}>
        <TextInput
          ref={bindInputRef}
          editable={editable}
          accessibilityLabel="시간"
          accessibilityHint="1432는 14분 32초, 90은 1분 30초로 입력돼요."
          aria-describedby={localError || errorMessage ? "pin-time-error" : undefined}
          aria-invalid={Boolean(localError || errorMessage)}
          inputMode="numeric"
          keyboardType="number-pad"
          returnKeyType={onSubmitEditing ? "next" : "done"}
          submitBehavior="submit"
          onSubmitEditing={onSubmitEditing}
          onBlur={normalize}
          onChangeText={(text) => { setLocalError(null); onChangeText(resolveTimecodeInput(text, "change").text); }}
          placeholder={placeholder}
          placeholderTextColor={colors.textSubtle}
          style={[styles.input, value.length > 0 && styles.inputWithClear, (localError || errorMessage) && styles.inputError]}
          value={value}
        />
        {value.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="시간 지우기"
            aria-disabled={!editable}
            disabled={!editable}
            onPress={clear}
            style={({ pressed }) => [styles.clearButton, pressed && styles.clearButtonPressed, !editable && styles.clearButtonDisabled]}
          >
            <Ionicons accessible={false} color={colors.textMuted} name="close-circle" size={20} />
          </Pressable>
        ) : null}
      </View>
      {localError || errorMessage ? <Text nativeID="pin-time-error" accessibilityRole="alert" style={styles.error}>{localError ?? errorMessage}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs
  },
  inputRow: {
    position: "relative"
  },
  input: {
    ...typography.title,
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontVariant: ["tabular-nums"],
    minHeight: 52,
    minWidth: 0,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    width: "100%"
  },
  inputWithClear: {
    paddingRight: spacing.xxl + spacing.xl
  },
  clearButton: {
    alignItems: "center",
    bottom: spacing.xs,
    justifyContent: "center",
    minHeight: 44,
    minWidth: 44,
    position: "absolute",
    right: spacing.xs,
    top: spacing.xs
  },
  clearButtonPressed: {
    opacity: 0.72
  },
  clearButtonDisabled: {
    opacity: 0.5
  },
  inputError: {
    borderColor: colors.danger
  },
  error: {
    ...typography.caption,
    color: colors.danger
  }
});
