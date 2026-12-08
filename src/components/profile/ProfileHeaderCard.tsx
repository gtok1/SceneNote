import { useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { useIsFocused } from "@react-navigation/native";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { Ionicons } from "@expo/vector-icons";

import { PersonAvatar } from "@/components/people/PersonAvatar";
import { colors, elevation, radius, spacing, typography } from "@/constants/theme";

const avatarSize = 56;

interface ProfileHeaderCardProps {
  displayName: string | null;
  email: string | null;
  isEditing: boolean;
  draft: string;
  saving: boolean;
  onChangeDraft: (value: string) => void;
  onStartEdit: () => void;
  onSave: () => void;
  onCancel: () => void;
  accessory?: ReactNode;
}

export function ProfileHeaderCard({
  displayName,
  email,
  isEditing,
  draft,
  saving,
  onChangeDraft,
  onStartEdit,
  onSave,
  onCancel,
  accessory
}: ProfileHeaderCardProps) {
  const active = useIsFocused(), id = useId();
  const inputId = `profile-name-${id}-input`, editorId = `profile-name-${id}-editor`, editId = `profile-name-${id}-edit`;
  const input = useRef<TextInput>(null), ownedFocus = useRef(false), previousEditing = useRef(isEditing);
  const focusInput = useCallback(() => {
    if (Platform.OS === "web") document.getElementById(inputId)?.focus({ preventScroll: true });
    else input.current?.focus();
    ownedFocus.current = true;
  }, [inputId]);
  useEffect(() => {
    if (Platform.OS !== "web") return;
    const trackFocus = (event: FocusEvent) => {
      if (event.target === document.body || event.target === document.documentElement) return;
      ownedFocus.current = event.target instanceof Node && Boolean(document.getElementById(editorId)?.contains(event.target));
    };
    document.addEventListener("focusin", trackFocus);
    return () => document.removeEventListener("focusin", trackFocus);
  }, [editorId]);
  useEffect(() => {
    const wasEditing = previousEditing.current;
    previousEditing.current = isEditing;
    if (!active) return;
    if (isEditing && !wasEditing) focusInput();
    else if (!isEditing && wasEditing && ownedFocus.current && Platform.OS === "web") {
      document.getElementById(editId)?.focus({ preventScroll: true });
    }
  }, [active, isEditing, focusInput, editId]);
  const submit = () => {
    if (!active || saving) return;
    // Keep focus on an editable control before the Save button becomes disabled.
    focusInput();
    onSave();
  };

  return (
    <View style={styles.card}>
      <View style={styles.row}>
        {displayName === null ? (
          <View style={styles.avatarPlaceholder} />
        ) : (
          <PersonAvatar name={displayName} profileUrl={null} size={avatarSize} />
        )}
        <View style={styles.copy}>
          {displayName === null ? (
            <View accessible accessibilityLabel="닉네임을 불러오는 중이에요" aria-busy>
              <View style={styles.namePlaceholder} />
            </View>
          ) : (
            <Text numberOfLines={1} style={styles.name}>
              {displayName}
            </Text>
          )}
          <Text numberOfLines={1} style={styles.email}>
            {email ?? "개인 감상 기록"}
          </Text>
        </View>
        {isEditing || displayName === null ? null : (
          <Pressable nativeID={editId} accessibilityRole="button" onPress={onStartEdit} style={styles.editButton}>
            <Ionicons color={colors.primary} name="create-outline" size={16} />
            <Text style={styles.editText}>닉네임 변경</Text>
          </Pressable>
        )}
        {accessory}
      </View>
      {isEditing ? (
        <View nativeID={editorId} style={styles.editor}>
          <TextInput
            ref={input}
            nativeID={inputId}
            accessibilityLabel="닉네임"
            autoCapitalize="none"
            maxLength={24}
            onChangeText={onChangeDraft}
            onSubmitEditing={submit}
            blurOnSubmit={false}
            placeholder="닉네임"
            placeholderTextColor={colors.textSubtle}
            returnKeyType="done"
            style={styles.input}
            value={draft}
          />
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={submit}
            style={[styles.saveButton, saving ? styles.disabled : null]}
          >
            <Text style={styles.saveText}>{saving ? "저장 중" : "저장"}</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={saving}
            onPress={onCancel}
            style={[styles.cancelButton, saving ? styles.disabled : null]}
          >
            <Text style={styles.cancelText}>취소</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.lg,
    borderWidth: StyleSheet.hairlineWidth,
    gap: spacing.md,
    padding: spacing.lg,
    ...elevation.card
  },
  row: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md
  },
  copy: {
    flex: 1,
    gap: 2,
    minWidth: 120
  },
  name: {
    ...typography.title,
    color: colors.text
  },
  avatarPlaceholder: {
    height: avatarSize,
    width: avatarSize,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceMuted
  },
  namePlaceholder: {
    width: 120,
    height: typography.title.lineHeight,
    borderRadius: radius.sm,
    backgroundColor: colors.surfaceMuted
  },
  email: {
    ...typography.caption,
    color: colors.textMuted
  },
  editButton: {
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.pill,
    flexDirection: "row",
    gap: spacing.xs,
    minHeight: 44,
    paddingHorizontal: spacing.md
  },
  editText: {
    ...typography.label,
    color: colors.primary
  },
  editor: {
    alignItems: "center",
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm
  },
  input: {
    ...typography.body,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.md,
    color: colors.text,
    flexGrow: 1,
    height: 44,
    minWidth: 180,
    outlineStyle: "none" as never,
    paddingHorizontal: spacing.md
  },
  saveButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg
  },
  saveText: {
    ...typography.label,
    color: colors.surface
  },
  cancelButton: {
    alignItems: "center",
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    height: 44,
    justifyContent: "center",
    paddingHorizontal: spacing.lg
  },
  cancelText: {
    ...typography.label,
    color: colors.text
  },
  disabled: {
    opacity: 0.5
  }
});
