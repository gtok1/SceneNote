import assert from "node:assert/strict";
import { describe, it } from "node:test";

import type { CrewMember } from "@/types/content";
import type { LibraryListItem } from "@/types/library";
import * as libraryFilters from "./libraryFilters";
import { withLibrarySearchTitles } from "./librarySearchTitles";

import {
  filterLibraryItems,
  parseGenreFilters,
  serializeGenreFilters,
  type LibraryFilterState
} from "./libraryFilters";

const baseFilters: LibraryFilterState = {
  statusFilter: "all",
  contentTypeFilter: "all",
  genreFilter: "all",
  ratingFilter: "all",
  searchQuery: "",
  year: "",
  sortOrder: "latest"
};

it("154 T3 finds all four saved scopes while preserving the whole-series and season registrations", () => {
  const original = [
    { ...item("whole", "anime", []), source_api: "tmdb" as const,
      title_primary: "원펀맨", title_original: "ワンパンマン", episode_count: 36, air_year: 2015 },
    { ...item("second", "anime", []), source_api: "tmdb" as const, content_id: "whole",
      title_primary: "원펀맨", title_original: "ワンパンマン", season_number: 2, episode_count: 12, air_year: 2019 },
    { ...item("first", "anime", []), source_api: "anilist" as const,
      title_primary: "원펀맨", title_original: "ワンパンマン", episode_count: 12, air_year: 2015 },
    { ...item("third", "anime", []), source_api: "anilist" as const,
      title_primary: "One-Punch Man Season 3", title_original: "ワンパンマン３", season_number: 3, episode_count: 12, air_year: 2025 }
  ];
  const entries = withLibrarySearchTitles(original);
  for (const searchQuery of ["원펀맨", "원 펀맨"]) {
    const result = filterLibraryItems(entries, { ...baseFilters, searchQuery });
    assert.deepEqual(new Set(result.map(entry => entry.library_item_id)), new Set(original.map(entry => entry.library_item_id)));
    assert.equal(result.length, 4);
  }
  assert.deepEqual(entries.map(entry => [entry.content_id, entry.season_number, entry.episode_count]),
    original.map(entry => [entry.content_id, entry.season_number, entry.episode_count]));
});

it("154 T4 searches sequel aliases after status selection and keeps each row's own year and genre", () => {
  const entries = withLibrarySearchTitles([
    { ...item("whole", "anime", ["액션"]), source_api: "tmdb" as const,
      title_primary: "원펀맨", title_original: "ワンパンマン", statuses: ["completed" as const], air_year: 2015 },
    { ...item("third", "anime", ["코미디"]), source_api: "anilist" as const,
      title_primary: "One-Punch Man Season 3", title_original: "ワンパンマン３",
      season_number: 3, statuses: ["wishlist" as const], air_year: 2025 }
  ]);
  const selected = libraryFilters.filterLibraryItemsByStatus(entries, "wishlist");
  for (const searchQuery of ["원펀맨", "원 펀 맨", "원펀맨3기"]) {
    assert.deepEqual(filterLibraryItems(selected, { ...baseFilters, searchQuery, year: "2025", genreFilter: "코미디" })
      .map(entry => entry.content_id), ["third"]);
  }
  assert.deepEqual(filterLibraryItems(selected, { ...baseFilters, searchQuery: "원펀맨", year: "2015" }), []);
  assert.deepEqual(filterLibraryItems(selected, { ...baseFilters, searchQuery: "원펀맨", genreFilter: "액션" }), []);
  assert.deepEqual(filterLibraryItems(selected, { ...baseFilters, searchQuery: "원펀맨", contentTypeFilter: "movie" }), []);
  assert.deepEqual(filterLibraryItems(selected, { ...baseFilters, searchQuery: "원펀맨", ratingFilter: 8 }), []);
});

it("154 T6 searches stored aliases with whitespace normalization without joining separate aliases", () => {
  const entries = [{ ...item("alias", "anime", []), search_titles: ["원펀맨 3기", "다른", "별칭"] }];
  assert.deepEqual(filterLibraryItems(entries, { ...baseFilters, searchQuery: "원 펀맨3기" }).map(entry => entry.content_id), ["alias"]);
  assert.deepEqual(filterLibraryItems(entries, { ...baseFilters, searchQuery: "다른별칭" }), []);
});

describe("library filters", () => {
  for (const searchQuery of ["감정스킬로", "감정 스킬로", "감 정스킬로", "감정스", "  감정\t스킬로　 "]) {
    it(`finds a spaced title with query ${JSON.stringify(searchQuery)}`, () => {
      const anime = { ...item("appraisal", "anime", []), title_primary: "전생 귀족, 감정 스킬로 성공하다 3기" };
      const result = filterLibraryItems([anime, item("unrelated", "anime", [])], { ...baseFilters, searchQuery });
      assert.deepEqual(result.map((entry) => entry.content_id), ["appraisal"]);
    });
  }

  it("ignores whitespace in original titles, crew and cast while preserving case-insensitive search", () => {
    const entries = [
      { ...item("original", "anime", []), title_original: "The First Slam Dunk" },
      { ...item("crew", "movie", []), crew: [crewMember(1, "봉 준호")] },
      { ...item("cast", "movie", []), cast: [{ id: 2, name: "김 태리", original_name: "Kim Tae Ri", character: "구 산영", profile_url: null, order: 0 }] }
    ];
    for (const [searchQuery, expected] of [
      ["firstslamdunk", "original"], ["봉준호", "crew"], ["김태리", "cast"], ["KIMTAERI", "cast"], ["구산영", "cast"]
    ] as const) {
      assert.deepEqual(filterLibraryItems(entries, { ...baseFilters, searchQuery }).map((entry) => entry.content_id), [expected]);
    }
  });

  it("keeps other filters active and treats whitespace-only queries as empty", () => {
    const entries = [
      { ...item("anime", "anime", ["판타지"]), title_primary: "감정 스킬로", rating: 8 },
      { ...item("movie", "movie", ["판타지"]), title_primary: "감정 스킬로", rating: 8 }
    ];
    const filters = { ...baseFilters, contentTypeFilter: "anime" as const, genreFilter: "판타지", ratingFilter: 8, year: "2026" };
    for (const searchQuery of ["감정스킬로", " \t　"]) {
      assert.deepEqual(filterLibraryItems(entries, { ...filters, searchQuery }).map((entry) => entry.content_id), ["anime"]);
    }
    assert.deepEqual(filterLibraryItems(entries, { ...filters, searchQuery: "감정스킬로", year: "2025" }), []);
  });

  it("does not form compact matches across separate fields", () => {
    const entry = { ...item("split", "movie", []), title_primary: "감정", title_original: "스킬로" };
    assert.deepEqual(filterLibraryItems([entry], { ...baseFilters, searchQuery: "감정스킬로" }), []);
  });

  it("serializes multiple genres for URL-safe filter state", () => {
    const serialized = serializeGenreFilters(["드라마", "코미디", "드라마"]);
    assert.equal(serialized, "드라마|코미디");
    assert.deepEqual(parseGenreFilters(serialized), ["드라마", "코미디"]);
    assert.deepEqual(parseGenreFilters("all"), []);
  });

  it("matches any selected genre", () => {
    const result = filterLibraryItems(
      [item("drama", "kdrama", ["드라마"]), item("action", "anime", ["액션"])],
      { ...baseFilters, genreFilter: serializeGenreFilters(["코미디", "액션"]) }
    );
    assert.deepEqual(result.map((entry) => entry.content_id), ["action"]);
  });

  it("separates overseas dramas from other content without changing the DB content type", () => {
    const items = [item("foreign", "other", ["Drama"]), item("documentary", "other", ["다큐멘터리"])];
    const foreign = filterLibraryItems(items, { ...baseFilters, contentTypeFilter: "foreign_drama" });
    const other = filterLibraryItems(items, { ...baseFilters, contentTypeFilter: "other" });
    assert.deepEqual(foreign.map((entry) => entry.content_id), ["foreign"]);
    assert.deepEqual(other.map((entry) => entry.content_id), ["documentary"]);
  });

  it("keeps Japanese-original TMDB dramas out of the Korean drama filter", () => {
    const entries = [
      { ...item("gas", "kdrama", ["Sci-Fi & Fantasy", "범죄"]), title_primary: "가스인간", title_original: "ガス人間" },
      { ...item("romantic", "kdrama", ["Drama", "코미디"]), title_primary: "로맨틱 어나니머스", title_original: "匿名の恋人たち" },
      { ...item("younger", "kdrama", ["드라마"]), title_primary: "K-연하남 주의보", title_original: "韓ドラみたいな彼と私" },
      { ...item("korean", "kdrama", ["코미디", "범죄", "SF"]), title_original: "한국 드라마" }
    ];
    assert.deepEqual(filterLibraryItems(entries, { ...baseFilters, contentTypeFilter: "kdrama" }).map((entry) => entry.content_id), ["korean"]);
    assert.deepEqual(new Set(filterLibraryItems(entries, { ...baseFilters, contentTypeFilter: "jdrama" }).map((entry) => entry.content_id)), new Set(["gas", "romantic", "younger"]));
    assert.deepEqual(new Set(filterLibraryItems(entries, baseFilters).map((entry) => entry.content_id)), new Set(["gas", "romantic", "younger", "korean"]));
    assert.equal(entries[0]?.content_type, "kdrama", "display correction must not mutate the stored metadata");
  });

  it("classifies explicit nonfiction genres as other even when Drama is also present", () => {
    const genres = ["Reality", "리얼리티", "Talk", "토크", "News", "뉴스", "Documentary", "다큐멘터리", "예능"];
    for (const contentType of ["kdrama", "jdrama", "other"] as const) {
      for (const genre of genres) {
        const entry = item(`${contentType}-${genre}`, contentType, ["Drama", genre]);
        assert.equal(libraryFilters.libraryContentCategory(entry), "other", `${contentType}: ${genre}`);
        assert.deepEqual(filterLibraryItems([entry], { ...baseFilters, contentTypeFilter: "kdrama" }), []);
        assert.deepEqual(filterLibraryItems([entry], { ...baseFilters, contentTypeFilter: "jdrama" }), []);
        assert.deepEqual(filterLibraryItems([entry], { ...baseFilters, contentTypeFilter: "foreign_drama" }), []);
        assert.deepEqual(filterLibraryItems([entry], { ...baseFilters, contentTypeFilter: "other" }), [entry]);
        assert.deepEqual(filterLibraryItems([entry], baseFilters), [entry]);
      }
    }
  });

  it("does not infer Japanese origin from a translated title or ambiguous original script", () => {
    const entries = [
      ...[null, "", "氣體人間", "가스인간 ガス人間", "한국 드라마"].map((title_original, index) => ({
        ...item(`original-${index}`, "kdrama", ["드라마"]), title_primary: "ガス人間", title_original
      })),
      { ...item("manual", "kdrama", ["드라마"]), source_api: "manual" as const, title_original: "ガス人間" },
      { ...item("punctuation", "kdrama", []), title_original: "韓國・人間ー" }
    ];
    assert.deepEqual(new Set(filterLibraryItems(entries, { ...baseFilters, contentTypeFilter: "kdrama" })), new Set(entries));
    assert.deepEqual(filterLibraryItems(entries, { ...baseFilters, contentTypeFilter: "jdrama" }), []);
  });

  it("preserves movie and anime categories despite nonfiction genres and Japanese originals", () => {
    for (const contentType of ["movie", "anime"] as const) {
      const entry = { ...item(contentType, contentType, ["Documentary", "Talk"]), title_original: "ガス人間" };
      assert.equal(libraryFilters.libraryContentCategory(entry), contentType);
      assert.deepEqual(filterLibraryItems([entry], { ...baseFilters, contentTypeFilter: contentType }), [entry]);
    }
  });

  it("combines corrected Japanese categories with status, compact search, genres, rating and year", () => {
    const gas: LibraryListItem = {
      ...item("gas", "kdrama", ["Sci-Fi & Fantasy", "범죄"]),
      title_primary: "가스 인간",
      title_original: "ガス人間",
      statuses: ["watching", "recommended"],
      rating: 8
    };
    const entries = [gas, item("unrelated", "jdrama", ["범죄"])];
    const filters: LibraryFilterState = {
      ...baseFilters, statusFilter: "watching", contentTypeFilter: "jdrama", searchQuery: "가스인간",
      genreFilter: serializeGenreFilters(["범죄", "SF/판타지"]), ratingFilter: 8, year: "2026"
    };
    const watching = libraryFilters.filterLibraryItemsByStatus(entries, filters.statusFilter);
    assert.deepEqual(filterLibraryItems(watching, filters), [gas]);
    assert.deepEqual(filterLibraryItems(watching, { ...filters, year: "2025" }), []);
    assert.deepEqual(filterLibraryItems(watching, { ...filters, ratingFilter: 7 }), []);
    assert.deepEqual(filterLibraryItems(watching, { ...filters, genreFilter: "로맨스" }), []);
    assert.deepEqual(filterLibraryItems(libraryFilters.filterLibraryItemsByStatus(entries, "completed"), filters), []);
    assert.equal(libraryFilters.filterLibraryItemsByStatus(entries, "all"), entries);
    assert.deepEqual(new Set(filterLibraryItems(entries, baseFilters)), new Set(entries));
  });
});

function item(contentId: string, contentType: LibraryListItem["content_type"], genres: string[]): LibraryListItem {
  return {
    library_item_id: `library-${contentId}`,
    status: "wishlist",
    statuses: ["wishlist"],
    added_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
    first_watched_at: null,
    last_watched_at: null,
    content_id: contentId,
    title_primary: contentId,
    title_original: null,
    poster_url: null,
    content_type: contentType,
    source_api: "tmdb",
    source_id: contentId,
    air_year: 2026,
    air_date: "2026-01-01",
    end_date: null,
    cast: [],
    rating: null,
    one_line_review: null,
    episode_count: null,
    watched_episode_count: 0,
    derived_watched_through: null,
    next_episode_number: null,
    manual_watched_season_number: null,
    manual_watched_episode_number: null,
    manual_watched_absolute_number: null,
    progress_source: "none",
    effective_watched_through: 0,
    season_episode_counts: [],
    manual_progress_available: true,
    genres,
    watch_count: 0,
  season_number: null
  };
}

function crewMember(id: number, name: string, original_name: string | null = null): CrewMember {
  return {id,name,original_name,role:"director",job:"director",profile_url:null};
}
it("F-1 finds library items by crew names", () => {
  const withCrew = {...item("parasite","movie",[]),crew:[crewMember(1,"봉준호")]};
  assert.deepEqual(filterLibraryItems([withCrew,item("other","movie",[])], {...baseFilters,searchQuery:"봉준호"}).map(entry => entry.content_id), ["parasite"]);
});
it("F-2 finds original crew names without case sensitivity", () => {
  const withCrew = {...item("frieren","anime",[]),crew:[crewMember(2,"斎藤圭一郎","Keiichiro Saito")]};
  assert.deepEqual(filterLibraryItems([withCrew], {...baseFilters,searchQuery:"saito"}).map(entry => entry.content_id), ["frieren"]);
});

it("72 T-11: all-status selection preserves the original array reference", () => {
  const entries = [item("first", "anime", []), item("second", "movie", [])];
  assert.equal(libraryFilters.filterLibraryItemsByStatus(entries, "all"), entries);
});

it("72 T-12: status selection includes an item with multiple matching statuses", () => {
  const entries: LibraryListItem[] = [
    { ...item("first", "anime", []), statuses: ["watching", "recommended"] },
    { ...item("second", "movie", []), statuses: ["completed"] }
  ];
  assert.deepEqual(libraryFilters.filterLibraryItemsByStatus(entries, "watching"), [entries[0]]);
});

it("72 T-13: all six status filters preserve matching items and their original order", () => {
  const statuses = libraryFilters.STATUS_FILTERS.filter((status) => status !== "all");
  assert.equal(statuses.length, 6);
  for (const status of statuses) {
    const otherStatus = statuses.find((candidate) => candidate !== status)!;
    const entries: LibraryListItem[] = [
      { ...item(`${status}-first`, "anime", []), statuses: [status] },
      { ...item("other", "movie", []), statuses: [otherStatus] },
      { ...item(`${status}-second`, "anime", []), statuses: [status] }
    ];
    assert.deepEqual(libraryFilters.filterLibraryItemsByStatus(entries, status), [entries[0], entries[2]]);
  }
});

it("72 T-14: status selection returns an empty array for empty or unmatched lists", () => {
  assert.deepEqual(libraryFilters.filterLibraryItemsByStatus([], "watching"), []);
  const completed: LibraryListItem = { ...item("completed", "anime", []), statuses: ["completed"] };
  assert.deepEqual(libraryFilters.filterLibraryItemsByStatus([completed], "watching"), []);
});

it("162 T-6 advertises crew search only when stored names are present", () => {
  const director: CrewMember = { id: 9001, name: "합성 감독", original_name: null, role: "director", job: "Director", profile_url: null };
  for (const items of [undefined, [], [{ crew: [] }, {}]]) assert.equal(libraryFilters.librarySearchPlaceholder(items), "작품명 검색");
  assert.equal(libraryFilters.librarySearchPlaceholder([{ crew: [] }, { crew: [director] }]), "작품명, 감독·작가 검색");
});
