import { moveFocusIfInside } from "@/utils/webFocus";
import { KeyboardScreen } from "@/components/common/KeyboardScreen";
import { PasswordInput } from "@/components/common/PasswordInput";
import { useId, useRef, useState, type BaseSyntheticEvent } from "react";
import { Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useRouter, type Href } from "expo-router";
import { Controller, useForm, type UseFormHandleSubmit } from "react-hook-form";
import { z } from "zod";

import { colors, radius, spacing } from "@/constants/theme";
import { useAuth } from "@/hooks/useAuth";
import { useAuthFormSubmit } from "@/hooks/useAuthFormSubmit";
import { authSchema } from "@/utils/validation";

type AuthFormValues = z.infer<typeof authSchema>;
const forgotPasswordHref = "/forgot-password" as Href;

export default function SignInScreen() {
  const router = useRouter();
  const { signIn } = useAuth();
  const formId = useId();
  const emailErrorId = `${formId}-email-error`;
  const passwordErrorId = `${formId}-password-error`;
  const passwordInputRef = useRef<TextInput>(null);
  const revisionRef = useRef(0);
  const validSubmitRevision = useRef(0);
  const [revision, setRevision] = useState(0);
  const [failedRevision, setFailedRevision] = useState<number | null>(null);
  const markEdited = () => {
    revisionRef.current += 1;
    setRevision(revisionRef.current);
  };
  const { control, handleSubmit, formState, setFocus } = useForm<AuthFormValues>({
    resolver: zodResolver(authSchema),
    defaultValues: { email: "", password: "" }
  });

  const stampedHandleSubmit: UseFormHandleSubmit<AuthFormValues> = (onValid, onInvalid) => event => {
    // Capture the edit version before the resolver awaits, separately for each attempt.
    const attemptRevision = revisionRef.current;
    return handleSubmit((values, validEvent) => {
      validSubmitRevision.current = attemptRevision;
      return onValid(values, validEvent);
    }, onInvalid)(event);
  };
  const submitForm = useAuthFormSubmit(stampedHandleSubmit, (values, onSettled) => {
    const attemptRevision = validSubmitRevision.current;
    signIn.mutate(values, {
      onSettled,
      onError: () => setFailedRevision(attemptRevision),
      onSuccess: () => router.replace("/")
    });
  });
  const submit = (event?: BaseSyntheticEvent) => {
    if (Platform.OS === "web") {
      moveFocusIfInside(event?.currentTarget, passwordInputRef.current, document.activeElement);
    }
    return submitForm(event);
  };

  return (
    <KeyboardScreen contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>SceneNote</Text>
        <Text style={styles.subtitle}>내 장면 기록으로 바로 돌아가기</Text>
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
                {...(fieldState.error ? { "aria-describedby": emailErrorId } : {})}
                autoComplete="email"
                returnKeyType="next"
                onSubmitEditing={() => setFocus("password")}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                onBlur={field.onBlur}
                onChangeText={value => { markEdited(); field.onChange(value); }}
                placeholder="name@example.com"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                value={field.value}
              />
              {fieldState.error ? <Text nativeID={emailErrorId} accessibilityRole="alert" style={styles.error}>{fieldState.error.message}</Text> : null}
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
                inputRef={node => { field.ref(node); passwordInputRef.current = node; }}
                accessibilityLabel="비밀번호"
                aria-invalid={Boolean(fieldState.error)}
                {...(fieldState.error ? { "aria-describedby": passwordErrorId } : {})}
                autoComplete="current-password"
                returnKeyType="done"
                {...(Platform.OS === "web" ? { blurOnSubmit: false } : {})}
                onSubmitEditing={submit}
                onBlur={field.onBlur}
                onChangeText={value => { markEdited(); field.onChange(value); }}
                placeholder="비밀번호"
                placeholderTextColor={colors.textSubtle}
                style={styles.input}
                value={field.value}
              />
              {fieldState.error ? <Text nativeID={passwordErrorId} accessibilityRole="alert" style={styles.error}>{fieldState.error.message}</Text> : null}
            </View>
          )}
        />
        {signIn.error && failedRevision === revision ? <Text accessibilityRole="alert" style={styles.error}>{signIn.error.message}</Text> : null}
        <Pressable
          accessibilityRole="button"
          aria-disabled={formState.isSubmitting || signIn.isPending}
          aria-busy={formState.isSubmitting || signIn.isPending}
          disabled={formState.isSubmitting || signIn.isPending}
          onPress={submit}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.pressedButton,
            formState.isSubmitting || signIn.isPending ? styles.disabledButton : null
          ]}
        >
          <Text style={styles.primaryText}>{signIn.isPending ? "로그인 중" : "로그인"}</Text>
        </Pressable>
        <Link href="/sign-up" asChild><Pressable accessibilityRole="link" style={styles.link}><Text style={{ color: colors.primary, textAlign: "center" }}>계정 만들기</Text></Pressable></Link>
        <Link href={forgotPasswordHref} asChild><Pressable accessibilityRole="link" style={styles.passwordSetupLink}><Text style={{ color: colors.primary, textAlign: "center" }}>비밀번호 설정/재설정</Text></Pressable></Link>
        <Link href="/onboarding" asChild><Pressable accessibilityRole="link" style={styles.secondaryLink}><Text style={{ color: colors.primary, textAlign: "center" }}>처음 사용하는 분들을 위한 안내</Text></Pressable></Link>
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
  primaryText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: "800"
  },
  pressedButton: {
    opacity: 0.72
  },
  disabledButton: {
    opacity: 0.65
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
  secondaryLink: {
    minHeight: 48,
    minWidth: 44,
    paddingVertical: 14,
    color: colors.textMuted,
    fontSize: 13,
    fontWeight: "700",
    textAlign: "center"
  },
  passwordSetupLink: {
    minHeight: 48,
    minWidth: 44,
    paddingVertical: 14,
    color: colors.primary,
    fontSize: 14,
    fontWeight: "800",
    padding: spacing.sm,
    textAlign: "center"
  },
  error: {
    color: colors.danger,
    fontSize: 12
  }
});
