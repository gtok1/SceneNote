import { StyleSheet, View } from "react-native";
import { useCallback, useRef } from "react";

import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";

import { EmptyState } from "@/components/common/EmptyState";
import { PinComposer } from "@/components/pins/PinComposer";
import { colors } from "@/constants/theme";
import { useHydrated } from "@/hooks/useHydrated";
import { useAuthStore } from "@/stores/authStore";
import { useAppUIStore } from "@/stores/appUIStore";
import { clearSavedPinReturn, rememberSavedPin, savedPinAccountCurrent, useSavedPinReturnStore } from "@/stores/savedPinReturnStore";
import { sameSavedPinScope, savedPinScope } from "@/utils/savedPinReturn";

export default function NewPinScreen() {
  const params = useLocalSearchParams<{
    contentId?: string;
    episodeId?: string;
  }>();
  const router = useRouter();
  const hydrated = useHydrated();
  const owner = useAuthStore(state => state.user?.id);
  const epoch = useSavedPinReturnStore(state => state.epoch);
  const addToast = useAppUIStore(state => state.addToast);
  const scope = savedPinScope(owner, params.contentId, params.episodeId);
  const currentScope = useRef(scope);
  currentScope.current = scope;
  const active = useRef(false);
  useFocusEffect(useCallback(() => {
    active.current = true;
    const entered = savedPinScope(owner, params.contentId, params.episodeId);
    if (entered && savedPinAccountCurrent(entered, epoch)) clearSavedPinReturn();
    return () => { active.current = false; };
  }, [owner, params.contentId, params.episodeId, epoch]));

  if (!hydrated) return null;
  if (!params.contentId) return <EmptyState title="콘텐츠 정보가 필요합니다" />;

  return (
    <View style={styles.container}>
      <PinComposer
        contentId={params.contentId}
        episodeId={params.episodeId || null}
        mode="create"
        onCancel={() => router.canGoBack() ? router.back() : router.replace("/pins")}
        onSuccess={(created) => {
          if (!scope || !active.current || !sameSavedPinScope(currentScope.current, scope) || !savedPinAccountCurrent(scope, epoch)) return;
          const receipt = rememberSavedPin(scope, epoch, created);
          if (!receipt) {
            addToast("저장 결과를 확인하지 못했어요. 핀 목록에서 확인해 주세요.", "error");
            router.dismissTo("/pins");
            return;
          }
          router.dismissTo({ pathname: "/content/[id]/pins", params: { id: receipt.contentId, ...(receipt.episodeId ? { episodeId: receipt.episodeId } : {}) } });
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1
  }
});
