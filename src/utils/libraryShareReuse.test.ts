import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { test } from "node:test";

import type { LibraryShareFilters } from "@/types/libraryShare";

import { LIBRARY_SHARE_PREPARING_COPY, libraryShareResultMessage, pickReusableLibraryShare, type LibraryShareReuseCandidate } from "./libraryShareReuse";

test("160 T-17 chooses the newest unexpired exact ordered library share", () => {
  const filters = {
    statusFilter: "watching", contentTypeFilter: "anime", genreFilter: "", ratingFilter: "all",
    searchQuery: "", year: "", sortOrder: "latest"
  } satisfies LibraryShareFilters;
  const input = { title: "보는 중 · 애니메이션 공유", filters, libraryItemIds: ["a", "b", "c"] };
  const candidate: LibraryShareReuseCandidate = {
    id: "saved", title: input.title, filters, item_count: 3, library_item_ids: ["a", "b", "c"],
    created_at: "2026-12-01T00:00:00Z", expires_at: null
  };
  const now = new Date("2026-12-08T00:00:00Z");
  const newer = { ...candidate, id: "newer", created_at: "2026-12-05T00:00:00Z" };
  const future = { ...candidate, expires_at: "2027-01-01T00:00:00Z" };
  const extra = { ...candidate, filters: { ...filters, viewMode: "list" } };
  assert.equal(pickReusableLibraryShare([candidate], input, now), candidate);
  for (const row of [
    { ...candidate, library_item_ids: ["a", "c", "b"] },
    { ...candidate, filters: { ...filters, searchQuery: "x" } },
    { ...candidate, expires_at: "2026-12-01T00:00:00Z" },
    { ...candidate, library_item_ids: null },
    { ...candidate, filters: [] }, { ...candidate, filters: null },
    { ...candidate, title: "다른 제목" }, { ...candidate, item_count: 2 }
  ]) assert.equal(pickReusableLibraryShare([row], input, now), null);
  assert.equal(pickReusableLibraryShare([future], input, now), future);
  assert.equal(pickReusableLibraryShare([candidate, newer], input, now), newer);
  assert.equal(pickReusableLibraryShare([extra], input, now), extra);
});

const messageCases = [
    ["ready", "공유 링크를 생성했어요.", "같은 목록으로 만든 기존 링크를 찾았어요."],
    ["shared", "공유 앱으로 보낼 준비를 마쳤어요.", "같은 목록으로 만든 기존 링크를 공유 앱으로 보낼 준비를 마쳤어요."],
    ["copied", "공유 링크를 생성하고 클립보드에 복사했어요.", "같은 목록으로 만든 기존 링크를 클립보드에 복사했어요."],
    ["failed", "공유 링크를 만들었지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요.",
      "같은 목록으로 만든 기존 링크를 찾았지만 전달하지 못했어요. 링크를 복사해 다시 공유해 주세요."]
] as const;

test("160 T-18 delivery messages distinguish new and reused links", () => {
  for (const [stage, created, reused] of messageCases) {
    assert.equal(libraryShareResultMessage(stage, false), created);
    assert.equal(libraryShareResultMessage(stage, true), reused);
  }
});

test("161 T-4 uses the updated reused-link and preparation messages", () => {
  assert.equal(LIBRARY_SHARE_PREPARING_COPY, "공유 링크를 준비하고 있어요.");
  for (const [stage, created, reused] of messageCases) {
    assert.equal(libraryShareResultMessage(stage, false), created);
    assert.equal(libraryShareResultMessage(stage, true), reused);
  }
  const screen = readFileSync("app/(tabs)/library.tsx", "utf8");
  assert.doesNotMatch(screen, /공유 링크를 생성하고 있어요/);
  assert.match(screen, /LIBRARY_SHARE_PREPARING_COPY/);
});
