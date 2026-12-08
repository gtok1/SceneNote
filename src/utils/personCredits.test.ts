import assert from "node:assert/strict";
import test from "node:test";

import type { LibraryListItem } from "@/types/library";
import type { PersonCredit } from "@/types/people";
import {
  createPersonCreditKey,
  dedupeValidPersonCredits,
  getPersonWorkStatus,
  matchesPersonCreditQuery,
  parsePersonCreditFilter,
  personLibraryAddOutcome
} from "./personCredits";

const credit: PersonCredit = {
  external_source: "tmdb",
  external_id: "42",
  title: "작품",
  original_title: "Work",
  poster_url: null,
  content_type: "movie",
  air_year: 2025,
  air_date: "2025-01-01",
  role: "주연"
};

test("인물 작품활동은 제공처·매체별 외부 작품 ID 기준으로 한 번만 집계한다", () => {
  const duplicate = { ...credit, role: "특별출연" };
  const invalid = { ...credit, external_id: "", title: "삭제된 작품" };

  assert.deepEqual(dedupeValidPersonCredits([credit, duplicate, invalid]), [credit]);
  assert.equal(createPersonCreditKey(credit), "tmdb:movie:42");
});

test("같은 TMDB 숫자의 영화와 TV 출연작을 각각 보존한다", () => {
  const tv: PersonCredit = { ...credit, content_type: "kdrama", title: "동일 번호의 TV 작품" };
  assert.deepEqual(dedupeValidPersonCredits([credit, tv]), [credit, tv]);
});

test("같은 TMDB 숫자라도 영화와 TV 출연작 키는 다르다", () => {
  assert.notEqual(createPersonCreditKey(credit), createPersonCreditKey({ ...credit, content_type: "kdrama" }));
});

test("TV 분류가 한국·일본 드라마 또는 애니로 달라져도 같은 TV ID 키를 유지한다", () => {
  for (const content_type of ["kdrama", "jdrama", "anime", "other"] as const) {
    assert.equal(createPersonCreditKey({ ...credit, content_type }), "tmdb:tv:42");
  }
  const korean: PersonCredit = { ...credit, content_type: "kdrama" };
  assert.deepEqual(dedupeValidPersonCredits([korean, { ...korean, content_type: "jdrama" }]), [korean]);
});

test("AniList는 전역 작품 ID를 사용하고 TMDB 매체 공간과 섞이지 않는다", () => {
  const anime: PersonCredit = { ...credit, external_source: "anilist", content_type: "anime" };
  assert.equal(createPersonCreditKey(anime), "anilist:42");
  assert.equal(createPersonCreditKey({ ...anime, content_type: "movie" }), "anilist:42");
  assert.deepEqual(dedupeValidPersonCredits([credit, anime]), [credit, anime]);
});

test("복수 상태에서는 감상 완료 상태를 우선 표시한다", () => {
  const item = {
    statuses: ["wishlist", "completed"]
  } as LibraryListItem;

  assert.equal(getPersonWorkStatus(item), "completed");
  assert.equal(getPersonWorkStatus(undefined), null);
});

test("보고 싶음을 요청해도 기존 완료 행 응답이면 완료·기존 행으로 해석한다", () => {
  const requestedStatus = "wishlist";
  const result = personLibraryAddOutcome({ status: "completed", statuses: ["completed"], already_exists: true });
  assert.deepEqual(result, { status: "completed", alreadyExists: true });
  assert.notEqual(result.status, requestedStatus);
});

test("신규 등록도 실제 응답 상태를 사용한다", () => {
  assert.deepEqual(personLibraryAddOutcome({ status: "watching", statuses: ["watching"] }), {
    status: "watching", alreadyExists: false
  });
});

test("응답의 복수 상태는 기존 완료·보는 중·보고 싶음 우선순위를 유지한다", () => {
  assert.equal(personLibraryAddOutcome({ status: "wishlist", statuses: ["wishlist", "watching", "completed"] }).status, "completed");
  assert.equal(personLibraryAddOutcome({ status: "wishlist", statuses: ["recommended", "watching", "wishlist"] }).status, "watching");
  assert.equal(personLibraryAddOutcome({ status: "recommended", statuses: ["recommended", "wishlist"] }).status, "wishlist");
});

test("statuses가 빠지거나 빈 배열이면 응답의 단일 status를 사용한다", () => {
  for (const status of ["completed", "watching", "wishlist"] as const) {
    assert.equal(personLibraryAddOutcome({ status }).status, status);
    assert.equal(personLibraryAddOutcome({ status, statuses: [] }).status, status);
  }
});

test("보조 플래그만 있는 기존 행의 보고 싶음 표시 정책을 보존한다", () => {
  assert.equal(getPersonWorkStatus({ statuses: ["recommended", "not_recommended"] }), "wishlist");
  assert.deepEqual(personLibraryAddOutcome({ status: "recommended", statuses: ["recommended", "not_recommended"], already_exists: true }), {
    status: "wishlist", alreadyExists: true
  });
  assert.equal(personLibraryAddOutcome({ status: "dropped", statuses: ["dropped"] }).status, "wishlist");
});

test("이미 등록됨은 boolean true만 인정하고 누락·다른 타입을 추정하지 않는다", () => {
  for (const already_exists of [undefined, null, false, "true", 1, {}]) {
    assert.equal(personLibraryAddOutcome({ status: "completed", already_exists }).alreadyExists, false);
  }
  assert.equal(personLibraryAddOutcome({ status: "completed", already_exists: true }).alreadyExists, true);
});

test("서버 응답 상태 배열은 변경하지 않는다", () => {
  const response = { status: "watching" as const, statuses: ["watching", "wishlist"] as LibraryListItem["statuses"], already_exists: true };
  const before = structuredClone(response);
  assert.deepEqual(personLibraryAddOutcome(response), { status: "watching", alreadyExists: true });
  assert.deepEqual(response, before);
});

test("작품활동 필터 query parameter를 안전하게 해석한다", () => {
  assert.equal(parsePersonCreditFilter("watched"), "watched");
  assert.equal(parsePersonCreditFilter(["library", "all"]), "library");
  assert.equal(parsePersonCreditFilter("unknown"), "all");
});

test("빈 검색어는 모든 작품을 통과시킨다", () => {
  assert.equal(matchesPersonCreditQuery(credit, ""), true);
  assert.equal(matchesPersonCreditQuery(credit, "   "), true);
});

test("제목·원제·배역명 어느 쪽으로도 대소문자·공백 무관하게 검색된다", () => {
  assert.equal(matchesPersonCreditQuery(credit, "작품"), true);
  assert.equal(matchesPersonCreditQuery(credit, "WORK"), true);
  assert.equal(matchesPersonCreditQuery(credit, "  work  "), true);
  assert.equal(matchesPersonCreditQuery(credit, "주연"), true);
});

test("일치하지 않는 검색어는 걸러낸다", () => {
  assert.equal(matchesPersonCreditQuery(credit, "무관한작품"), false);
});

test("원제나 배역명이 없어도 오류 없이 처리한다", () => {
  const noExtras = { ...credit, original_title: null, role: null };
  assert.equal(matchesPersonCreditQuery(noExtras, "작품"), true);
  assert.equal(matchesPersonCreditQuery(noExtras, "work"), false);
});

test("158 T-11 names a credit with its distinct original title, metadata, role and status", async () => {
  const { personCreditLinkLabel } = await import("./personCredits");
  const creditLink = { title: "닥터X", originalTitle: "Doctor X", meta: "2026.10 · 한국 드라마", role: "Jeong Hee-sook", statusLabel: "봤어요" };
  assert.equal(personCreditLinkLabel(creditLink), "닥터X, Doctor X, 2026.10 · 한국 드라마, 역할 Jeong Hee-sook, 봤어요");
  assert.equal(personCreditLinkLabel({ ...creditLink, originalTitle: creditLink.title, role: null, statusLabel: null }), "닥터X, 2026.10 · 한국 드라마");
});
