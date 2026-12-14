import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, Modal, Platform, Pressable, StyleSheet, Text, View, type GestureResponderEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { AppImage } from "@/components/common/AppImage";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useModalFocus } from "@/hooks/useModalFocus";
import { preparePosterFile, type PreparedPosterFile } from "@/utils/posterFile";
import { posterFilePlan, type PosterSource } from "@/utils/posterSource";
import { moveFocusIfInside } from "@/utils/webFocus";

export type PosterViewerImage = PosterSource;

interface PosterViewerProps {
  poster: PosterViewerImage | null;
  onClose: () => void;
}

export function PosterViewer({ poster, onClose }: PosterViewerProps) {
  if (!poster) return null;
  return <OpenPosterViewer key={JSON.stringify([poster.uri, poster.fallbackUri, poster.title])} poster={poster} onClose={onClose} />;
}

function OpenPosterViewer({ poster, onClose }: { poster: PosterViewerImage; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const focus = useModalFocus(true);
  const [usingFallback, setUsingFallback] = useState(false);
  const switchToFallback = useCallback(() => setUsingFallback(true), []);
  const { uri, fallbackUri, title } = poster;
  const activeUri = usingFallback ? fallbackUri ?? uri : uri;

  return (
    <Modal
      visible accessibilityLabel="포스터 확대" animationType="none" presentationStyle="fullScreen" onRequestClose={onClose} onShow={focus.focusFirst}
      supportedOrientations={["portrait", "portrait-upside-down", "landscape-left", "landscape-right"]}
      statusBarTranslucent navigationBarTranslucent
    >
      <StatusBar style="light" />
      <View
        ref={focus.panelRef} accessibilityViewIsModal
        style={[styles.screen, {
          paddingTop: insets.top, paddingBottom: insets.bottom,
          paddingLeft: insets.left, paddingRight: insets.right
        }]}
      >
        <View style={styles.header}>
          <Text numberOfLines={2} style={styles.title}>{title}</Text>
          <Pressable ref={focus.firstRef} accessibilityRole="button" accessibilityLabel="닫기" onPress={onClose}
            style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
            <Ionicons name="close" size={24} color={colors.textOnDark} />
          </Pressable>
        </View>
        <PosterContent
          key={activeUri} uri={activeUri} title={title}
          onFallback={!usingFallback && fallbackUri && fallbackUri !== uri ? switchToFallback : null}
        />
      </View>
    </Modal>
  );
}

function PosterContent({ uri, title, onFallback }: { uri: string; title: string; onFallback: (() => void) | null }) {
  const plan = posterFilePlan(Platform.OS === "web" ? "web" : "native", uri);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [fileAttempt, setFileAttempt] = useState(0);
  const [imageState, setImageState] = useState<"loading" | "ready" | "error">("loading");
  const [fileState, setFileState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const fileRef = useRef<PreparedPosterFile | null>(null);
  const lifetime = useRef<AbortController | null>(null);
  const actionLock = useRef(false);
  const footerRef = useRef<View>(null);
  const retryButtonRef = useRef<View>(null);
  const fileActionRef = useRef<View>(null);

  useEffect(() => {
    const controller = new AbortController();
    lifetime.current = controller;
    return () => {
      controller.abort();
      fileRef.current?.dispose();
      fileRef.current = null;
      lifetime.current = null;
    };
  }, []);

  const prepare = useCallback(async (signal: AbortSignal) => {
    setFileState("loading");
    const file = await preparePosterFile(uri, title, signal);
    if (signal.aborted) {
      file.dispose();
      return null;
    }
    fileRef.current = file;
    setFileState("ready");
    return file;
  }, [title, uri]);

  useEffect(() => {
    if (plan !== "after-image" || imageState !== "ready" || fileRef.current) return;
    const controller = new AbortController();
    void prepare(controller.signal).catch(() => {
      if (!controller.signal.aborted) setFileState("error");
    });
    return () => controller.abort();
  }, [fileAttempt, imageState, plan, prepare]);

  const retry = (event: GestureResponderEvent) => {
    if (Platform.OS === "web") {
      moveFocusIfInside(event.currentTarget, footerRef.current, document.activeElement);
    }
    setNotice("");
    if (imageState === "error") {
      setImageState("loading");
      setImageAttempt(value => value + 1);
    } else {
      setFileAttempt(value => value + 1);
    }
  };

  async function runAction(action: "download" | "share") {
    const signal = lifetime.current?.signal;
    if (!signal || signal.aborted || disabled || actionLock.current) return;
    actionLock.current = true;
    setBusy(true);
    setNotice("");
    try {
      const file = fileRef.current ?? await prepare(signal);
      if (!file) return;
      const result = await (action === "download" ? file.download() : file.share());
      if (signal.aborted || result !== "downloaded") return;
      if (action === "share") setNotice("이 브라우저는 이미지 공유를 지원하지 않아 다운로드를 시작했어요.");
      else setNotice(Platform.OS === "web" ? "이미지 다운로드를 시작했어요." : "이미지를 저장했어요.");
    } catch (error) {
      if (!signal.aborted) {
        if (!fileRef.current) setFileState("idle");
        setNotice(error instanceof Error ? error.message : "이미지 작업을 마치지 못했어요. 다시 시도해 주세요.");
      }
    } finally {
      actionLock.current = false;
      if (!signal.aborted) setBusy(false);
    }
  }

  const originalOnly = plan === "open-original-only";
  const fileFailed = plan === "after-image" && fileState === "error";
  const failed = imageState === "error" || fileFailed;
  const disabled = imageState !== "ready" || busy || (plan === "after-image" && fileState !== "ready");
  useEffect(() => {
    if (Platform.OS !== "web" || (!failed && disabled)) return;
    // Only return focus if the user left it in the footer while the retry was pending.
    const footer = footerRef.current as unknown as HTMLElement | null;
    if (footer && document.activeElement === footer) {
      moveFocusIfInside(footer, failed ? retryButtonRef.current : fileActionRef.current, document.activeElement);
    }
  }, [disabled, failed]);
  const status = notice || (fileFailed ? "저장·공유할 이미지 파일을 불러오지 못했어요." :
    fileState === "loading" ? "이미지 파일을 준비하고 있어요." :
    originalOnly ? "이 포스터는 브라우저에서 바로 저장·공유할 수 없어요. 원본 이미지를 열어 저장해 주세요." : "");
  return (
    <>
      <View style={styles.stage} aria-busy={imageState === "loading"}>
        {imageState !== "error" ? (
          <AppImage key={imageAttempt} source={{ uri }} contentFit="contain" accessibilityLabel={title + " 포스터"}
            style={styles.image} onLoad={() => setImageState("ready")} onError={() => onFallback ? onFallback() : setImageState("error")} />
        ) : null}
        {imageState === "loading" ? <ActivityIndicator accessibilityLabel="포스터 불러오는 중" color={colors.textOnDark} /> : null}
        {imageState === "error" ? <Text accessibilityLiveRegion="polite" style={styles.status}>포스터를 불러오지 못했어요.</Text> : null}
      </View>
      <View ref={footerRef} {...(Platform.OS === "web" ? { tabIndex: -1 as const } : {})} style={styles.footer}>
        {status ? <Text accessibilityLiveRegion="polite" style={styles.status}>{status}</Text> : null}
        {failed || originalOnly ? (
          <View style={styles.actions}>
            {failed ? <Pressable ref={retryButtonRef} accessibilityRole="button" disabled={busy} aria-disabled={busy} onPress={retry}
              style={({ pressed }) => [styles.action, styles.secondary, busy && styles.disabled, pressed && styles.pressed]}>
              <Text style={styles.label}>다시 불러오기</Text>
            </Pressable> : null}
            {Platform.OS === "web" && /^https?:\/\//i.test(uri) ? (
              <Pressable ref={originalOnly ? fileActionRef : undefined} accessibilityRole="link" {...{ href: uri, hrefAttrs: { target: "_blank", rel: "noopener noreferrer" } }} style={({ pressed }) => [styles.action, styles.secondary, pressed && styles.pressed]}>
                <Text style={styles.label}>원본 이미지 열기</Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
        {!originalOnly && !fileFailed ? (
          <View style={styles.actions}>
            <Pressable ref={fileActionRef} accessibilityRole="button" accessibilityLabel="이미지 다운로드" aria-disabled={disabled}
              disabled={disabled} onPress={() => void runAction("download")}
              style={({ pressed }) => [styles.action, styles.secondary, disabled && styles.disabled, pressed && styles.pressed]}>
              <Ionicons name="download-outline" size={20} color={colors.textOnDark} />
              <Text style={styles.label}>다운로드</Text>
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="이미지만 공유" aria-disabled={disabled}
              disabled={disabled} onPress={() => void runAction("share")}
              style={({ pressed }) => [styles.action, styles.primary, disabled && styles.disabled, pressed && styles.pressed]}>
              <Ionicons name="share-outline" size={20} color={colors.textOnDark} />
              <Text style={styles.label}>이미지만 공유</Text>
            </Pressable>
          </View>
        ) : null}
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.surfaceDark },
  header: {
    flexDirection: "row", alignItems: "center", gap: spacing.md, minHeight: 52,
    paddingHorizontal: spacing.lg, paddingVertical: spacing.xs
  },
  title: { flex: 1, ...typography.headline, color: colors.textOnDark },
  close: {
    minWidth: 44, minHeight: 44, alignItems: "center", justifyContent: "center",
    borderRadius: radius.pill, backgroundColor: colors.surfaceDarkRaised
  },
  stage: { flex: 1, minHeight: 0, alignItems: "center", justifyContent: "center" },
  image: { position: "absolute", width: "100%", height: "100%" },
  footer: {
    width: "100%", maxWidth: 520, alignSelf: "center", gap: spacing.sm,
    paddingHorizontal: spacing.md, paddingVertical: spacing.sm
  },
  status: { ...typography.body, textAlign: "center", color: colors.textOnDarkMuted },
  actions: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: spacing.sm },
  action: {
    flexBasis: 124, flexGrow: 1, flexDirection: "row", justifyContent: "center", alignItems: "center",
    minHeight: 44, gap: spacing.sm, paddingHorizontal: spacing.md, paddingVertical: spacing.sm,
    borderRadius: radius.pill
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.surfaceDarkRaised, borderWidth: StyleSheet.hairlineWidth, borderColor: colors.borderDark },
  label: { ...typography.headline, flexShrink: 1, textAlign: "center", color: colors.textOnDark },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.55 }
});
