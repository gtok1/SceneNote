import type { PinFormDraft } from "../atoms/pinFormAtom";

export const PIN_DRAFT_TTL = 24 * 60 * 60 * 1000;
export const PIN_DRAFT_LIMIT = 20;
export const PIN_DRAFT_JSON_LIMIT = 524288;
export interface PinDraftScope {
  owner: string;
  contentId: string;
  seasonId: string | null;
  episodeId: string | null;
  mode: "create" | "edit";
  pinId: string | null;
  baseline: string;
}
export interface RecoverablePinDraft {
  scope: PinDraftScope;
  draft: PinFormDraft;
  tagInput: string;
  requestId: string | null;
  updatedAt: number;
}
export interface PinDraftSession {
  version: 1;
  owner: string | null;
  records: Record<string, RecoverablePinDraft>;
}
const emotions = new Set(["excited", "moved", "funny", "sad", "surprised", "angry", "scared", "love", "boring", "none"]);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const object = (value: unknown): value is Record<string, unknown> => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value: unknown, limit: number): value is string => typeof value === "string" && value.length <= limit;
const id = (value: unknown): value is string => text(value, 128) && /^[a-zA-Z0-9_-]+$/.test(value);

export const emptyPinDraftSession = (owner: string | null): PinDraftSession => ({ version: 1, owner, records: {} });
export const pinDraftKey = (scope: PinDraftScope) => JSON.stringify([scope.owner, scope.contentId, scope.seasonId, scope.episodeId, scope.mode, scope.pinId]);

/** Compare exactly the saved edit baseline, independent of tag response order. */
export function pinDraftBaseline(draft: PinFormDraft, revision = ""): string {
  return JSON.stringify([revision, draft.timecodeDisplay, draft.timestamp_seconds, draft.memo, [...draft.tags].sort(), draft.emotion, draft.is_spoiler]);
}
export function hasPinRecoveryChanges(draft: PinFormDraft, initial: PinFormDraft, tagInput: string): boolean {
  return tagInput !== "" || pinDraftBaseline(draft) !== pinDraftBaseline(initial);
}

export function validPinDraftRecord(value: unknown, owner: string, now: number): value is RecoverablePinDraft {
  if (!object(value) || !object(value.scope) || !object(value.draft)) return false;
  const s = value.scope, d = value.draft;
  if (s.owner !== owner || !id(s.owner) || !id(s.contentId) || !(s.episodeId === null && s.seasonId === null || id(s.episodeId) && id(s.seasonId)) ||
      !(s.mode === "create" && s.pinId === null || s.mode === "edit" && id(s.pinId)) || !text(s.baseline, 4096)) return false;
  if (!text(d.timecodeDisplay, 1024) || !text(d.memo, 500) || !text(value.tagInput, 8192) ||
      !(d.timestamp_seconds === null || Number.isSafeInteger(d.timestamp_seconds) && Number(d.timestamp_seconds) >= 0) ||
      !Array.isArray(d.tags) || d.tags.length > 10 || d.tags.some(tag => !text(tag, 20)) ||
      typeof d.emotion !== "string" || !emotions.has(d.emotion) || typeof d.is_spoiler !== "boolean") return false;
  if (!(s.mode === "create" ? typeof value.requestId === "string" && uuid.test(value.requestId) : value.requestId === null)) return false;
  return typeof value.updatedAt === "number" && Number.isFinite(value.updatedAt) &&
    value.updatedAt <= now && now - value.updatedAt < PIN_DRAFT_TTL;
}

/** Reject untrusted storage without ever normalizing or saving its input. */
export function readPinDraftSession(raw: string | null, owner: string, now = Date.now()): PinDraftSession {
  const empty = emptyPinDraftSession(owner);
  if (!raw || raw.length > PIN_DRAFT_JSON_LIMIT) return empty;
  try {
    const data: unknown = JSON.parse(raw);
    if (!object(data) || data.version !== 1 || data.owner !== owner || !object(data.records)) return empty;
    const records = Object.entries(data.records)
      .filter((pair): pair is [string, RecoverablePinDraft] => validPinDraftRecord(pair[1], owner, now) && pair[0] === pinDraftKey(pair[1].scope))
      .sort((a, b) => b[1].updatedAt - a[1].updatedAt).slice(0, PIN_DRAFT_LIMIT);
    return { version: 1, owner, records: Object.fromEntries(records) };
  } catch { return empty; }
}

export function findPinDraft(session: PinDraftSession, scope: PinDraftScope, now = Date.now()): RecoverablePinDraft | null {
  const record = session.records[pinDraftKey(scope)];
  return session.owner === scope.owner && validPinDraftRecord(record, scope.owner, now) && record.scope.baseline === scope.baseline ? record : null;
}

export function putPinDraft(session: PinDraftSession, record: RecoverablePinDraft, now = Date.now()): PinDraftSession {
  if (session.owner !== record.scope.owner || !validPinDraftRecord(record, record.scope.owner, now)) return session;
  return readPinDraftSession(JSON.stringify({ ...session, records: { ...session.records, [pinDraftKey(record.scope)]: record } }), record.scope.owner, now);
}
export function removePinDraft(session: PinDraftSession, scope: PinDraftScope): PinDraftSession {
  if (session.owner !== scope.owner) return session;
  const records = { ...session.records };
  delete records[pinDraftKey(scope)];
  return { ...session, records };
}
