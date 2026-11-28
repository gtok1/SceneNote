import { Redirect } from "expo-router";
import { ManualContentListScreen } from "@/components/library/ManualContentScreens";
import { MANUAL_CONTENT_ENABLED } from "@/constants/features";
import { useAuthStore } from "@/stores/authStore";

function ManualLibraryRoute() {
  const owner = useAuthStore(state => state.user?.id);
  return owner ? <ManualContentListScreen key={owner} owner={owner} /> : null;
}

/** docs/152 D-2: 숨긴 동안 주소로 들어와도 라이브러리로 보낸다. */
export default function ManualLibraryGate() {
  return MANUAL_CONTENT_ENABLED ? <ManualLibraryRoute /> : <Redirect href="/library" />;
}
