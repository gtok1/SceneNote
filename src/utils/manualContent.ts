/** Private user-entered works are deliberately separate from provider metadata. */
export type ManualCategory = "anime" | "drama";
export type ManualWatchStatus = "wishlist" | "watching" | "completed" | "dropped";
export interface ManualContentInput { title: string; category: ManualCategory; edition: string }
export type ManualContentDraft = Omit<ManualContentInput, "category"> & { category: ManualCategory | null };
export interface ManualContentValidationIssue { field: "title" | "category" | "edition"; message: string }
export interface ManualContent extends ManualContentInput {
  id: string;
  user_id: string;
  status: ManualWatchStatus;
  watched_episode_count: number | null;
  created_at: string;
  updated_at: string;
}
export const MANUAL_CATEGORY_OPTIONS = [
  { value: "anime", label: "애니" }, { value: "drama", label: "드라마" }
] as const;
export const MANUAL_STATUS_OPTIONS = [
  { value: "wishlist", label: "보고 싶음" }, { value: "watching", label: "보는 중" },
  { value: "completed", label: "완료" }, { value: "dropped", label: "보류" }
] as const;

export function validateManualContentInput(input: ManualContentInput): string | null {
  return getManualContentValidationIssue(input)?.message ?? null;
}

export function getManualContentValidationIssue(input: ManualContentDraft): ManualContentValidationIssue | null {
  if (!input.title.trim()) return { field: "title", message: "작품 제목을 입력해 주세요." };
  if (Array.from(input.title).length > 200) return { field: "title", message: "작품 제목은 200자 이내로 입력해 주세요." };
  if (!MANUAL_CATEGORY_OPTIONS.some(option => option.value === input.category)) return { field: "category", message: "애니 또는 드라마를 선택해 주세요." };
  if (Array.from(input.edition).length > 80) return { field: "edition", message: "구분 정보는 80자 이내로 입력해 주세요." };
  return null;
}

export function parseManualEpisodeCount(raw: string): { value: number | null; error: string | null } {
  const text = raw.trim();
  if (!text) return { value: null, error: null };
  if (!/^\d{1,4}$/.test(text)) return { value: null, error: "시청 회차 수는 0~9999의 정수로 입력해 주세요." };
  return { value: Number(text), error: null };
}

export function isManualContentId(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function filterManualContents(items: readonly ManualContent[], query: string): ManualContent[] {
  const keyword = query.trim().toLocaleLowerCase("ko-KR");
  return items.filter(item => !keyword || `${item.title} ${item.edition}`.toLocaleLowerCase("ko-KR").includes(keyword));
}

export type ManualProgressDraft = { status: ManualWatchStatus; count: string };

export function createManualProgressSnapshot(
  item: Pick<ManualContent, "status" | "watched_episode_count">
): ManualProgressDraft {
  return {
    status: item.status,
    count: item.watched_episode_count === null ? "" : String(item.watched_episode_count)
  };
}

export function rebaseManualProgressDraft(
  current: ManualProgressDraft,
  previousBaseline: ManualProgressDraft,
  nextBaseline: ManualProgressDraft
): ManualProgressDraft {
  return {
    status: current.status === previousBaseline.status ? nextBaseline.status : current.status,
    count: current.count === previousBaseline.count ? nextBaseline.count : current.count
  };
}
