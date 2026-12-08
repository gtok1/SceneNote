import { needsReadRecovery } from "@/utils/readRetry";
import { useReadRecoveryVisibility } from "@/hooks/useReadRecoveryVisibility";
import { ReadRetryButton } from "@/components/common/ReadRetryButton";
import { Ionicons } from "@expo/vector-icons";
import { Redirect, useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, TextInput, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState } from "@/components/common/EmptyState";
import { ErrorState } from "@/components/common/ErrorState";
import { SegmentedControl } from "@/components/common/SegmentedControl";
import { PersonCard, PersonCardSkeleton } from "@/components/people/PersonCard";
import { PEOPLE_FEATURES_ENABLED } from "@/constants/features";
import { colors, radius, spacing, typography } from "@/constants/theme";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import {
  useAddFavoritePerson,
  useDeleteFavoritePerson,
  useFavoriteCategorySync,
  useFavoriteKoreanNameBackfill,
  useFavoritePeople,
  usePersonContentSearch
} from "@/hooks/usePeople";
import { useAppUIStore } from "@/stores/appUIStore";
import { useAuthStore } from "@/stores/authStore";
import { createRecommendationAddLock } from "@/utils/recommendationAddFlow";
import type { FavoritePerson, PersonCategory, PersonSearchResult } from "@/types/people";
import { HOME_CONTENT_MAX_WIDTH } from "@/utils/homeLayout";
import {
  PEOPLE_CATEGORY_OPTIONS,
  PERSON_SEARCH_DEBOUNCE_MS,
  allPersonSearchSourcesFailed,
  favoriteEmptyCopy,
  favoriteRemoveCopy,
  filterFavoritePeople,
  getFavoriteActionState,
  getPeopleLayout,
  getPeopleSearchState,
  mergeFavoriteAcknowledgements,
  personKey,
  personSearchEmptyCopy,
  shouldShowPersonSearchSkeleton,
  toPersonSearchResult
} from "@/utils/peopleScreen";
import { formatPersonName } from "@/utils/japaneseName";
import { missingKoreanNameNotice, missingKoreanNamePeople } from "@/utils/personKoreanName";
import { ERROR_COPY } from "@/utils/errorCopy";
import { userFacingErrorMessage } from "@/utils/profileDashboard";

function PeopleScreen({ owner }: { owner: string | null }) {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const layout = getPeopleLayout(width);
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<PersonCategory | "all">("all");
  const debouncedQuery = useDebouncedValue(query, PERSON_SEARCH_DEBOUNCE_MS);
  const searchState = getPeopleSearchState(query);
  const search = usePersonContentSearch(debouncedQuery, category);
  const favorites = useFavoritePeople();
  const favoriteRecovery = useReadRecoveryVisibility(needsReadRecovery(favorites), owner ? `${owner}:좋아하는 인물` : null);
  useFavoriteKoreanNameBackfill(favorites.data);
  useFavoriteCategorySync(favorites.data);
  const addFavorite = useAddFavoritePerson();
  const deleteFavorite = useDeleteFavoritePerson();
  const addToast = useAppUIStore((state) => state.addToast);
  const [pendingAddKeys, setPendingAddKeys] = useState<ReadonlySet<string>>(() => new Set());
  const [pendingRemoveIds, setPendingRemoveIds] = useState<ReadonlySet<string>>(() => new Set());
  const [acknowledgements, setAcknowledgements] = useState<ReadonlyMap<string, FavoritePerson | null>>(() => new Map());
  const ackRef = useRef(acknowledgements);
  const mounted = useRef(true), lock = useRef(createRecommendationAddLock());
  const tokens = useRef(new Map<string, symbol>()), ownUndoActions = useRef(new Set<() => void>());
  const readLock = useRef(false);
  const lastRead = useRef({ data: favorites.data, updatedAt: favorites.dataUpdatedAt, settled: favorites.isSuccess && !favorites.isFetching });
  const currentRead = useRef({ data: favorites.data, failed: favorites.isError, fetching: favorites.isFetching });
  currentRead.current = { data: favorites.data, failed: favorites.isError, fetching: favorites.isFetching };
  const mergedFavorites = useMemo(() => mergeFavoriteAcknowledgements(favorites.data ?? [], acknowledgements), [favorites.data, acknowledgements]);
  const favoriteKeys = useMemo(() => new Set(mergedFavorites.map(personKey)), [mergedFavorites]);
  const visibleFavorites = useMemo(() => filterFavoritePeople(mergedFavorites, category), [mergedFavorites, category]);
  const favoritesKnown = favorites.data !== undefined;
  const hasFavoriteState = favoritesKnown || acknowledgements.size > 0;
  const favoritesReady = Boolean(owner) && favoritesKnown && !favorites.isError;
  const isCurrent = () => mounted.current && Boolean(owner) && !useAuthStore.getState().isLoading && useAuthStore.getState().user?.id === owner;
  type Operation = { key: string; token: symbol; kind: "add" | "remove"; confirmed: boolean };
  const isCurrentOperation = (operation: Operation) => isCurrent() && tokens.current.get(operation.key) === operation.token;
  const effectiveFavorite = (key: string) => ackRef.current.has(key)
    ? ackRef.current.get(key) : currentRead.current.data?.find(person => personKey(person) === key);
  const beginOperation = (person: PersonSearchResult, kind: Operation["kind"], undo?: Operation): Operation | null => {
    const key = personKey(person);
    const authorizedUndo = undo?.kind === "remove" && undo.confirmed && undo.key === key && isCurrentOperation(undo);
    if (!isCurrent() || (undo && !authorizedUndo) ||
        (!authorizedUndo && (currentRead.current.data === undefined || currentRead.current.failed))) return null;
    if (kind === "add" && effectiveFavorite(key)) return null;
    if (!lock.current.claim(key)) return null;
    const operation: Operation = { key, token: Symbol(key), kind, confirmed: false };
    tokens.current.set(key, operation.token);
    return operation;
  };
  const acknowledge = (operation: Operation, person: FavoritePerson | null) => {
    if (!isCurrentOperation(operation)) return;
    const next = new Map(ackRef.current); next.set(operation.key, person);
    ackRef.current = next;
    setAcknowledgements(next);
  };

  useEffect(() => {
    mounted.current = true;
    const ownActions = ownUndoActions.current;
    return () => {
      mounted.current = false;
      const toastStore = useAppUIStore.getState();
      for (const toast of toastStore.toasts) {
        if (toast.onAction && ownActions.has(toast.onAction)) toastStore.removeToast(toast.id);
      }
      ownActions.clear();
    };
  }, []);

  // ACKs are memory overlays, not permanent replacements for a successful server read.
  useEffect(() => {
    const settled = favorites.isSuccess && !favorites.isFetching;
    const freshRead = settled && (!lastRead.current.settled || lastRead.current.data !== favorites.data ||
      lastRead.current.updatedAt !== favorites.dataUpdatedAt);
    lastRead.current = { data: favorites.data, updatedAt: favorites.dataUpdatedAt, settled };
    if (!settled || !favorites.data || !ackRef.current.size) return;
    const knownKeys = new Set(favorites.data.map(personKey));
    const next = new Map(ackRef.current);
    for (const [key, person] of next) {
      // Membership confirmation also works when a virtual/test clock gives reads the same timestamp.
      if (freshRead || knownKeys.has(key) === Boolean(person)) next.delete(key);
    }
    if (next.size !== ackRef.current.size) { ackRef.current = next; setAcknowledgements(next); }
  }, [favorites.data, favorites.dataUpdatedAt, favorites.isSuccess, favorites.isFetching, acknowledgements]);

  const retryFavorites = () => {
    if (!isCurrent() || readLock.current || currentRead.current.fetching) return;
    readLock.current = true;
    void favorites.refetch({ cancelRefetch: false }).finally(() => { readLock.current = false; });
  };

  async function add(person: PersonSearchResult, undo?: Operation) {
    const operation = beginOperation(person, "add", undo);
    if (!operation) return;
    setPendingAddKeys(previous => new Set(previous).add(operation.key));
    try {
      const saved = await addFavorite.mutateAsync(toPersonSearchResult(person));
      if (!isCurrentOperation(operation) || saved.user_id !== owner) return;
      operation.confirmed = true;
      acknowledge(operation, saved);
    } catch {
      if (isCurrentOperation(operation)) addToast("인물을 추가하지 못했어요. 잠시 후 다시 시도해 주세요.", "error");
    } finally {
      lock.current.release(operation.key);
      if (isCurrentOperation(operation)) setPendingAddKeys(previous => {
        const next = new Set(previous); next.delete(operation.key); return next;
      });
    }
  }

  async function remove(person: FavoritePerson) {
    if (effectiveFavorite(personKey(person))?.id !== person.id || person.user_id !== owner) return;
    const operation = beginOperation(person, "remove");
    if (!operation) return;
    setPendingRemoveIds(previous => new Set(previous).add(person.id));
    try {
      await deleteFavorite.mutateAsync(person.id);
      if (!isCurrentOperation(operation)) return;
      operation.confirmed = true;
      acknowledge(operation, null);
      const undo = () => {
        ownUndoActions.current.delete(undo);
        if (isCurrentOperation(operation)) void add(person, operation);
      };
      ownUndoActions.current.add(undo);
      addToast(favoriteRemoveCopy(person.name).toastMessage, "info", { actionLabel: "되돌리기", onAction: undo });
    } catch {
      if (isCurrentOperation(operation)) addToast("인물을 빼지 못했어요. 잠시 후 다시 시도해 주세요.", "error");
    } finally {
      lock.current.release(operation.key);
      if (isCurrentOperation(operation)) setPendingRemoveIds(previous => {
        const next = new Set(previous); next.delete(person.id); return next;
      });
    }
  }

  const openPerson = (person: PersonSearchResult) => {
    router.push({
      pathname: "/people/[id]",
      params: {
        id: `${person.source}:${person.external_id}`,
        source: person.source,
        externalId: person.external_id,
        category: person.category
      }
    });
  };

  const missingNotice = missingKoreanNameNotice(mergedFavorites);
  const missingNames = useMemo(() => missingKoreanNamePeople(mergedFavorites), [mergedFavorites]);
  const gridStyle = [styles.grid, { gap: layout.gap }];
  const skeletons = (
    <View style={gridStyle}>
      {[0, 1, 2].map((index) => (
        <PersonCardSkeleton key={index} width={layout.cardWidth} />
      ))}
    </View>
  );

  const showSearchSkeleton = shouldShowPersonSearchSkeleton({
    isLoading: search.isLoading,
    hasData: Boolean(search.data),
    query,
    debouncedQuery
  });
  const showSearchError = !search.data?.people.length && (search.isError || allPersonSearchSourcesFailed(search.data, category));
  const showPartialNotice = !showSearchSkeleton && !showSearchError && (search.isError || Boolean(search.data?.failedSources.length));

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      keyboardDismissMode="on-drag"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      style={styles.scroll}
    >
      <View style={[styles.content, { paddingHorizontal: layout.gutter }]}>
        <View style={{ paddingTop: insets.top + 12 }}>
          <Text style={styles.title}>인물</Text>
          <Text style={styles.subtitle}>좋아하는 배우·성우를 모아 두고 출연작을 바로 찾아보세요.</Text>
        </View>

        <View
          style={[
            styles.tools,
            {
              alignItems: layout.stackSearchTools ? "stretch" : "center",
              flexDirection: layout.stackSearchTools ? "column" : "row"
            }
          ]}
        >
          <View style={[styles.searchBox, !layout.stackSearchTools && styles.searchBoxFlex]}>
            <Ionicons color={colors.textMuted} name="search" size={18} />
            <TextInput
              accessibilityLabel="인물 검색"
              autoCapitalize="none"
              autoCorrect={false}
              onChangeText={setQuery}
              placeholder="배우 또는 성우 이름"
              placeholderTextColor={colors.textSubtle}
              returnKeyType="search"
              style={styles.input}
              value={query}
            />
            {query ? (
              <Pressable accessibilityLabel="검색어 지우기" accessibilityRole="button" hitSlop={13} onPress={() => setQuery("")}>
                <Ionicons color={colors.textMuted} name="close-circle" size={18} />
              </Pressable>
            ) : null}
          </View>
          <SegmentedControl
            accessibilityLabel="인물 분류"
            onChange={setCategory}
            options={PEOPLE_CATEGORY_OPTIONS}
            stretch={layout.stackSearchTools}
            value={category}
          />
        </View>

        {searchState === "too_short" ? <Text style={styles.hint}>두 글자 이상 입력하면 검색해요.</Text> : null}

        {searchState === "search" ? (
          <View>
            <SectionHeader count={search.data?.people.length} title="검색 결과" />
            {showPartialNotice ? (
              <Text accessibilityLiveRegion="polite" style={styles.notice}>일부 검색 결과를 불러오지 못했어요. 빠진 결과가 있을 수 있어요.</Text>
            ) : null}
            {showSearchSkeleton ? (
              skeletons
            ) : showSearchError ? (
              <ErrorState message={userFacingErrorMessage(search.error, ERROR_COPY.peopleSearch)} onRetry={() => void search.refetch({ cancelRefetch: false })} />
            ) : search.data && search.data.people.length === 0 ? (
              <EmptyState {...personSearchEmptyCopy(search.data.query || debouncedQuery)} />
            ) : search.data ? (
              <View style={gridStyle}>
                {search.data.people.map((person) => (
                  <PersonCard
                    action={{
                      kind: "add",
                      state: getFavoriteActionState(personKey(person), favoriteKeys, pendingAddKeys, favoritesReady),
                      onPress: () => void add(person)
                    }}
                    key={personKey(person)}
                    onOpen={() => openPerson(person)}
                    person={person}
                    width={layout.cardWidth}
                  />
                ))}
              </View>
            ) : null}
          </View>
        ) : null}

        <View>
          <SectionHeader count={visibleFavorites.length || undefined} title="내가 좋아하는 인물" />
          {owner && favoriteRecovery.visible ? <View style={styles.favoriteRead}>
            {favorites.isError && hasFavoriteState ? <Text accessibilityLiveRegion="polite" style={styles.notice}>최신 좋아하는 인물을 불러오지 못했어요. 이전에 불러온 목록과 확인된 변경을 유지해요.</Text> : null}
            <ReadRetryButton subject="좋아하는 인물" isFetching={favorites.isFetching} onPress={() => { favoriteRecovery.keep(); void retryFavorites(); }} />
          </View> : null}
          {favorites.isLoading && !hasFavoriteState ? (
            skeletons
          ) : favorites.isError && !hasFavoriteState ? (
            <ErrorState message={userFacingErrorMessage(favorites.error, ERROR_COPY.favoritePeopleLoad)} />
          ) : visibleFavorites.length === 0 ? (
            favorites.isError ? <Text style={styles.notice}>이전에 불러온 목록과 확인된 변경에서 표시할 인물이 없어요.</Text>
              : <EmptyState {...favoriteEmptyCopy(category, mergedFavorites.length)} />
          ) : (
            <>
              {missingNotice ? (
                <>
                  <Text style={styles.notice}>{missingNotice}</Text>
                  <View style={styles.missingNameLinks}>
                    {missingNames.people.map(person => {
                      const { name } = formatPersonName(person);
                      return (
                        <Pressable key={personKey(person)} accessibilityRole="button" accessibilityLabel={`${name} 한글 이름 넣기`}
                          onPress={() => openPerson(person)}
                          style={({ pressed }) => [styles.missingNameLink, pressed && styles.missingNamePressed]}>
                          <Text numberOfLines={1} style={styles.missingNameText}>{name}</Text>
                        </Pressable>
                      );
                    })}
                    {missingNames.rest > 0 ? <Text style={typography.caption}>외 {missingNames.rest.toLocaleString("ko-KR")}명</Text> : null}
                  </View>
                </>
              ) : null}
              <View style={gridStyle}>
              {visibleFavorites.map((person) => (
                <PersonCard
                  action={{
                    kind: "remove",
                    pending: pendingRemoveIds.has(person.id),
                    disabled: !favoritesReady,
                    onPress: () => void remove(person)
                  }}
                  key={person.id}
                  onOpen={() => openPerson(person)}
                  person={person}
                  width={layout.cardWidth}
                />
              ))}
              </View>
            </>
          )}
        </View>
      </View>
    </ScrollView>
  );
}

function SectionHeader({ title, count }: { title: string; count?: number | undefined }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {count ? (
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  missingNameLinks: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", gap: spacing.sm },
  missingNameLink: { minHeight: 44, minWidth: 44, maxWidth: "100%", justifyContent: "center", paddingHorizontal: spacing.sm },
  missingNamePressed: { opacity: 0.72 },
  missingNameText: { ...typography.label, color: colors.primary },
  favoriteRead: { alignItems: "flex-start", gap: spacing.sm, marginBottom: spacing.md },
  scroll: {
    backgroundColor: colors.background,
    flex: 1
  },
  scrollContent: {
    paddingBottom: 96
  },
  content: {
    alignSelf: "center",
    maxWidth: HOME_CONTENT_MAX_WIDTH,
    width: "100%"
  },
  title: {
    ...typography.display,
    color: colors.text
  },
  subtitle: {
    ...typography.body,
    color: colors.textMuted,
    marginTop: spacing.xs
  },
  tools: {
    gap: spacing.md,
    marginTop: spacing.lg
  },
  searchBox: {
    alignItems: "center",
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radius.pill,
    borderWidth: StyleSheet.hairlineWidth,
    flexDirection: "row",
    gap: spacing.sm,
    height: 48,
    paddingHorizontal: spacing.lg
  },
  searchBoxFlex: {
    flex: 1
  },
  input: {
    ...typography.body,
    color: colors.text,
    flex: 1
  },
  hint: {
    ...typography.caption,
    color: colors.textMuted,
    marginTop: spacing.sm
  },
  notice: {
    ...typography.caption,
    color: colors.textMuted,
    marginBottom: spacing.sm
  },
  sectionHeader: {
    alignItems: "center",
    flexDirection: "row",
    gap: spacing.sm,
    marginBottom: spacing.md,
    marginTop: 28
  },
  sectionTitle: {
    ...typography.title,
    color: colors.text
  },
  countBadge: {
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.sm
  },
  countText: {
    ...typography.label,
    color: colors.textMuted
  },
  grid: {
    alignItems: "stretch",
    flexDirection: "row",
    flexWrap: "wrap"
  }
});

export default function MvpRoute() {
  const owner = useAuthStore(state => state.user?.id ?? null);
  return PEOPLE_FEATURES_ENABLED ? <PeopleScreen key={owner ?? "anonymous"} owner={owner} /> : <Redirect href="/library" />;
}
