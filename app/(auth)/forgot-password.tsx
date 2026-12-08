import { KeyboardScreen } from "@/components/common/KeyboardScreen";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "expo-router";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { colors, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useAuthFormSubmit } from "@/hooks/useAuthFormSubmit";
import { passwordResetRequestSchema } from "@/utils/validation";

type PasswordResetRequestFormValues = z.infer<typeof passwordResetRequestSchema>;

export default function ForgotPasswordScreen() {
  const { requestPasswordReset } = useAuth();
  const { control, handleSubmit, formState } = useForm<PasswordResetRequestFormValues>({
    resolver: zodResolver(passwordResetRequestSchema),
    defaultValues: { email: "" }
  });

  const submit = useAuthFormSubmit(handleSubmit, (values, onSettled) => {
    requestPasswordReset.mutate(values, { onSettled });
  });

  return (
    <KeyboardScreen contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>SceneNote</Text>
        <Text style={styles.subtitle}>가입한 이메일로 비밀번호 설정 링크를 보내드려요</Text>
      </View>

      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <View style={styles.field}>
              <Text style={{ color: colors.text, fontWeight: "700" }}>이메일</Text>
              <TextInput
                ref={field.ref}
                accessibilityLabel="이메일"
                aria-invalid={Boolean(fieldState.error)}
                autoComplete="email"
                returnKeyType="done"
                onSubmitEditing={submit}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder="name@example.com"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                value={field.value}
              />
              {fieldState.error ? <Text accessibilityRole="alert" style={styles.error}>{fieldState.error.message}</Text> : null}
            </View>
          )}
        />
        {requestPasswordReset.error ? (
          <Text accessibilityRole="alert" style={styles.error}>{requestPasswordReset.error.message}</Text>
        ) : null}
        {requestPasswordReset.isSuccess ? (
          <Text style={styles.success}>
            메일을 보냈어요. 링크를 열어 새 비밀번호를 설정해 주세요.
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          aria-disabled={formState.isSubmitting || requestPasswordReset.isPending}
          aria-busy={formState.isSubmitting || requestPasswordReset.isPending}
          disabled={formState.isSubmitting || requestPasswordReset.isPending}
          onPress={submit}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressedButton,
            formState.isSubmitting || requestPasswordReset.isPending ? styles.disabledButton : null
          ]}
        >
          <Text style={styles.primaryText}>
            {requestPasswordReset.isPending ? "보내는 중" : "설정 링크 보내기"}
          </Text>
        </Pressable>
        <Link href="/sign-in" asChild><Pressable accessibilityRole="link" style={styles.link}><Text style={{ color: colors.primary, textAlign: "center" }}>로그인으로 돌아가기</Text></Pressable></Link>
      </View>
    </KeyboardScreen>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.xl
  },
  header: {
    gap: spacing.sm,
    marginBottom: spacing.xxl
  },
  logo: {
    color: colors.text,
    fontSize: 34,
    fontWeight: "900"
  },
  subtitle: {
    color: colors.textMuted,
    fontSize: 15
  },
  form: {
    gap: spacing.md
  },
  field: {
    gap: spacing.xs
  },
  input: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.md,
    borderWidth: StyleSheet.hairlineWidth,
    color: colors.text,
    fontSize: 16,
    padding: spacing.lg
  },
  primaryButton: {
    alignItems: "center",
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.lg
  },
  disabledButton: {
    opacity: 0.65
  },
  pressedButton: {
    opacity: 0.72
  },
  primaryText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "800"
  },
  link: {
    minHeight: 48,
    minWidth: 44,
    paddingVertical: 14,
    color: colors.primary,
    fontWeight: "700",
    padding: spacing.md,
    textAlign: "center"
  },
  error: {
    color: colors.danger,
    fontSize: 12
  },
  success: {
    color: colors.success,
    fontSize: 13,
    fontWeight: "700"
  }
});
