import { KeyboardScreen } from "@/components/common/KeyboardScreen";
import { PasswordInput } from "@/components/common/PasswordInput";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter } from "expo-router";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

import { colors, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useAuthFormSubmit } from "@/hooks/useAuthFormSubmit";
import { authSchema } from "@/utils/validation";

type AuthFormValues = z.infer<typeof authSchema>;

export default function SignUpScreen() {
  const router = useRouter();
  const { signUp } = useAuth();
  const [verificationEmailSent, setVerificationEmailSent] = useState(false);
  const { control, handleSubmit, formState, setFocus } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "" }
  });

  const submit = useAuthFormSubmit(handleSubmit, (values, onSettled) => {
    setVerificationEmailSent(false);
    signUp.mutate(values, {
      onSettled,
      onSuccess: (data) => {
        if (data.session) {
          router.replace("/");
          return;
        }

        setVerificationEmailSent(true);
      }
    });
  });

  return (
    <KeyboardScreen contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>SceneNote</Text>
        <Text style={styles.subtitle}>기억하고 싶은 장면을 쌓아보세요</Text>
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
                returnKeyType="next"
                onSubmitEditing={() => setFocus("password")}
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
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <View style={styles.field}>
              <Text style={{ color: colors.text, fontWeight: "700" }}>비밀번호</Text>
              <PasswordInput
                inputRef={field.ref}
                accessibilityLabel="비밀번호"
                aria-invalid={Boolean(fieldState.error)}
                autoComplete="new-password"
                returnKeyType="done"
                onSubmitEditing={submit}
                onBlur={field.onBlur}
                onChangeText={field.onChange}
                placeholder="8자 이상"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                value={field.value}
              />
              {fieldState.error ? (
                <Text accessibilityRole="alert" style={styles.error}>{fieldState.error.message}</Text>
              ) : (
                <Text style={styles.help}>8자 이상으로 입력해 주세요.</Text>
              )}
            </View>
          )}
        />
        {signUp.error ? <Text accessibilityRole="alert" style={styles.error}>{signUp.error.message}</Text> : null}
        {verificationEmailSent ? (
          <Text style={styles.success}>
            인증 메일을 보냈어요. 메일 확인 후 로그인해 주세요.
          </Text>
        ) : null}
        <Pressable
          accessibilityRole="button"
          aria-disabled={formState.isSubmitting || signUp.isPending}
          aria-busy={formState.isSubmitting || signUp.isPending}
          disabled={formState.isSubmitting || signUp.isPending}
          onPress={submit}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressedButton,
            formState.isSubmitting || signUp.isPending ? styles.disabledButton : null
          ]}
        >
          <Text style={styles.primaryText}>{signUp.isPending ? "가입 중" : "회원가입"}</Text>
        </Pressable>
        <Link href="/sign-in" asChild><Pressable accessibilityRole="link" style={styles.link}><Text style={{ color: colors.primary, textAlign: "center" }}>이미 계정이 있어요</Text></Pressable></Link>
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
  help: {
    color: colors.textMuted,
    fontSize: 12
  },
  success: {
    color: colors.success,
    fontSize: 13,
    fontWeight: "700"
  }
});
