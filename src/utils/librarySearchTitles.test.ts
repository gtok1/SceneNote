import assert from "node:assert/strict";
import { it } from "node:test";

import { withLibrarySearchTitles } from "./librarySearchTitles";

const whole = {
  content_id: "tmdb-whole", source_api: "tmdb", content_type: "anime",
  title_primary: "원펀맨", title_original: "ワンパンマン", season_number: null, air_year: 2015
};
const third = {
  content_id: "ani-third", source_api: "anilist", content_type: "anime",
  title_primary: "One-Punch Man Season 3", title_original: "ワンパンマン３", season_number: 3, air_year: 2025
};

it("154 T3 borrows only a series search name for an explicitly numbered anime sequel without merging records", () => {
  const entries = [whole, third, { ...whole, content_id: "tmdb-second", title_primary: "원펀맨 시즌 2", season_number: 2 }];
  const original = structuredClone(entries);
  const result = withLibrarySearchTitles(entries);
  assert.equal(result.length, 3);
  assert.deepEqual(result.map(entry => entry.content_id), entries.map(entry => entry.content_id));
  assert.equal(result[1]?.title_primary, third.title_primary);
  assert.equal(result[1]?.season_number, 3);
  assert.ok(result[1]?.search_titles.includes("원펀맨"));
  assert.ok(result[1]?.search_titles.includes("원펀맨 3기"));
  assert.ok(!result[1]?.search_titles.some(title => title.includes("2기") || title.includes("시즌 2")));
  assert.deepEqual(entries, original);
});

it("154 T5 refuses conflicting localized bases, unrelated media, unmarked remakes and contradictory season evidence", () => {
  const cases = [
    [whole, { ...whole, content_id: "conflict", title_primary: "원펀치맨" }, third],
    [{ ...whole, content_type: "movie" }, third],
    [{ ...whole, title_original: "別の作品" }, third],
    [whole, { ...third, title_primary: "One-Punch Man", title_original: "ワンパンマン" }],
    [whole, { ...third, title_primary: "One-Punch Man", title_original: "ワンパンマン３" }],
    [whole, { ...third, title_original: "ワンパンマン 第2期" }],
    [whole, { ...third, title_original: "ワンパンマン２" }]
  ];
  for (const entries of cases) {
    const target = withLibrarySearchTitles(entries).at(-1)!;
    assert.ok(!target.search_titles.some(title => title.includes("원펀맨")));
  }
});

it("154 T5 preserves numeric proper names and part/special identities", () => {
  for (const [base, name, primary] of [
    ["8", "86", "86"], ["D彼女", "3D彼女", "3D Kanojo"],
    ["らんま", "らんま1/2", "Ranma Season 2"], ["ガンダム", "ガンダムX", "Gundam X"]
  ] as const) {
    const result = withLibrarySearchTitles([
      { ...whole, title_original: base, title_primary: "다른 작품" },
      { ...third, title_primary: primary, title_original: name }
    ]);
    assert.ok(!result[1]?.search_titles.some(title => title.includes("다른 작품")));
    assert.equal(result[1]?.title_original, name);
    assert.equal(result[1]?.season_number, 3);
  }
  const split = { ...third, title_primary: "One-Punch Man Season 3 Part 2 OVA", title_original: "ワンパンマン 第3期 第2クール 特別編" };
  const result = withLibrarySearchTitles([whole, split, {
    ...whole, content_id: "localized-ova", title_primary: "원펀맨 2기 특별편", title_original: "ワンパンマン 第2期 特別編"
  }]);
  assert.ok(result[1]?.search_titles.includes("원펀맨 3기 파트 2 특별편"));
  assert.equal(result[1]?.title_primary, split.title_primary);
  assert.equal(result[1]?.content_id, split.content_id);
});

it("154 T6 retains explicit stored aliases even without a localized sibling", () => {
  const result = withLibrarySearchTitles([{ ...third, search_titles: ["원펀맨 3기", "원펀맨 3기", ""] }]);
  assert.equal(result[0]?.search_titles.filter(title => title === "원펀맨 3기").length, 1);
  assert.ok(!result[0]?.search_titles.includes(""));
  const official = withLibrarySearchTitles([whole, { ...third, title_primary: "One-Punch Man", search_titles: ["One-Punch Man Season 3"] }]);
  assert.ok(official[1]?.search_titles.includes("원펀맨 3기"));
});
