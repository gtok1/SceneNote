import { PEOPLE_FEATURES_ENABLED } from "@/constants/features";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";

import {
  addFavoritePerson,
  applyResolvedKoreanName,
  classifyPeople,
  deleteFavoritePerson,
  getFavoritePeople,
  getPersonDetail,
  resolvePersonNames,
  searchPersonContent,
  setFavoritePersonCategory,
  setFavoriteKoreanName
} from "@/services/people";
import { useAuthStore } from "@/stores/authStore";
import type { FavoritePerson, PersonCategory, PersonDetail, PersonSearchResult, PersonSource } from "@/types/people";
import { createCategorySyncBatches, personKey, planFavoriteCategorySync, selectFavoritesForCategorySync } from "@/utils/peopleScreen";
import { planKoreanNameBackfill, selectFavoritesNeedingKoreanName, shouldSyncFavoriteKoreanName } from "@/utils/personKoreanName";
import { EDGE_LIST_QUERY_OPTIONS, MANUAL_METADATA_QUERY_OPTIONS } from "@/utils/metadataQuery";
import { calculateStoredPersonAge } from "../../supabase/functions/_shared/personMetadataCache";

export function usePersonContentSearch(query: string, category: PersonCategory | "all" = "all") {
  return useQuery({
    ...EDGE_LIST_QUERY_OPTIONS,
    queryKey: ["person-content-search", query.trim(), category],
    queryFn: () => searchPersonContent(query, category),
    enabled: PEOPLE_FEATURES_ENABLED && query.trim().length >= 2,
    staleTime: 60_000
  });
}

export function useFavoritePeople() {
  const user = useAuthStore((state) => state.user);

  return useQuery({
    queryKey: ["favorite-people", user?.id ?? "anonymous"],
    queryFn: getFavoritePeople,
    enabled: PEOPLE_FEATURES_ENABLED && Boolean(user),
    staleTime: 60_000
  });
}

export function usePersonDetail(
  source: PersonSource | undefined,
  externalId: string | undefined,
  category: PersonCategory | undefined
) {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const queryKey = ["person-detail", "manual-v1", source, externalId, category] as const;
  const load = async (forceRefresh = false) => {
      const data = await getPersonDetail({
        source: source as PersonSource,
        externalId: externalId ?? "",
        category: category as PersonCategory,
        forceRefresh
      });
      if (data.category !== category && user) {
        await queryClient.invalidateQueries({ queryKey: ["favorite-people", user.id] });
      }
      return data;
  };
  const query = useQuery({
    queryKey,
    queryFn: () => load(),
    enabled: state => PEOPLE_FEATURES_ENABLED && Boolean(source && externalId && category) &&
      state.state.data === undefined && !state.state.error,
    ...MANUAL_METADATA_QUERY_OPTIONS,
    select: data => ({ ...data, age: calculateStoredPersonAge(data.birthday, data.deathday) })
  });
  return { ...query, refresh: () => queryClient.fetchQuery({
    queryKey, queryFn: () => load(true), ...MANUAL_METADATA_QUERY_OPTIONS, staleTime: 0
  }) };
}

export function useAddFavoritePerson() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: (person: PersonSearchResult) => addFavoritePerson(person),
    onSuccess: () => (user ? queryClient.invalidateQueries({ queryKey: ["favorite-people", user.id] }) : undefined)
  });
}

export function useDeleteFavoritePerson() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: (id: string) => deleteFavoritePerson(id),
    onSuccess: () => (user ? queryClient.invalidateQueries({ queryKey: ["favorite-people", user.id] }) : undefined)
  });
}

export function useFavoriteCategorySync(favorites: FavoritePerson[] | undefined): void {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const candidates = useMemo(() => selectFavoritesForCategorySync(favorites ?? []), [favorites]);
  const signature = useMemo(() => candidates.map(personKey).sort().join(","), [candidates]);

  useQuery({
    queryKey: ["favorite-category-sync", user?.id ?? "anonymous", signature],
    enabled: PEOPLE_FEATURES_ENABLED && Boolean(user) && candidates.length > 0,
    staleTime: Infinity,
    gcTime: Infinity,
    retry: false,
    queryFn: async () => {
      let changedCount = 0;
      for (const ids of createCategorySyncBatches(candidates)) {
        try {
          const results = await classifyPeople(ids);
          const batchFavorites = candidates.filter(person => ids.includes(person.external_id));
          const updates = planFavoriteCategorySync(batchFavorites, results);
          await Promise.all(updates.map(update => setFavoritePersonCategory(update.id, update.category)));
          changedCount += updates.length;
        } catch {
          // 요청 실패는 조용히 넘기고 다른 묶음은 계속 확인한다.
        }
      }
      if (user && changedCount > 0) await queryClient.invalidateQueries({ queryKey: ["favorite-people", user.id] });
      return changedCount;
    }
  });
}

// 목록을 열 때 한글 이름이 없거나 자동 추정인 인물을 서버에 물어 채운다. 실패는 조용히 넘기고 표시는 지금과 같다.
export function useFavoriteKoreanNameBackfill(favorites: FavoritePerson[] | undefined): void {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);
  const candidates = useMemo(() => selectFavoritesNeedingKoreanName(favorites ?? [], new Date()), [favorites]);

  useQuery({
    queryKey: ["favorite-korean-names", user?.id ?? "anonymous", candidates.map(personKey).join(",")],
    enabled: PEOPLE_FEATURES_ENABLED && Boolean(user) && candidates.length > 0,
    staleTime: Infinity,
    retry: false,
    queryFn: async () => {
      const results = await resolvePersonNames(candidates);
      const updates = planKoreanNameBackfill(candidates, results);
      await Promise.all(updates.map(({ id, resolved }) => applyResolvedKoreanName(id, resolved)));
      if (user && updates.length > 0) await queryClient.invalidateQueries({ queryKey: ["favorite-people", user.id] });
      return updates.length;
    }
  });
}

export function useFavoriteKoreanNameSync(detail: PersonDetail | undefined, favorites: FavoritePerson[] | undefined): void {
  const queryClient = useQueryClient();
  const userId = useAuthStore(state => state.user?.id);
  const attempted = useRef(new Set<string>());

  useEffect(() => {
    if (!userId || !detail) return;
    const key = personKey(detail);
    const favorite = favorites?.find(row => row.user_id === userId && personKey(row) === key);
    const attempt = `${userId}:${key}`;
    const source = detail.name_ko_source ?? null;
    if (!favorite || source === "user" || attempted.current.has(attempt) || !shouldSyncFavoriteKoreanName(favorite, detail)) return;

    attempted.current.add(attempt);
    void applyResolvedKoreanName(favorite.id, { name_ko: detail.name_ko ?? null, name_ko_source: source })
      .then(() => queryClient.invalidateQueries({ queryKey: ["favorite-people", userId] }))
      .catch(() => { /* This background update can wait until a later visit. */ });
  }, [detail, favorites, queryClient, userId]);
}

export function useSetFavoriteKoreanName() {
  const queryClient = useQueryClient();
  const user = useAuthStore((state) => state.user);

  return useMutation({
    mutationFn: ({ id, nameKo }: { id: string; nameKo: string | null }) => setFavoriteKoreanName(id, nameKo),
    onSuccess: async (_data, { nameKo }) => {
      if (!user) return;
      if (nameKo === null) {
        // 되돌린 이름은 최신 목록에서 후보를 다시 계산한 뒤 같은 묶음이라도 자동으로 채운다.
        await queryClient.invalidateQueries({
          queryKey: ["favorite-korean-names", user.id],
          refetchType: "none"
        });
      }
      await queryClient.invalidateQueries({ queryKey: ["favorite-people", user.id] });
    }
  });
}
