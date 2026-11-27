import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { PinFormDraft } from "../atoms/pinFormAtom";
import {
  PIN_DRAFT_JSON_LIMIT,
  PIN_DRAFT_LIMIT,
  PIN_DRAFT_TTL,
  emptyPinDraftSession,
  findPinDraft,
  hasPinRecoveryChanges,
  pinDraftBaseline,
  pinDraftKey,
  putPinDraft,
  readPinDraftSession,
  removePinDraft,
  validPinDraftRecord,
  type PinDraftScope,
  type RecoverablePinDraft
} from "./pinDraftRecovery";

const owner = "synthetic-owner-a";
const now = 2_000_000_000_000;
const requestId = "11111111-1111-4111-8111-111111111111";
const initial = (): PinFormDraft => ({
  timecodeDisplay: "", timestamp_seconds: null, memo: "", tags: [], emotion: "none", is_spoiler: false
});
const scope = (patch: Partial<PinDraftScope> = {}): PinDraftScope => ({
  owner, contentId: "synthetic-content-1", seasonId: "synthetic-season-2",
  episodeId: "synthetic-episode-3", mode: "create", pinId: null,
  baseline: pinDraftBaseline(initial()), ...patch
});
const record = (patch: Partial<RecoverablePinDraft> = {}): RecoverablePinDraft => ({
  scope: scope(),
  draft: { ...initial(), timecodeDisplay: "12:3x", memo: "저장하지 않은 합성 메모", tags: ["태그"], emotion: "moved", is_spoiler: true },
  tagInput: "입력 중인 태그, 아직 완성하지 않음", requestId, updatedAt: now - 1000,
  ...patch
});
const stored = (value: RecoverablePinDraft) => ({
  ...emptyPinDraftSession(owner), records: { [pinDraftKey(value.scope)]: value }
});
const read = (value: unknown, account = owner, at = now) => readPinDraftSession(JSON.stringify(value), account, at);

describe("105 recoverable pin draft policy", () => {
  it("round-trips raw invalid time, pending tag input and the original create request UUID", () => {
    const original = record();
    assert.equal(validPinDraftRecord(original, owner, now), true);
    const restored = findPinDraft(read(stored(original)), original.scope, now);
    assert.deepEqual(restored, original);
    assert.equal(restored?.draft.timecodeDisplay, "12:3x");
    assert.equal(restored?.tagInput, original.tagInput);
    assert.equal(restored?.requestId, requestId);
  });

  it("keeps movie scopes distinct from a real season and episode", () => {
    const episode = scope();
    const movie = scope({ seasonId: null, episodeId: null });
    assert.deepEqual(JSON.parse(pinDraftKey(episode)), [owner, episode.contentId, episode.seasonId, episode.episodeId, "create", null]);
    assert.notEqual(pinDraftKey(episode), pinDraftKey(movie));
    assert.equal(validPinDraftRecord(record({ scope: movie }), owner, now), true);
    assert.equal(validPinDraftRecord(record({ scope: scope({ seasonId: null }) }), owner, now), false);
    assert.equal(validPinDraftRecord(record({ scope: scope({ episodeId: null }) }), owner, now), false);
  });

  it("isolates account, work, actual season, actual episode, mode and edit pin identity", () => {
    const original = record();
    const session = stored(original);
    for (const patch of [
      { owner: "synthetic-owner-b" }, { contentId: "synthetic-content-2" },
      { seasonId: "synthetic-season-3" }, { episodeId: "synthetic-episode-4" },
      { mode: "edit" as const, pinId: "synthetic-pin-1" },
      { seasonId: null, episodeId: null }
    ]) assert.equal(findPinDraft(session, scope(patch), now), null);
    const edit = record({ scope: scope({ mode: "edit", pinId: "synthetic-pin-1" }), requestId: null });
    assert.equal(findPinDraft(stored(edit), { ...edit.scope, pinId: "synthetic-pin-2" }, now), null);
    assert.deepEqual(read(stored(original), "synthetic-owner-b"), emptyPinDraftSession("synthetic-owner-b"));
  });

  it("requires a matching saved edit baseline including its revision", () => {
    const saved = { ...initial(), timecodeDisplay: "14:32", timestamp_seconds: 872, memo: "기존 메모", tags: ["b", "a"] };
    assert.equal(pinDraftBaseline(saved, "revision-1"), pinDraftBaseline({ ...saved, tags: ["a", "b"] }, "revision-1"));
    assert.notEqual(pinDraftBaseline(saved, "revision-1"), pinDraftBaseline(saved, "revision-2"));
    const edit = record({ scope: scope({ mode: "edit", pinId: "synthetic-pin-1", baseline: pinDraftBaseline(saved, "revision-1") }), requestId: null });
    assert.deepEqual(findPinDraft(stored(edit), edit.scope, now), edit);
    assert.equal(findPinDraft(stored(edit), { ...edit.scope, baseline: pinDraftBaseline({ ...saved, memo: "새 저장값" }, "revision-1") }, now), null);
    assert.equal(findPinDraft(stored(edit), { ...edit.scope, baseline: pinDraftBaseline(saved, "revision-2") }, now), null);
  });

  it("detects meaningful raw draft changes and pending tags without treating tag order as a change", () => {
    const baseline = { ...initial(), tags: ["a", "b"] };
    assert.equal(hasPinRecoveryChanges({ ...baseline, tags: ["b", "a"] }, baseline, ""), false);
    assert.equal(hasPinRecoveryChanges(baseline, baseline, "태그 입력 중"), true);
    for (const patch of [{ timecodeDisplay: "12:3x" }, { memo: " " }, { timestamp_seconds: 0 },
      { tags: ["c"] }, { emotion: "sad" as const }, { is_spoiler: true }]) {
      assert.equal(hasPinRecoveryChanges({ ...baseline, ...patch }, baseline, ""), true);
    }
  });

  it("accepts an unexpired draft and rejects the exact TTL boundary, future or non-finite timestamps", () => {
    assert.equal(validPinDraftRecord(record({ updatedAt: now - PIN_DRAFT_TTL + 1 }), owner, now), true);
    for (const updatedAt of [now - PIN_DRAFT_TTL, now - PIN_DRAFT_TTL - 1, now + 1, -1, NaN, Infinity, -Infinity]) {
      assert.equal(validPinDraftRecord(record({ updatedAt }), owner, now), false);
    }
    assert.equal(findPinDraft(stored(record()), scope(), now + PIN_DRAFT_TTL), null);
  });

  it("rejects corrupt, unsupported-version, oversized and wrong-owner sessions", () => {
    for (const raw of [null, "", "{", "null", "[]", " ".repeat(PIN_DRAFT_JSON_LIMIT + 1)]) {
      assert.deepEqual(readPinDraftSession(raw, owner, now), emptyPinDraftSession(owner));
    }
    for (const value of [{}, { ...stored(record()), version: 2 }, { ...stored(record()), records: [] },
      { ...stored(record()), owner: "synthetic-owner-b" }]) {
      assert.deepEqual(read(value), emptyPinDraftSession(owner));
    }
  });

  it("rejects malicious scope identifiers and inconsistent create/edit identity", () => {
    for (const field of ["owner", "contentId", "seasonId", "episodeId"] as const) {
      for (const value of ["", "../other", "https://outside.invalid/", "//outside.invalid", "id?x=y", "a".repeat(129)]) {
        assert.equal(validPinDraftRecord(record({ scope: scope({ [field]: value }) }), owner, now), false);
      }
    }
    assert.equal(validPinDraftRecord(record({ scope: scope({ pinId: "synthetic-pin" }) }), owner, now), false);
    assert.equal(validPinDraftRecord(record({ scope: scope({ mode: "edit", pinId: null }), requestId: null }), owner, now), false);
    assert.equal(validPinDraftRecord(record({ scope: scope({ baseline: "a".repeat(4097) }) }), owner, now), false);
  });

  it("requires a valid stable create UUID and no create request UUID for edit mode", () => {
    for (const id of [null, "", "https://outside.invalid/", "not-a-uuid", "11111111-1111-4111-7111-111111111111"]) {
      assert.equal(validPinDraftRecord(record({ requestId: id }), owner, now), false);
    }
    assert.equal(validPinDraftRecord(record({ scope: scope({ mode: "edit", pinId: "synthetic-pin" }), requestId }), owner, now), false);
    assert.equal(validPinDraftRecord(record({ scope: scope({ mode: "edit", pinId: "synthetic-pin" }), requestId: null }), owner, now), true);
  });

  it("validates bounded raw fields and saved seconds without normalizing incomplete input", () => {
    for (const patch of [{ timecodeDisplay: "a".repeat(1025) }, { memo: "a".repeat(501) },
      { tags: Array.from({ length: 11 }, () => "tag") }, { tags: ["a".repeat(21)] },
      { timestamp_seconds: -1 }, { timestamp_seconds: 1.5 }, { timestamp_seconds: NaN },
      { timestamp_seconds: Infinity }, { timestamp_seconds: Number.MAX_SAFE_INTEGER + 1 }]) {
      assert.equal(validPinDraftRecord(record({ draft: { ...initial(), ...patch } }), owner, now), false);
    }
    assert.equal(validPinDraftRecord(record({ tagInput: "a".repeat(8193) }), owner, now), false);
    assert.equal(validPinDraftRecord({ ...record(), draft: { ...initial(), emotion: "unknown" } }, owner, now), false);
    assert.equal(validPinDraftRecord({ ...record(), draft: { ...initial(), is_spoiler: "true" } }, owner, now), false);
  });

  it("ignores expired and mismatched-key records without losing a valid sibling", () => {
    const valid = record();
    const expired = record({ scope: scope({ contentId: "expired-content" }), updatedAt: now - PIN_DRAFT_TTL });
    const restored = read({ ...emptyPinDraftSession(owner), records: {
      [pinDraftKey(valid.scope)]: valid,
      [pinDraftKey(expired.scope)]: expired,
      "__proto__": valid,
      "wrong-key": record({ scope: scope({ contentId: "other-content" }) })
    } });
    assert.deepEqual(restored, stored(valid));
  });

  it("keeps only the twenty newest valid records, independent of insertion order", () => {
    const records = Array.from({ length: PIN_DRAFT_LIMIT + 3 }, (_, i) => record({
      scope: scope({ contentId: "synthetic-content-" + i }), updatedAt: now - i
    }));
    const restored = read({ ...emptyPinDraftSession(owner), records: Object.fromEntries(records.reverse().map(r => [pinDraftKey(r.scope), r])) });
    assert.equal(Object.keys(restored.records).length, PIN_DRAFT_LIMIT);
    assert.ok(findPinDraft(restored, scope({ contentId: "synthetic-content-0" }), now));
    assert.equal(findPinDraft(restored, scope({ contentId: "synthetic-content-22" }), now), null);
  });

  it("put replaces only the same scope and retains its create request UUID", () => {
    const first = record();
    const other = record({ scope: scope({ episodeId: "synthetic-episode-4" }) });
    const original = putPinDraft(emptyPinDraftSession(owner), first, now);
    const both = putPinDraft(original, other, now);
    const edited = { ...first, draft: { ...first.draft, memo: "다시 입력한 메모" }, updatedAt: now };
    const updated = putPinDraft(both, edited, now);
    assert.equal(Object.keys(updated.records).length, 2);
    assert.equal(findPinDraft(updated, first.scope, now)?.requestId, requestId);
    assert.equal(findPinDraft(updated, first.scope, now)?.draft.memo, "다시 입력한 메모");
    assert.equal(findPinDraft(original, first.scope, now)?.draft.memo, first.draft.memo);
    assert.deepEqual(putPinDraft(original, record({ scope: scope({ owner: "synthetic-owner-b" }) }), now), original);
    assert.deepEqual(putPinDraft(original, record({ updatedAt: now + 1 }), now), original);
  });

  it("remove clears only the explicit scope and cannot remove another account's draft", () => {
    const first = record();
    const other = record({ scope: scope({ episodeId: "synthetic-episode-4" }) });
    const both = putPinDraft(stored(first), other, now);
    const removed = removePinDraft(both, first.scope);
    assert.equal(findPinDraft(removed, first.scope, now), null);
    assert.deepEqual(findPinDraft(removed, other.scope, now), other);
    assert.deepEqual(removePinDraft(both, { ...first.scope, owner: "synthetic-owner-b" }), both);
    assert.ok(findPinDraft(both, first.scope, now));
  });
});
