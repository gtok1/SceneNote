import { ManualContentNewScreen } from "@/components/library/ManualContentScreens";
import { useAuthStore } from "@/stores/authStore";

export default function NewManualContentRoute() {
  const owner = useAuthStore(state => state.user?.id);
  return owner ? <ManualContentNewScreen key={owner} owner={owner} /> : null;
}
