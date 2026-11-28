import { Redirect, useLocalSearchParams } from "expo-router";
import { ManualContentDetailScreen } from "@/components/library/ManualContentScreens";
import { MANUAL_CONTENT_ENABLED } from "@/constants/features";
import { useAuthStore } from "@/stores/authStore";

function ManualContentDetailRoute() {
  const owner = useAuthStore(state => state.user?.id);
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  return owner ? <ManualContentDetailScreen key={`${owner}:${id}`} owner={owner} id={typeof id === "string" ? id : ""} /> : null;
}

/** docs/152 D-2: 숨긴 동안 주소로 들어와도 라이브러리로 보낸다. */
export default function ManualContentDetailGate() {
  return MANUAL_CONTENT_ENABLED ? <ManualContentDetailRoute /> : <Redirect href="/library" />;
}
