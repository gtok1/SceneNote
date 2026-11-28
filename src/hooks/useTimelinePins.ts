import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { queryKeys } from "@/lib/query";
import {
  createPin,
  deletePin,
  getEpisodeDurationSeconds,
  getAllPins,
  getPin,
  getPinsByContent,
  getPinsByEpisode,
  getPinsByTag,
  updatePin
} from "@/services/pins";
import { useAuthStore } from "@/stores/authStore";
import type { PinInput, TimelinePin } from "@/types/pins";
import { removePinFromCachedValue } from "@/utils/pinCache";

export function useAllPins() {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: queryKeys.pins.all(user?.id ?? "anonymous"),
    queryFn: getAllPins,
    enabled: Boolean(user),
    staleTime: 30_000
  });
}

export function usePinsByContent(contentId: string | undefined) {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: queryKeys.pins.byContent(user?.id ?? "anonymous", contentId ?? ""),
    queryFn: () => getPinsByContent(contentId ?? ""),
    enabled: Boolean(user && contentId),
    staleTime: 30_000
  });
}

export function usePinsByEpisode(contentId: string | undefined, episodeId: string | undefined) {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: queryKeys.pins.byEpisode(user?.id ?? "anonymous", contentId ?? "", episodeId ?? ""),
    queryFn: () => getPinsByEpisode(contentId ?? "", episodeId ?? ""),
    enabled: Boolean(user && contentId && episodeId),
    staleTime: 30_000
  });
}

export function usePinsByTag(tagId: string | undefined) {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: queryKeys.pins.byTag(user?.id ?? "anonymous", tagId ?? ""),
    queryFn: () => getPinsByTag(tagId ?? ""),
    enabled: Boolean(user && tagId),
    staleTime: 30_000
  });
}

export function usePin(userId: string | undefined, pinId: string | undefined) {
  return useQuery({
    queryKey: queryKeys.pins.single(userId ?? "anonymous", pinId ?? ""),
    queryFn: () => getPin(pinId ?? ""),
    enabled: Boolean(userId && pinId),
    staleTime: 30_000
  });
}

export function useEpisodeDuration(episodeId: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.content.episodeDuration(episodeId ?? ""),
    queryFn: () => getEpisodeDurationSeconds(episodeId ?? ""),
    enabled: Boolean(episodeId),
    staleTime: 0
  });
}

export function useCreatePin() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: createPin,
    onSuccess: (pin) => {
      if (!user) return;
      queryClient.invalidateQueries({ queryKey: queryKeys.pins.all(user.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.pins.byContent(user.id, pin.content_id) });
      if (pin.episode_id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.pins.byEpisode(user.id, pin.content_id, pin.episode_id) });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.all(user.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.stats(user.id) });
    }
  });
}

export function useUpdatePin(pinId: string | undefined) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: (input: Omit<PinInput, "content_id" | "episode_id">) =>
      updatePin(pinId ?? "", input),
    onMutate: () => {
      const auth = useAuthStore.getState();
      if (!user || !pinId || auth.isLoading || auth.user?.id !== user.id) return;
      const key = queryKeys.pins.single(user.id, pinId);
      const query = queryClient.getQueryCache().find({ queryKey: key, exact: true });
      const previous = queryClient.getQueryData<TimelinePin | null>(key);
      const baseline = previous?.id === pinId && previous.user_id === user.id
        ? { contentId: previous.content_id, episodeId: previous.episode_id, updatedAt: previous.updated_at }
        : null;
      return { owner: user.id, pinId, key, query, baseline };
    },
    onSuccess: async (pin, _variables, context) => {
      if (!context) return;
      const currentOwner = () => {
        const auth = useAuthStore.getState();
        return !auth.isLoading && auth.user?.id === context.owner && pin.user_id === context.owner && pin.id === context.pinId;
      };
      if (!currentOwner()) return;
      const canPublish = () => {
        const baseline = context.baseline;
        if (!currentOwner() || !context.query || !baseline || typeof pin.updated_at !== "string" ||
            pin.content_id !== baseline.contentId || pin.episode_id !== baseline.episodeId ||
            queryClient.getQueryCache().find({ queryKey: context.key, exact: true }) !== context.query) return false;
        const current = queryClient.getQueryData<TimelinePin | null>(context.key);
        return current?.id === context.pinId && current.user_id === context.owner &&
          current.content_id === baseline.contentId && current.episode_id === baseline.episodeId &&
          (current.updated_at === baseline.updatedAt || current.updated_at === pin.updated_at);
      };
      if (canPublish()) {
        await queryClient.cancelQueries({ queryKey: context.key, exact: true });
        if (canPublish()) {
          queryClient.setQueryData<TimelinePin | null>(context.key, previous => previous ? { ...previous, ...pin } : previous);
        }
      }
      if (!currentOwner()) return;
      queryClient.invalidateQueries({ queryKey: queryKeys.pins.all(context.owner) });
      queryClient.invalidateQueries({ queryKey: queryKeys.pins.byContent(context.owner, pin.content_id) });
      if (pin.episode_id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.pins.byEpisode(context.owner, pin.content_id, pin.episode_id) });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.all(context.owner) });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.stats(context.owner) });
    }
  });
}

export function useDeletePin() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: deletePin,
    onMutate: async (pinId) => {
      await queryClient.cancelQueries({ queryKey: ["pins"] });
      const snapshots = queryClient.getQueriesData({ queryKey: ["pins"] });
      for (const [key, value] of snapshots) {
        queryClient.setQueryData(key, removePinFromCachedValue(value, pinId));
      }
      return { snapshots };
    },
    onError: (_error, _pinId, context) => {
      for (const [key, value] of context?.snapshots ?? []) queryClient.setQueryData(key, value);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["pins"] });
      if (!user) return;
      queryClient.invalidateQueries({ queryKey: queryKeys.tags.all(user.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.profile.stats(user.id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.library.all(user.id) });
    }
  });
}
