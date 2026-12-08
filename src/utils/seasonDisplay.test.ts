import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { withLibrarySearchTitles } from "./librarySearchTitles";
import {
  createLibraryCardDisplay, createLibraryDisplayTitle, createLibraryRegistrationLabel,
  createSeasonDisplayTitle, withLibraryRegistrationLabels
} from "./seasonDisplay";

describe("createSeasonDisplayTitle", () => {
  it("synthesizes a season title when the stored season name is a generic placeholder", () => {
    assert.equal(createSeasonDisplayTitle("VIVANT", 2, "시즌 2"), "VIVANT 시즌 2");
  });

  it("synthesizes when the season has no stored name at all", () => {
    assert.equal(createSeasonDisplayTitle("VIVANT", 2, null), "VIVANT 시즌 2");
  });

  it("prefers a meaningful stored season name", () => {
    assert.equal(createSeasonDisplayTitle("어떤 작품", 2, "별의 계승자"), "별의 계승자");
  });

  it("returns the base title unchanged when there is no season number (whole-work row)", () => {
    assert.equal(createSeasonDisplayTitle("VIVANT", null, "시즌 2"), "VIVANT");
  });

  it("does not append another season to an existing Korean or English season title", () => {
    for (const title of ["시리즈 시즌 3", "시리즈 3기", "Series Season 3", "Series 3rd Season"]) {
      assert.equal(createSeasonDisplayTitle(title, 3, null), title);
      assert.equal(createSeasonDisplayTitle(title, 3, "Season 3"), title);
    }
  });

  it("preserves part and special titles without inventing another release unit", () => {
    for (const title of ["Series Season 3 Part 2", "시리즈 3기 파트 2", "Series Part 2", "Series OVA", "시리즈 특별편"]) {
      assert.equal(createSeasonDisplayTitle(title, 3, null), title);
    }
  });

  it("keeps an official display season distinct from the raw registration season", () => {
    assert.equal(createSeasonDisplayTitle("시리즈 2기", 3, null), "시리즈 2기");
    assert.equal(createSeasonDisplayTitle("기동신세기 건담 X", null, null), "기동신세기 건담 X");
  });
});

describe("library registration labels", () => {
  it("distinguishes whole-work and season registrations by their saved provider", () => {
    const tmdb = { content_type: "anime" as const, source_api: "tmdb" as const, season_number: null, title_primary: "시리즈", title_original: null };
    assert.equal(createLibraryRegistrationLabel(tmdb), "작품 전체 · TMDB");
    assert.equal(createLibraryRegistrationLabel({ ...tmdb, season_number: 2 }), "시즌 2 · TMDB");
    assert.equal(createLibraryRegistrationLabel({ ...tmdb, source_api: "anilist" }), "AniList");
    assert.equal(createLibraryRegistrationLabel({ ...tmdb, source_api: "manual" }), "작품 전체 · 직접 등록");
  });

  it("omits the scope line for films", () => {
    for (const source_api of ["tmdb", "anilist", "manual"] as const) {
      assert.equal(createLibraryRegistrationLabel({ content_type: "movie", source_api, season_number: null }), null);
    }
  });

  it("keeps equally titled registrations distinguishable in accessible card names", () => {
    const item = { title_primary: "시리즈" };
    assert.equal(createLibraryCardDisplay({ ...item, registration_label: "작품 전체 · TMDB" }).accessibilityTitle, "시리즈, 작품 전체 · TMDB");
    assert.equal(createLibraryCardDisplay({ ...item, registration_label: "AniList" }).accessibilityTitle, "시리즈, AniList");
    assert.deepEqual(createLibraryCardDisplay(item), {
      title: "시리즈", registrationLabel: null, accessibilityTitle: "시리즈"
    });
  });
});

const onePunchMan = {
  title_primary: "원펀맨", title_original: "ワンパンマン", content_type: "anime", source_api: "tmdb",
  source_id: "63926", season_number: null
} as const;

const rawRegistrations = [
  { ...onePunchMan, library_item_id: "whole" },
  { ...onePunchMan, library_item_id: "season-2", season_number: 2 },
  { ...onePunchMan, library_item_id: "first", source_api: "anilist", source_id: "21087" },
  { ...onePunchMan, library_item_id: "third", source_api: "anilist", source_id: "153800", season_number: 3,
    title_primary: "One-Punch Man Season 3", title_original: "ワンパンマン３" },
  { library_item_id: "glory", content_type: "kdrama", source_api: "tmdb", season_number: null, title_primary: "더 글로리", title_original: "더 글로리" },
  { library_item_id: "parasite", content_type: "movie", source_api: "tmdb", season_number: null, title_primary: "기생충", title_original: null },
  { library_item_id: "series-2", content_type: "anime", source_api: "anilist", season_number: 3, title_primary: "시리즈 2기", title_original: null },
  { library_item_id: "series", content_type: "anime", source_api: "anilist", season_number: null, title_primary: "시리즈", title_original: null }
] as const;

it("155 T-1 shows AniList's official release unit and keeps provider-specific scope labels", () => {
  const cases = [
    ["tmdb", "원펀맨", null, null, "작품 전체 · TMDB"],
    ["tmdb", "원펀맨", null, 2, "시즌 2 · TMDB"],
    ["tvmaze", "Series", null, null, "작품 전체 · TVmaze"],
    ["manual", "시리즈", null, 1, "시즌 1 · 직접 등록"],
    ["anilist", "One-Punch Man Season 3", "ワンパンマン３", 3, "3기 · AniList"],
    ["anilist", "원펀맨", "ワンパンマン", null, "AniList"],
    ["anilist", "시리즈 2기", null, 3, "2기 · AniList"],
    ["anilist", "원펀맨 3기", null, 1, "3기 · AniList"],
    ["anilist", "One Punch Man Season 3 Part 2", null, 3, "3기 파트 2 · AniList"],
    ["kitsu", "Series", null, 2, "Kitsu"]
  ] as const;
  assert.deepEqual(
    cases.map(([source_api, title_primary, title_original, season_number]) =>
      createLibraryRegistrationLabel({ content_type: "anime", source_api, title_primary, title_original, season_number })),
    cases.map(([, , , , label]) => label)
  );
  for (const source_api of ["tmdb", "anilist", "manual"] as const) {
    assert.equal(createLibraryRegistrationLabel({ ...onePunchMan, content_type: "movie", source_api }), null);
  }
});

it("155 T-2 uses the service's display title unchanged on the library card", () => {
  for (const [source_api, title_primary, season_number, seasonName, expected] of [
    ["tmdb", "어떤 작품", 2, "별의 계승자", "별의 계승자"],
    ["tmdb", "진격의 거인", 4, "The Final Season", "The Final Season"],
    ["tmdb", "VIVANT", 2, "시즌 2", "VIVANT 시즌 2"],
    ["tmdb", "원펀맨 2기", 2, null, "원펀맨 2기"],
    ["tmdb", "원펀맨", null, null, "원펀맨"],
    ["anilist", "Kaguya-sama: Love is War - Ultra Romantic", 3, null, "Kaguya-sama: Love is War - Ultra Romantic"],
    ["anilist", "Series", 1, null, "Series"],
    ["kitsu", "Series", 2, null, "Series"]
  ] as const) {
    const item = { ...onePunchMan, source_api, title_primary, title_original: null, season_number };
    const title = createLibraryDisplayTitle(item, seasonName);
    assert.equal(title, expected);
    const registration_label = createLibraryRegistrationLabel(item);
    const card = createLibraryCardDisplay({ ...item, title_primary: title, registration_label });
    assert.equal(card.title, expected);
    assert.equal(card.registrationLabel, registration_label);
  }
});

it("155 T-3 labels the full library before filtering, preserving every registration and its aliases", () => {
  const original = structuredClone(rawRegistrations);
  const enriched = withLibrarySearchTitles(rawRegistrations);
  const beforeLabels = structuredClone(enriched);
  const labels = ["작품 전체 · TMDB", "시즌 2 · TMDB", "AniList", "3기 · AniList", null, null, "2기 · AniList", "AniList"];
  const result = withLibraryRegistrationLabels(enriched);
  assert.deepEqual(result, beforeLabels.map((row, index) => ({ ...row, registration_label: labels[index] })));
  assert.deepEqual(enriched, beforeLabels);
  assert.deepEqual(rawRegistrations, original);
  const selected = result.filter(row => row.library_item_id === "third");
  assert.deepEqual(selected.map(row => createLibraryCardDisplay(row).registrationLabel), ["3기 · AniList"]);
});

it("155 T-4 groups only non-film rows sharing a title key of at least two characters", () => {
  const kingdom = { ...onePunchMan, title_primary: "킹덤", title_original: null, content_type: "kdrama" } as const;
  assert.deepEqual(withLibraryRegistrationLabels([kingdom, { ...kingdom, content_type: "movie" }])
    .map(row => row.registration_label), [null, null]);
  assert.deepEqual(withLibraryRegistrationLabels([kingdom, { ...kingdom, source_api: "anilist", content_type: "anime" }])
    .map(row => row.registration_label), ["작품 전체 · TMDB", "AniList"]);
  const short = { ...kingdom, title_primary: "봄" };
  assert.deepEqual(withLibraryRegistrationLabels([short, { ...short, season_number: 2 }])
    .map(row => row.registration_label), [null, null]);
  assert.deepEqual(withLibraryRegistrationLabels(rawRegistrations).map(row => row.registration_label),
    ["작품 전체 · TMDB", "시즌 2 · TMDB", "AniList", null, null, null, "2기 · AniList", "AniList"]);
});
