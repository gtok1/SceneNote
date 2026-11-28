import { ManualContentListScreen } from "@/components/library/ManualContentScreens";
import { useAuthStore } from "@/stores/authStore";

export default function ManualLibraryRoute() {
  const owner = useAuthStore(state => state.user?.id);
  return owner ? <ManualContentListScreen key={owner} owner={owner} /> : null;
}
