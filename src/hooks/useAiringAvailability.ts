import { useQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";

import { useSeasons } from "@/hooks/useLibrary";
import { getEpisodeAvailability } from "@/services/library";
import { useAuthStore } from "@/stores/authStore";
import type { LibraryListItem } from "@/types/library";
import {
  formatUpcomingEpisodeDate,
  isAvailabilitySettled,
  koreaToday,
  planAiringAvailability,
  releasedUnwatchedCount,
  upcomingEpisodeDate
} from "@/utils/airingAvailability";
import { EDGE_LIST_QUERY_OPTIONS } from "@/utils/metadataQuery";

const REFRESH_INTERVAL_MS = 30 * 60 * 1000;

export function useAiringAvailability(item: LibraryListItem): { availableCount: number; upcomingLabel: string | null } {
  // 답이 정해진 작품은 서버에 묻지 않는다(docs/71 D-2).
  const plan = planAiringAvailability(item, koreaToday());
  const availability = useEpisodeAvailability(item.content_id, plan.kind === "remote" ? plan.seasonNumber : null);

  if (plan.kind === "none") return { availableCount: 0, upcomingLabel: null };
  const data = plan.kind === "local" ? plan.availability : availability.data;
  if (!data) return { availableCount: 0, upcomingLabel: null };
  const availableCount = releasedUnwatchedCount(item, plan.seasonNumber, data.releasedEpisodeNumber);
  const nextAirDate = availableCount === 0 ? upcomingEpisodeDate(item, plan.seasonNumber, data) : null;
  return { availableCount, upcomingLabel: nextAirDate ? formatUpcomingEpisodeDate(nextAirDate) : null };
}

/** Also available before viewing starts, for ongoing works with no final episode total. */
export function useEpisodeAvailability(contentId: string, seasonNumber: number | null, enabled = true, scopeId?: string) {
  const userId = useAuthStore((state) => state.user?.id);
  const readContext = useMemo(() => ({ owner: userId, contentId, seasonNumber, scopeId }), [userId, contentId, seasonNumber, scopeId]);
  const [recoveryContext, setRecoveryContext] = useState<typeof readContext | null>(null);
  const recovering = recoveryContext === readContext;
  const seasons = useSeasons((enabled || recovering) && seasonNumber !== null ? contentId : undefined);
  const season = seasons.data?.find(candidate => candidate.season_number === seasonNumber);
  const availability = useQuery({
    ...EDGE_LIST_QUERY_OPTIONS,
    queryKey: ["airing-availability", "published-list-v1", userId, contentId, season?.id],
    queryFn: () => getEpisodeAvailability(contentId, season!.id),
    enabled: Boolean(enabled && userId && season),
    staleTime: REFRESH_INTERVAL_MS,
    refetchInterval: (query) => enabled && !isAvailabilitySettled(query.state.data, season?.episode_count) ? REFRESH_INTERVAL_MS : false
  });
  const readRequired = Boolean(enabled && userId && seasonNumber !== null);
  const readActive = readRequired || recovering;
  const metadataRead = readActive && (!season || !enabled);
  const readState = {
    isPending: readActive && (metadataRead ? seasons.data === undefined && seasons.isPending : availability.isPending),
    isFetching: readActive && (metadataRead ? seasons.isFetching : availability.isFetching),
    isError: readActive && (metadataRead ? seasons.isError : availability.isError),
    isPaused: readActive && (metadataRead ? seasons.isPaused : availability.isPaused)
  };
  useEffect(() => {
    if (readRequired && readState.isError) setRecoveryContext(readContext);
  }, [readRequired, readState.isError, readContext]);
  const retryRead = async () => {
    const auth = useAuthStore.getState();
    if (!readActive || auth.isLoading || auth.user?.id !== userId || readState.isFetching || readState.isPaused) return;
    setRecoveryContext(readContext);
    // Resolving the season naturally enables the correct availability Query after render.
    // Do not refetch the old disabled Query, whose season ID is still undefined.
    if (metadataRead) return seasons.refetch({ cancelRefetch: false });
    return availability.refetch({ cancelRefetch: false });
  };
  return { ...availability, readState, retryRead };
}
