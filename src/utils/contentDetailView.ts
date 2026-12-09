import type { ContentType } from "@/types/content";
import type { EpisodeProgressSource, LibraryListItem, WatchStatus } from "@/types/library";
import { createSeasonOffsetsByNumber, selectLibraryProgressSeasons, toAbsoluteEpisodeNumber, toSeasonRelativeEpisodeNumber } from "@/utils/episodeProgress";
import { WATCH_STATUS_LABEL } from "@/constants/status";
import { getHomeLayout } from "@/utils/homeLayout";
import { CONTENT_TYPE_LABELS } from "@/utils/libraryFilters";
import { PIN_LIST_OFFLINE_MESSAGE } from "@/utils/pinListReadState";

export const CONTENT_DETAIL_SIDE_WIDTH = 360;
export const EPISODE_PROGRESS_COMPLETED_COPY = {
  modeLabel: "완료로 표시됨",
  summary: "모든 화 시청 완료",
  hint: "완료 상태라 모든 화를 본 것으로 계산해요. 다시 보고 있다면 상태를 '보는 중'으로 바꾸면 진행 위치를 고칠 수 있어요."
} as const;
export const MANUAL_PROGRESS_COPY = {
  undo: "되돌리기",
  saveFailed: "시청 진행을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.",
  completedNotice: "완료 상태라 모든 화를 본 것으로 표시돼요. 상태를 '보는 중'으로 바꾸면 진행 위치를 정할 수 있어요.",
  resetTitle: "시청 진행 되돌리기",
  resetMessage: "직접 설정한 진행 위치를 지우고 에피소드 체크 기준으로 되돌릴까요?",
  resetConfirm: "되돌리기",
  reviewSaveFailed: "감상 기록을 저장하지 못했어요. 잠시 후 다시 시도해 주세요."
} as const;
export function manualProgressSavedToast(episodeNumber: number): string {
  return `${Math.max(0, Math.floor(episodeNumber))}화까지 봤음으로 표시했어요.`;
}
export function isEpisodeProgressCompletedMode(input: { statuses: readonly WatchStatus[]; totalEpisodes: number | null }): boolean {
  return input.statuses.includes("completed") && input.totalEpisodes !== null && input.totalEpisodes > 0;
}
export const PRIMARY_WATCH_STATUSES: readonly WatchStatus[] = ["wishlist", "watching", "dropped", "completed"];
export const SECONDARY_WATCH_STATUSES: readonly WatchStatus[] = ["recommended", "not_recommended"];
export interface ContentDetailLayout {
  gutter: number; contentWidth: number; gap: number; columns: 1 | 2;
  mainWidth: number; sideWidth: number; poster: { width: number; height: number };
}
export function getContentDetailLayout(width: number): ContentDetailLayout {
  const w = Number.isFinite(width) && width > 0 ? width : 375;
  const home = getHomeLayout(w);
  const columns = w >= 960 ? 2 : 1;
  const sideWidth = columns === 2 ? CONTENT_DETAIL_SIDE_WIDTH : home.contentWidth;
  return { gutter: home.gutter, contentWidth: home.contentWidth, gap: home.posterGap, columns,
    mainWidth: columns === 2 ? home.contentWidth - sideWidth - home.posterGap : home.contentWidth,
    sideWidth, poster: w < 600 ? { width: 96, height: 144 } : { width: 160, height: 240 } };
}
export function createContentDetailMetaItems(input: { contentType: ContentType; airDateLabel: string | null; episodeLabel: string | null }): string[] {
  return [CONTENT_TYPE_LABELS[input.contentType] ?? "기타", input.airDateLabel, input.episodeLabel].filter((item): item is string => Boolean(item));
}
export function pinListLabel(pinCount: number | null | undefined): string {
  return pinCount ? `핀 목록 ${pinCount.toLocaleString("ko-KR")}` : "핀 목록";
}
export interface WatchStatusOption { status: WatchStatus; label: string; selected: boolean }
export function createWatchStatusControlModel(selected: readonly WatchStatus[], inLibrary: boolean): { title: string; hint: string | null; primary: WatchStatusOption[]; secondary: WatchStatusOption[] } {
  const option = (status: WatchStatus): WatchStatusOption => ({ status, label: WATCH_STATUS_LABEL[status], selected: selected.includes(status) });
  return { title: inLibrary ? "내 상태" : "내 목록에 추가", hint: inLibrary ? null : "상태를 고르면 내 목록에 추가돼요.", primary: PRIMARY_WATCH_STATUSES.map(option), secondary: inLibrary ? SECONDARY_WATCH_STATUSES.map(option) : [] };
}
export type ContentDetailSection = "progress" | "watchCount" | "providers" | "review" | "overview" | "cast" | "danger";
export function contentDetailSections(input: { columns: 1 | 2; inLibrary: boolean; isSeries: boolean; hasCast: boolean; peopleEnabled: boolean }): { main: ContentDetailSection[]; side: ContentDetailSection[] } {
  const enabled = (section: ContentDetailSection) => {
    switch (section) {
      case "progress": return input.inLibrary && input.isSeries;
      case "watchCount": case "review": case "danger": return input.inLibrary;
      case "cast": return input.hasCast && input.peopleEnabled;
      default: return true;
    }
  };
  const main: ContentDetailSection[] = input.columns === 2 ? ["progress", "overview", "review", "cast"] : ["progress", "watchCount", "providers", "overview", "review", "cast", "danger"];
  const side: ContentDetailSection[] = input.columns === 2 ? ["providers", "watchCount", "danger"] : [];
  return { main: main.filter(enabled), side: side.filter(enabled) };
}

/** Keep only real API episode numbers: never synthesize missing intermediate rows. */
export function episodeChoiceNumbers(rows: readonly { episode_number: number }[]): number[] {
  return [...new Set(rows.map(row => row.episode_number).filter(n => Number.isInteger(n) && n > 0))]
    .sort((a, b) => a - b).slice(0, 200);
}

export function episodeChoiceSeasonNumber(
  selected: number | null, registered: number | null, seasons: readonly { season_number: number }[]
): number {
  return selected ?? (seasons.length === 1 ? seasons[0]!.season_number : registered ?? seasons[0]?.season_number ?? 1);
}

export const EPISODE_CHOICE_MAX = 200;
export type EpisodeChoiceMode =
  | { kind: "count"; numbers: number[] }
  | { kind: "released"; numbers: number[] }
  | { kind: "manual" };
export const EPISODE_CHOICE_MANUAL_COPY = "아직 화수 정보가 없어요. 본 회차를 직접 입력해 주세요.";

/** The same count boundary controls numbered choices and whether released rows are needed. */
export function needsReleasedEpisodeLookup(input: {
  seasonEpisodeCount: number | null | undefined;
  totalEpisodes: number | null;
}): boolean {
  const count = input.seasonEpisodeCount ?? input.totalEpisodes;
  return !(count !== null && Number.isInteger(count) && count >= 1 && count <= EPISODE_CHOICE_MAX);
}

export function resolveEpisodeChoiceMode(input: {
  seasonEpisodeCount: number | null | undefined;
  totalEpisodes: number | null;
  releasedEpisodes: readonly { episode_number: number }[];
}): EpisodeChoiceMode {
  if (!needsReleasedEpisodeLookup(input)) {
    const count = (input.seasonEpisodeCount ?? input.totalEpisodes) as number;
    return { kind: "count", numbers: Array.from({ length: count }, (_, i) => i + 1) };
  }
  const numbers = episodeChoiceNumbers(input.releasedEpisodes);
  return numbers.length > 0 ? { kind: "released", numbers } : { kind: "manual" };
}

export function episodeChoiceInfoText(input: {
  mode: EpisodeChoiceMode;
  totalEpisodes: number | null;
  isFetching: boolean;
  isError: boolean;
  isPending?: boolean;
  isPaused?: boolean;
}): string | null {
  if (input.mode.kind === "count") return null;
  if (input.isPaused) return PIN_LIST_OFFLINE_MESSAGE;
  if (input.isError) return input.mode.kind === "released"
    ? "공개 회차를 새로 불러오지 못했어요. 이전에 불러온 회차를 표시해요."
    : "공개 회차를 불러오지 못했어요.";
  if (input.mode.kind === "released") {
    return `공개된 회차 ${input.mode.numbers.length}개 · 최근 ${input.mode.numbers.at(-1)}화${input.totalEpisodes === null ? " · 총 화수 미정" : ""}`;
  }
  if (input.isFetching || input.isPending) return "공개된 회차를 확인하고 있어요.";
  return EPISODE_CHOICE_MANUAL_COPY;
}

export function episodeProgressHeader(input: {
  watchedThrough: number;
  draftEpisodeNumber: number;
  totalEpisodes: number | null;
  mode: EpisodeChoiceMode;
  hasSeasonSelector: boolean;
}): { summary: string; barMax: number | null; barNow: number } {
  const watchedThrough = Number.isFinite(input.watchedThrough) ? input.watchedThrough : 0;
  if (input.totalEpisodes !== null) {
    return {
      summary: `${watchedThrough} / ${input.totalEpisodes}화`,
      barMax: input.totalEpisodes,
      barNow: watchedThrough
    };
  }
  if (input.mode.kind === "released" && !input.hasSeasonSelector) {
    const latest = input.mode.numbers.at(-1);
    if (latest !== undefined) {
      const draftEpisodeNumber = Number.isFinite(input.draftEpisodeNumber)
        ? input.draftEpisodeNumber
        : watchedThrough;
      return {
        summary: `${draftEpisodeNumber} / 공개 ${latest}화`,
        barMax: latest,
        barNow: Math.min(draftEpisodeNumber, latest)
      };
    }
  }
  return {
    summary: `${watchedThrough}화까지 시청`,
    barMax: null,
    barNow: watchedThrough
  };
}

type ProgressDraftItem = Pick<LibraryListItem,
  "season_number" | "source_api" | "season_episode_counts" | "manual_watched_season_number" |
  "manual_watched_episode_number" | "progress_source" | "effective_watched_through"
>;

/** A season row edits local episode numbers while a whole-work row keeps its season picker. */
export function createEpisodeProgressDraft(item: ProgressDraftItem): { seasonNumber: number | null; episodeNumber: number } {
  const seasons = selectLibraryProgressSeasons(item, item.season_episode_counts);
  if (item.season_number !== null) {
    return {
      seasonNumber: seasons[0]?.season_number ?? item.season_number,
      episodeNumber: item.progress_source === "manual" || item.progress_source === "episode_progress"
        ? item.effective_watched_through
        : item.manual_watched_episode_number ?? 0
    };
  }
  const hasSeasonSelector = seasons.length > 1;
  if (item.manual_watched_episode_number !== null) {
    return {
      seasonNumber: hasSeasonSelector ? item.manual_watched_season_number : null,
      episodeNumber: item.manual_watched_episode_number
    };
  }
  if (item.progress_source === "episode_progress") {
    const relative = toSeasonRelativeEpisodeNumber(item.effective_watched_through, seasons);
    return { seasonNumber: hasSeasonSelector ? relative.seasonNumber : null, episodeNumber: relative.episodeNumber };
  }
  return { seasonNumber: hasSeasonSelector ? seasons[0]?.season_number ?? null : null, episodeNumber: 0 };
}

export function progressDraftWatchedThrough(
  item: Pick<LibraryListItem, "season_number" | "season_episode_counts">,
  progress: { seasonNumber: number | null; episodeNumber: number }
): number {
  return item.season_number !== null
    ? progress.episodeNumber
    : toAbsoluteEpisodeNumber(progress.seasonNumber, progress.episodeNumber, createSeasonOffsetsByNumber(item.season_episode_counts)) ?? 0;
}

/** A missing season total stays unknown; the series header is not a progress denominator. */
export function progressEpisodeCount(item: Pick<LibraryListItem, "episode_count"> | null | undefined, fallback: number | null): number | null {
  return item ? item.episode_count : fallback;
}

export const CONTENT_DETAIL_STATUS_COPY = {
  loading: "내 목록 등록 여부를 확인하고 있어요.",
  externalError: "내 목록 등록 여부를 확인하지 못했어요. 다시 불러온 뒤 추가해 주세요.",
  libraryError: "내 상태를 불러오지 못했어요. 다시 불러와 주세요."
} as const;

export type ContentDetailStatusSlot =
  | { kind: "control"; inLibrary: boolean }
  | { kind: "loading"; inLibrary: boolean }
  | { kind: "error"; message: string }
  | { kind: "none" };

/** Which status UI the content hero shows; same place and height while the library read is pending (docs/160 D-2). */
export function contentDetailStatusSlot(input: {
  isExternal: boolean;
  hasLibraryItem: boolean;
  libraryLoaded: boolean;
  libraryError: boolean;
}): ContentDetailStatusSlot {
  if (input.hasLibraryItem) return { kind: "control", inLibrary: true };
  if (input.libraryError) return { kind: "error", message: input.isExternal
    ? CONTENT_DETAIL_STATUS_COPY.externalError : CONTENT_DETAIL_STATUS_COPY.libraryError };
  if (!input.libraryLoaded) return { kind: "loading", inLibrary: !input.isExternal };
  if (input.isExternal) return { kind: "control", inLibrary: false };
  return { kind: "none" };
}

export type ContentDetailHeroLine = "show" | "reserve" | "none";

/** Hero lines keep their place until the provider detail settles on both routes, so the status buttons below never move (docs/161 D-2, docs/162 D-2). */
export function contentDetailHeroLines(input: {
  hasDetailTarget: boolean;
  detail: { hasData: boolean; isError: boolean; isPaused: boolean };
  genresCount: number;
  crewText: string;
}): { genres: ContentDetailHeroLine; crew: ContentDetailHeroLine } {
  const { detail } = input;
  const waiting = input.hasDetailTarget && !detail.hasData && !detail.isError && !detail.isPaused;
  const missing = waiting ? "reserve" : "none";
  return { genres: input.genresCount > 0 ? "show" : missing, crew: input.crewText.trim() ? "show" : missing };
}

export const CONTENT_DETAIL_WATCH_HOLD_MS = 1500;

/** A subscribed watch button may still appear, so the sections below keep waiting (docs/162 D-3). */
export function contentDetailWatchActionPending(input: {
  offline: boolean;
  subscriptionsLoading: boolean;
  subscribedCount: number;
  providersLoading: boolean;
}): boolean {
  return !input.offline && (input.subscriptionsLoading || (input.subscribedCount > 0 && input.providersLoading));
}

/** While the library read or a possible watch button is pending, the sections below wait as one skeleton; once shown they stay (docs/161 D-4, docs/162 D-3). */
export function contentDetailSectionsHeld(input: {
  slot: ContentDetailStatusSlot;
  libraryPaused: boolean;
  watchActionPending?: boolean;
  watchHoldExpired?: boolean;
  released?: boolean;
}): boolean {
  if (input.released) return false;
  if (input.slot.kind === "loading" && !input.libraryPaused) return true;
  return Boolean(input.watchActionPending && !input.watchHoldExpired);
}

export interface EpisodeProgressSaveState {
  statusLabel: string | null;
  saveDisabled: boolean;
}

/** The progress card compares the draft with its starting value; an untouched card claims no unsaved change (docs/162 D-5). */
export function episodeProgressSaveState(input: {
  progressSource: EpisodeProgressSource;
  hasManualValue: boolean;
  completedMode: boolean;
  initialDraft: { seasonNumber: number | null; episodeNumber: number };
  draft: { seasonNumber: number | null; episodeNumber: number };
  rawEmpty: boolean;
  blocked: boolean;
}): EpisodeProgressSaveState {
  const { progressSource, draft, initialDraft } = input;
  const same = draft.seasonNumber === initialDraft.seasonNumber && draft.episodeNumber === initialDraft.episodeNumber;
  const statusLabel = input.completedMode ? EPISODE_PROGRESS_COMPLETED_COPY.modeLabel
    : !same ? "저장 전"
    : progressSource === "manual" ? "직접 설정함"
    : progressSource === "episode_progress" ? "에피소드 체크 기준"
    : null;
  return {
    statusLabel,
    saveDisabled: input.blocked || input.rawEmpty || (same && (input.hasManualValue || progressSource === "episode_progress"))
  };
}
