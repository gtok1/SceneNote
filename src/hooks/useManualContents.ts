import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import { useAuthStore } from "@/stores/authStore";
import { createManualContent, deleteManualContent, getManualContent, listManualContents, updateManualContent } from "@/services/manualContents";
import type { ManualContent, ManualContentInput, ManualWatchStatus } from "@/utils/manualContent";

const keys = {
  list: (owner: string) => ["manual-contents", owner, "list"] as const,
  detail: (owner: string, id: string) => ["manual-contents", owner, "detail", id] as const
};

function useMutationScope(owner: string) {
  const active = useRef(true);
  useEffect(() => { active.current = true; return () => { active.current = false; }; }, [owner]);
  return () => active.current && useAuthStore.getState().user?.id === owner;
}

export function useManualContentList(owner: string) {
  return useQuery({ queryKey: keys.list(owner), queryFn: ({ signal }) => listManualContents(owner, signal), enabled: Boolean(owner), networkMode: "always", retry: false });
}
export function useManualContent(owner: string, id: string) {
  return useQuery({ queryKey: keys.detail(owner, id), queryFn: ({ signal }) => getManualContent(owner, id, signal), enabled: Boolean(owner), networkMode: "always", retry: false });
}
export function useCreateManualContent(owner: string) {
  const client = useQueryClient();
  const isCurrent = useMutationScope(owner);
  return useMutation({
    mutationFn: (input: ManualContentInput) => createManualContent(owner, input),
    onSuccess: () => { if (isCurrent()) void client.invalidateQueries({ queryKey: keys.list(owner) }); }
  });
}
export function useUpdateManualContent(owner: string) {
  const client = useQueryClient();
  const isCurrent = useMutationScope(owner);
  return useMutation({
    mutationFn: (input: { id: string; status: ManualWatchStatus; watchedEpisodeCount: number | null }) => updateManualContent(owner, input),
    onSuccess: async row => {
      if (!isCurrent()) return;
      await client.cancelQueries({ queryKey: keys.detail(owner, row.id), exact: true });
      if (!isCurrent()) return;
      client.setQueryData(keys.detail(owner, row.id), row);
      void client.invalidateQueries({ queryKey: keys.list(owner) });
    }
  });
}
export function useDeleteManualContent(owner: string) {
  const client = useQueryClient();
  const isCurrent = useMutationScope(owner);
  return useMutation({
    mutationFn: (id: string) => deleteManualContent(owner, id),
    onSuccess: async (_, id) => {
      if (!isCurrent()) return;
      // An older GET must not reintroduce a record whose deletion was confirmed.
      await client.cancelQueries({ queryKey: keys.list(owner), exact: true });
      if (!isCurrent()) return;
      client.setQueryData<ManualContent[]>(keys.list(owner), rows =>
        rows?.filter(row => row.id !== id || row.user_id !== owner));
      // Keep the editor mounted until its successful delete navigates away.
      void client.invalidateQueries({ queryKey: keys.detail(owner, id), refetchType: "none" });
      void client.invalidateQueries({ queryKey: keys.list(owner) });
    }
  });
}
