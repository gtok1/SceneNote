import { supabase } from "@/lib/supabase";
import { getSessionUserId } from "@/services/sessionUser";
import { readAllRows } from "@/utils/batchedQuery";
import { runWithSaveDeadline } from "@/utils/saveDeadline";
import { isManualContentId, validateManualContentInput, type ManualContent, type ManualContentInput, type ManualWatchStatus } from "@/utils/manualContent";

const columns = "id,user_id,title,category,edition,status,watched_episode_count,created_at,updated_at";

async function assertOwner(owner: string) {
  const { userId, error } = await getSessionUserId();
  if (error || !owner || userId !== owner) throw new Error("계정이 바뀌었어요. 현재 계정에서 다시 시도해 주세요.");
}

export async function listManualContents(owner: string, signal: AbortSignal): Promise<ManualContent[]> {
  await assertOwner(owner);
  const { data, error } = await readAllRows((from, to) => supabase.from("user_manual_contents")
    .select(columns).eq("user_id", owner).order("created_at", { ascending: false }).order("id")
    .range(from, to).abortSignal(signal).retry(false), { rowKey: row => row.id });
  if (error) throw new Error("직접 등록 작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
  return data ?? [];
}

export async function getManualContent(owner: string, id: string, signal: AbortSignal): Promise<ManualContent | null> {
  if (!isManualContentId(id)) return null;
  await assertOwner(owner);
  const { data, error } = await supabase.from("user_manual_contents").select(columns)
    .eq("user_id", owner).eq("id", id).abortSignal(signal).retry(false).maybeSingle();
  if (error) throw new Error("작품을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.");
  return data;
}

export async function createManualContent(owner: string, input: ManualContentInput): Promise<string> {
  const invalid = validateManualContentInput(input);
  if (invalid) throw new Error(invalid);
  await assertOwner(owner);
  return runWithSaveDeadline(async signal => {
    // The DB checks expected_owner against auth.uid too, covering an auth switch after assertOwner.
    const { data, error } = await supabase.rpc("create_user_manual_content", {
      p_title: input.title, p_category: input.category, p_edition: input.edition, p_expected_owner: owner
    }).abortSignal(signal);
    if (error || !isManualContentId(data)) throw new Error("작품을 등록하지 못했어요. 입력은 유지했어요. 잠시 후 다시 시도해 주세요.");
    return data;
  });
}

export async function updateManualContent(owner: string, input: { id: string; status: ManualWatchStatus; watchedEpisodeCount: number | null }): Promise<ManualContent> {
  await assertOwner(owner);
  return runWithSaveDeadline(async signal => {
    const { data, error } = await supabase.from("user_manual_contents")
      .update({ status: input.status, watched_episode_count: input.watchedEpisodeCount })
      .eq("user_id", owner).eq("id", input.id).select(columns).abortSignal(signal).maybeSingle();
    if (error || !data) throw new Error("기록을 저장하지 못했어요. 입력은 유지했어요. 잠시 후 다시 시도해 주세요.");
    return data;
  });
}

export async function deleteManualContent(owner: string, id: string): Promise<void> {
  await assertOwner(owner);
  await runWithSaveDeadline(async signal => {
    const { data, error } = await supabase.from("user_manual_contents").delete()
      .eq("user_id", owner).eq("id", id).select("id").abortSignal(signal);
    // A previous successful delete may have lost its response. An error-free, owner-scoped
    // empty result also means the target is absent; do not trap a deliberate retry.
    if (error || !data || data.length > 1) throw new Error("작품을 삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
  });
}
