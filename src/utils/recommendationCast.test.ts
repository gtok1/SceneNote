import assert from "node:assert/strict";
import { it } from "node:test";
import type { CastMember, CrewMember } from "../types/content";
import { quickViewCredits, recommendationCastLabel, recommendationCastNames, recommendationCastMediaType } from "./recommendationCast";

const member = (id: number, name: string, order: number, source: CastMember["source"] = "tmdb"): CastMember => ({
  id, name, order, source, original_name: null, character: null, profile_url: null
});
it("labels anime voice actors and Korean/Japanese/overseas drama actors", () => {
  assert.equal(recommendationCastLabel("anime"), "성우");
  for (const type of ["kdrama", "jdrama", "other"] as const) assert.equal(recommendationCastLabel(type), "출연배우");
  assert.equal(recommendationCastLabel("movie"), "출연배우");
});
it("takes two people in API billing order without changing the source array", () => {
  const cast = [member(3, "세 번째", 2), member(1, " 첫 번째 ", 0), member(2, "두 번째", 1)];
  assert.deepEqual(recommendationCastNames(cast), ["첫 번째", "두 번째"]);
  assert.equal(cast[0]?.id, 3);
});
it("skips blank names and duplicate voice actors across characters", () => {
  assert.deepEqual(recommendationCastNames([member(1, " ", 0), member(2, "성우 A", 1, "anilist"), member(2, "성우 A", 2, "anilist"), member(3, "성우 B", 3, "anilist")]), ["성우 A", "성우 B"]);
});
it("preserves provider identity and never invents missing cast", () => {
  assert.deepEqual(recommendationCastNames([]), []);
  assert.deepEqual(recommendationCastNames([member(1, "한 명", 0)]), ["한 명"]);
  assert.deepEqual(recommendationCastNames([member(1, "A", 0, "anilist"), member(1, "B", 1, "tmdb")]), ["A", "B"]);
});
it("shows Korean readings for AniList voice actors instead of kanji", () => {
  assert.deepEqual(recommendationCastNames([
    { ...member(1, "伊藤美来", 0, "anilist"), original_name: "Miku Itou" },
    { ...member(2, "石橋陽彩", 1, "anilist"), original_name: "Hiiro Ishibashi" }
  ]), ["이토 미쿠", "이시바시 히이로"]);
});
it("keeps Korean API names ahead of other name fields", () => {
  assert.deepEqual(recommendationCastNames([
    { ...member(1, "하나에 나츠키", 0, "anilist"), original_name: "花江夏樹" },
    { ...member(2, "수지", 1), original_name: "Bae Suzy" }
  ]), ["하나에 나츠키", "수지"]);
});
it("preserves the API name when no safe Korean reading is available", () => {
  assert.deepEqual(recommendationCastNames([
    member(1, "長瀬智也", 0, "anilist"),
    { ...member(2, "花江夏樹", 1, "anilist"), original_name: "Xyz Qw" }
  ]), ["長瀬智也", "花江夏樹"]);
});

it("uses content source for older cast responses without person source", () => {
  const cast = [{ ...member(1, "伊藤美来", 0), original_name: "Miku Itou" }];
  delete cast[0]!.source;
  assert.deepEqual(recommendationCastNames(cast, "anilist"), ["이토 미쿠"]);
  assert.deepEqual(recommendationCastNames(cast, "tmdb"), ["伊藤美来"]);
});

it("loads movie credits from movie detail and other works from TV detail", () => {
  assert.equal(recommendationCastMediaType("movie"), "movie");
  for (const type of ["anime", "kdrama", "jdrama", "other"] as const) {
    assert.equal(recommendationCastMediaType(type), "tv");
  }
});
it("labels animated movie cast as voice actors using Korean or provider genre names", () => {
  for (const genre of ["애니메이션", "Animation", "anime", " animation "]) {
    assert.equal(recommendationCastLabel("movie", ["가족", genre]), "성우");
  }
  assert.equal(recommendationCastLabel("movie", ["드라마", "다큐멘터리"]), "출연배우");
  assert.equal(recommendationCastLabel("movie", []), "출연배우");
});

it("keeps six credited actors in billing order even when feed people fill their own section", () => {
  const cast = Array.from({ length: 7 }, (_, index) => member(index, `배우 ${index}`, index)).reverse();
  const people = Array.from({ length: 8 }, (_, index) => `참여자 ${index}`);
  const item = { content_type: "movie", external_source: "tmdb", people } as const;
  const credits = quickViewCredits(item, { cast: [member(9, " ", 0), ...cast, cast[1]!] });
  assert.deepEqual(credits.castNames, ["배우 0", "배우 1", "배우 2", "배우 3", "배우 4", "배우 5"]);
  assert.deepEqual(credits.participants, people.slice(0, 6));
  assert.equal(credits.castLabel, "출연배우");
});

it("uses the same localized cast as the card and removes equivalent names from participants", () => {
  const cast = [{ ...member(1, "伊藤美来", 0), original_name: "Miku Itou" }];
  delete cast[0]!.source;
  const item = {
    content_type: "anime", external_source: "anilist",
    people: ["", "伊藤美来", "  miku  itou", "이토 미쿠", " Staff A ", "STAFF A"]
  } as const;
  assert.deepEqual(quickViewCredits(item, { cast }), {
    castLabel: "성우", castNames: ["이토 미쿠"], participants: ["Staff A"], crewText: ""
  });
});

it("retains feed-only credits without assigning roles and finds actors without a feed people list", () => {
  const movie = { content_type: "movie", external_source: "tmdb" } as const;
  assert.deepEqual(quickViewCredits({ ...movie, people: ["참여자"] }), {
    castLabel: "출연배우", castNames: [], participants: ["참여자"], crewText: ""
  });
  const cast = [member(11, "목소리 출연", 1)];
  const expected = { castLabel: "성우", castNames: ["목소리 출연"], participants: [], crewText: "" };
  assert.deepEqual(quickViewCredits(movie, { genres: ["Animation"], cast }), expected);
  assert.deepEqual(quickViewCredits({ ...movie, genres: ["애니메이션"] }, { genres: [], cast }), expected);
});

it("deduplicates visible crew names and their aliases but keeps undepicted contributors", () => {
  const crew: CrewMember[] = ["가", "나", "다"].map((name, id) => ({
    id, name, original_name: `Staff ${id}`, role: "writer", job: "Writer", profile_url: null
  }));
  const item = { content_type: "other", external_source: "tmdb", people: ["가", " Staff 1", "다", "참여자"] } as const;
  assert.deepEqual(quickViewCredits(item, { crew }), {
    castLabel: "출연배우", castNames: [], participants: ["다", "참여자"], crewText: "작가 가, 나 외 1명"
  });
});
