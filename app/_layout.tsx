import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Platform, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";

import { Stack, useGlobalSearchParams, usePathname, useRootNavigationState, useRouter, useSegments } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useFonts } from "expo-font";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/common/ScreenHeader";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";

import { ToastViewport } from "@/components/common/ToastViewport";
import {
  ArchiveBoxIcon,
  CompassIcon,
  HomeTheaterIcon,
  PersonChatIcon,
  PinQuoteIcon,
  UserSettingsIcon
} from "@/components/icons/FooterIcons";
import { colors, elevation, radius, typography } from "@/constants/theme";
import { FORM_CONTENT_MAX_WIDTH } from "@/constants/layout";
import { HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import { PEOPLE_FEATURES_ENABLED } from "@/constants/features";
import { supabase } from "@/lib/supabase";
import { AppProviders } from "@/providers/AppProviders";
import { clearLibraryNavigation, setLibraryReturnAccount } from "@/stores/librarySearchReturnStore";
import { setPinDraftAccount } from "@/stores/pinDraftRecoveryStore";
import { useAuthStore } from "@/stores/authStore";
import { retainSavedPinForRoute } from "@/stores/savedPinReturnStore";
import { currentPinListEntry, observePinListRoute } from "@/stores/pinListReturnStore";
import { currentManualListEntry, observeManualListRoute } from "@/stores/manualListReturnStore";
import { pinListLeafKey } from "@/utils/pinListReturn";
import { getAuthLinkSession } from "@/utils/authLinks";
import { getBottomNavMetrics, getNavItemVisual } from "@/utils/bottomNavLayout";
import { useInputModality } from "@/hooks/useInputModality";
import { selectionAriaProps } from "@/utils/selectionAria";

export default function RootLayout() {
  // Include the same icon glyphs in the static web page and the first browser render.
  useFonts(Ionicons.font);
  return (
    <GestureHandlerRootView style={styles.root}>
      <AppProviders>
        <StatusBar style="dark" />
        <Stack screenOptions={{
          headerShown: true,
          header: ({ options, route }) => (
            <ScreenHeader
              title={options.title ?? "SceneNote"}
              contentReturn={route.name === "content/[id]" ? {
                contentId: (route.params as Record<string, unknown> | undefined)?.id,
                token: (route.params as Record<string, unknown> | undefined)?.libraryReturn
              } : undefined}
              maxWidth={route.name.startsWith("pins/") || route.name === "settings/library-shares" ? FORM_CONTENT_MAX_WIDTH : HOME_CONTENT_MAX_WIDTH}
            />
          ),
          contentStyle: { backgroundColor: colors.background }
        }}>
          <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen name="content/[id]" options={{ title: "작품 상세" }} />
          <Stack.Screen name="content/[id]/episodes" options={{ title: "에피소드" }} />
          <Stack.Screen name="content/[id]/pins" options={{ title: "작품 핀" }} />
          <Stack.Screen name="pins/new" options={{ title: "핀 추가" }} />
          <Stack.Screen name="pins/[id]" options={{ title: "핀 상세" }} />
          <Stack.Screen name="search" options={{ title: "검색" }} />
          <Stack.Screen name="share/index" options={{ title: "공유 라이브러리" }} />
          <Stack.Screen name="share/[id]" options={{ title: "공유 라이브러리" }} />
          <Stack.Screen name="people/[id]" options={{ title: "인물 상세" }} />
          <Stack.Screen name="library/import" options={{ title: "감상 기록 가져오기" }} />
          <Stack.Screen name="library/photo-import" options={{ title: "사진에서 작품 찾기" }} />
          <Stack.Screen name="library/manual/index" options={{ title: "직접 등록 작품" }} />
          <Stack.Screen name="library/manual/new" options={{ title: "작품 직접 등록" }} />
          <Stack.Screen name="library/manual/[id]" options={{ title: "직접 등록 작품 상세" }} />
          <Stack.Screen name="settings/excluded-recommendations" options={{ title: "추천에서 제외한 작품" }} />
          <Stack.Screen name="settings/subscribed-otts" options={{ title: "구독 중인 OTT" }} />
          <Stack.Screen name="settings/library-shares" options={{ title: "공유 링크" }} />
        </Stack>
        <LibraryNavigationSession />
        <AuthRedirect />
        <AuthLinkHandler />
        <GlobalBottomNav />
        <ToastViewport />
        <AuthLoadingOverlay />
      </AppProviders>
    </GestureHandlerRootView>
  );
}

function LibraryNavigationSession() {
  const navigationState = useRootNavigationState();
  const userId = useAuthStore(state => state.user?.id);
  const loading = useAuthStore(state => state.isLoading);
  const segments = useSegments();
  const anotherTab = segments[0] === "(tabs)" && segments[1] !== "library";
  const pathname = usePathname();
  const { episodeId: savedPinEpisode, contentId: pinReturnContent } = useGlobalSearchParams<{ episodeId?: string; contentId?: string }>();
  const unrelated = pathname !== "/library" && !/^\/(content|pins|people)(\/|$)/.test(pathname);

  useEffect(() => {
    if (loading) return;
    setLibraryReturnAccount(userId ?? null);
    setPinDraftAccount(userId ?? null);
    if (Platform.OS === "web") {
      const current = new URL(window.location.href);
      if (current.pathname === pathname) {
        retainSavedPinForRoute(pathname, current.searchParams.get("episodeId"));
      }
    } else {
      retainSavedPinForRoute(pathname, savedPinEpisode);
    }
    if ((anotherTab || unrelated) && (Platform.OS !== "web" || window.location.pathname === pathname)) {
      clearLibraryNavigation();
    }
  }, [loading, userId, anotherTab, unrelated, pathname, savedPinEpisode]);
  useEffect(() => {
    if (loading) return;
    if (Platform.OS !== "web") {
      observePinListRoute({ pathname, episodeId: savedPinEpisode, contentId: pinReturnContent, entry: pinListLeafKey(navigationState) });
      observeManualListRoute({ pathname, entry: pinListLeafKey(navigationState) });
      return;
    }
    // Expo can notify React before committing the corresponding browser history entry.
    // Observe the committed URL, without pairing a new route with the previous entry ID.
    let frame: number | null = null, attempts = 0;
    const observe = () => {
      const url = new URL(window.location.href);
      if (url.pathname === pathname) {
        observePinListRoute({ pathname, episodeId: url.searchParams.get("episodeId"), contentId: url.searchParams.get("contentId"), entry: currentPinListEntry() });
        observeManualListRoute({ pathname, entry: currentManualListEntry() });
      } else if (attempts++ < 12) frame = requestAnimationFrame(observe);
    };
    observe();
    return () => { if (frame !== null) cancelAnimationFrame(frame); };
  }, [loading, userId, pathname, savedPinEpisode, pinReturnContent, navigationState]);
  return null;
}

function AuthRedirect() {
  const router = useRouter();
  const segments = useSegments();
  const rootNavigationState = useRootNavigationState();
  const session = useAuthStore((state) => state.session);
  const isLoading = useAuthStore((state) => state.isLoading);

  useEffect(() => {
    if (isLoading || !rootNavigationState?.key) return;

    const routeSegments = segments as readonly string[];
    const inAuthGroup = routeSegments[0] === "(auth)";
    const inPublicShare = routeSegments[0] === "share";
    const inPasswordReset = inAuthGroup && routeSegments[1] === "reset-password";
    const nextPath = !session && !inAuthGroup && !inPublicShare
      ? "/onboarding"
      : session && inAuthGroup && !inPasswordReset
        ? "/"
        : null;

    if (!nextPath) return;

    const redirectTimer = setTimeout(() => {
      router.replace(nextPath);
    }, 0);

    return () => clearTimeout(redirectTimer);
  }, [isLoading, rootNavigationState?.key, router, segments, session]);

  return null;
}

function AuthLinkHandler() {
  const router = useRouter();
  const rootNavigationState = useRootNavigationState();

  useEffect(() => {
    if (!rootNavigationState?.key) return;

    let isMounted = true;

    const handleUrl = async (url: string | null) => {
      if (!url) return;

      const authLinkSession = getAuthLinkSession(url);
      if (!authLinkSession) return;

      if (authLinkSession.kind === "tokens") {
        const { error } = await supabase.auth.setSession({
          access_token: authLinkSession.access_token,
          refresh_token: authLinkSession.refresh_token
        });
        if (error) return;
      } else {
        const { error } = await supabase.auth.exchangeCodeForSession(authLinkSession.code);
        if (error) return;
      }

      if (isMounted && authLinkSession.shouldSetPassword) {
        router.replace("/reset-password");
      }
    };

    if (Platform.OS === "web" && typeof window !== "undefined") {
      void handleUrl(window.location.href);
      return () => {
        isMounted = false;
      };
    }

    void Linking.getInitialURL().then(handleUrl);

    const subscription = Linking.addEventListener("url", ({ url }) => {
      void handleUrl(url);
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, [rootNavigationState?.key, router]);

  return null;
}

function AuthLoadingOverlay() {
  const isLoading = useAuthStore((state) => state.isLoading);

  if (!isLoading) return null;

  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.primary} />
    </View>
  );
}

const navItems = [
  { href: "/", label: "홈", icon: HomeTheaterIcon, ariaLabel: "홈으로 이동" },
  { href: "/search", label: "검색", icon: CompassIcon, ariaLabel: "검색으로 이동" },
  { href: "/library", label: "라이브러리", icon: ArchiveBoxIcon, ariaLabel: "라이브러리로 이동" },
  { href: "/pins", label: "핀", icon: PinQuoteIcon, ariaLabel: "핀으로 이동" },
  { href: "/people", label: "인물", icon: PersonChatIcon, ariaLabel: "인물로 이동" },
  { href: "/profile", label: "프로필", icon: UserSettingsIcon, ariaLabel: "프로필로 이동" }
] as const;

const visibleNavItems = navItems.filter(item => PEOPLE_FEATURES_ENABLED || item.href !== "/people");

type NavHref = (typeof navItems)[number]["href"];

function GlobalBottomNav() {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const metrics = getBottomNavMetrics(width, visibleNavItems.length);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useGlobalSearchParams();
  const session = useAuthStore((state) => state.session);
  const segments = useSegments();
  const [focusedHref, setFocusedHref] = useState<NavHref | null>(null);
  const getInputModality = useInputModality();
  const activeHref = getActiveNavHref(pathname, searchParams);

  if (!session || segments[0] !== "(tabs)") return null;

  return (
    <View style={[styles.bottomNav, { paddingBottom: Math.max(insets.bottom, 6), paddingLeft: Math.max(4, insets.left), paddingRight: Math.max(4, insets.right) }]}>
      <View style={styles.navRow}>
        {visibleNavItems.map((item) => {
          const active = item.href === activeHref;
          const Icon = item.icon;

          return (
            <Pressable
              accessibilityLabel={item.ariaLabel}
              accessibilityRole="button"
              {...selectionAriaProps("button", active, Platform.OS, { current: true })}
              aria-current={active ? "page" : undefined}
              key={item.href}
              onBlur={() => setFocusedHref(current => current === item.href ? null : current)}
              onFocus={() => setFocusedHref(getInputModality() === "keyboard" ? item.href : null)}
              onPressIn={() => {
                if (getInputModality() === "pointer") setFocusedHref(current => current === item.href ? null : current);
              }}
              onPress={() => router.replace(item.href)}
              style={styles.navItem}
            >
              {({ hovered, pressed }) => {
                const visual = getNavItemVisual({ active, hovered: Boolean(hovered), pressed, keyboardFocused: focusedHref === item.href });
                return (
                  <>
                    <View style={[
                      styles.navIcon, { width: metrics.iconPillWidth },
                      visual.pill === "active" ? styles.navIconActive : visual.pill === "hover" ? styles.navIconHovered : null,
                      visual.focusRing ? styles.navIconFocusRing : null
                    ]}>
                      <Icon active={active} color={active ? colors.primary : colors.textMuted} size={24} />
                    </View>
                    <Text numberOfLines={1} style={[styles.navLabel, { fontSize: metrics.labelFontSize }, active ? styles.navLabelActive : null]}>{item.label}</Text>
                  </>
                );
              }}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function getActiveNavHref(pathname: string, searchParams: Record<string, unknown>): NavHref | null {
  const route = pathname.replace(/^\/\(tabs\)/, "") || "/";

  if (route === "/") return "/";
  if (route === "/search" || route.startsWith("/search/")) return "/search";
  if (route === "/library" || route.startsWith("/library/")) return "/library";
  if (route === "/pins" || route.startsWith("/pins/")) return "/pins";
  if (route === "/people" || route.startsWith("/people/")) return "/people";
  if (route === "/profile" || route.startsWith("/profile/")) return "/profile";

  if (route === "/content" || route.startsWith("/content/")) {
    return hasSearchParam(searchParams.source) || hasSearchParam(searchParams.externalId) ? "/search" : "/library";
  }

  return null;
}

function hasSearchParam(value: unknown): boolean {
  return Array.isArray(value) ? value.some(Boolean) : Boolean(value);
}

const styles = StyleSheet.create({
  root: {
    flex: 1
  },
  loading: {
    alignItems: "center",
    backgroundColor: colors.background,
    bottom: 0,
    justifyContent: "center",
    left: 0,
    position: "absolute",
    right: 0,
    top: 0,
    zIndex: 2000
  },
  bottomNav: {
    ...elevation.bar,
    alignItems: "stretch",
    backgroundColor: colors.surface,
    borderTopColor: colors.border,
    borderTopWidth: StyleSheet.hairlineWidth,
    flexDirection: "column",
    flexShrink: 0,
    paddingTop: 6
  },
  navRow: {
    flexDirection: "row",
    width: "100%",
    maxWidth: 640,
    alignSelf: "center"
  },
  navItem: {
    alignItems: "center",
    outlineStyle: "none" as never,
    flex: 1,
    minWidth: 0,
    gap: 2,
    minHeight: 56,
    paddingVertical: 4,
    justifyContent: "center",
    position: "relative"
  },
  navIconHovered: {
    backgroundColor: colors.surfaceMuted
  },
  navIconFocusRing: {
    outlineColor: colors.primary,
    outlineOffset: 2,
    outlineStyle: "solid",
    outlineWidth: 2
  },
  navIcon: {
    width: 56,
    height: 32,
    borderRadius: radius.pill,
    alignItems: "center",
    justifyContent: "center"
  },
  navIconActive: {
    backgroundColor: colors.primarySoft
  },
  navLabel: {
    ...typography.micro,
    color: colors.textMuted,
    textAlign: "center"
  },
  navLabelActive: {
    color: colors.primary,
    fontWeight: "700"
  }
});
