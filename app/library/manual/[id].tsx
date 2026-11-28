import { useLocalSearchParams } from "expo-router";
import { ManualContentDetailScreen } from "@/components/library/ManualContentScreens";
import { useAuthStore } from "@/stores/authStore";

export default function ManualContentDetailRoute() {
  const owner = useAuthStore(state => state.user?.id);
  const { id } = useLocalSearchParams<{ id?: string | string[] }>();
  return owner ? <ManualContentDetailScreen key={`${owner}:${id}`} owner={owner} id={typeof id === "string" ? id : ""} /> : null;
}
