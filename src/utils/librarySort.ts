import type { LibraryListItem } from "@/types/library";
import type { DateSortOrder } from "./contentSort";

export type LibrarySortOrder = DateSortOrder | "recently_watched";
export const LIBRARY_RECENT_WATCHED_HELP = "회차를 시청 완료로 표시한 시각 기준이에요. 시각이 없는 작품은 뒤에 표시해요.";
export const LIBRARY_SORT_OPTIONS: readonly { label: string; value: LibrarySortOrder }[] = [
  { label: "최신순", value: "latest" },
  { label: "오래된순", value: "oldest" },
  { label: "최근 시청순", value: "recently_watched" }
];

/** Require an actual zoned timestamp; a year or calendar date must not invent an instant. */
export function parseLibraryWatchTime(value: string | null | undefined) {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d+))?(Z|[+-]\d{2}:\d{2})$/.exec(value ?? "");
  if (!match) return null;
  const year = Number(match[1]), month = Number(match[2]), day = Number(match[3]);
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > days[month - 1]! ||
      Number(match[4]) > 23 || Number(match[5]) > 59 || Number(match[6]) > 59) return null;
  const milliseconds = Date.parse(value!);
  return Number.isFinite(milliseconds) ? { milliseconds, fraction: Number("0." + (match[7] ?? "0")) } : null;
}

function compareTimes(a: ReturnType<typeof parseLibraryWatchTime>, b: ReturnType<typeof parseLibraryWatchTime>) {
  if (!a || !b) return Number(Boolean(b)) - Number(Boolean(a));
  // Date.parse truncates Postgres microseconds; compare the fractional seconds on an exact millisecond tie.
  return b.milliseconds - a.milliseconds || b.fraction - a.fraction;
}

/** Negative means a is newer; invalid/unknown timestamps sort after real viewing records. */
export function compareLibraryWatchTimes(a: string | null | undefined, b: string | null | undefined) {
  return compareTimes(parseLibraryWatchTime(a), parseLibraryWatchTime(b));
}

export function sortLibraryByWatchedAt<T extends Pick<LibraryListItem, "library_item_id" | "last_watched_event_at">>(items: readonly T[]): T[] {
  return items.map((item) => ({ item, time: parseLibraryWatchTime(item.last_watched_event_at) }))
    .sort((a, b) => compareTimes(a.time, b.time) || a.item.library_item_id.localeCompare(b.item.library_item_id))
    .map(({ item }) => item);
}
