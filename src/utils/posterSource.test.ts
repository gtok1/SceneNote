import assert from "node:assert/strict";
import { test } from "node:test";
import { getPosterSource, posterFilePlan } from "./posterSource";

test("open a full-size TMDB poster with the known thumbnail as a fallback", () => {
  const uri = "https://image.tmdb.org/t/p/w500/drama.jpg";
  assert.deepEqual(getPosterSource("작품", uri), {
    title: "작품", uri: "https://image.tmdb.org/t/p/original/drama.jpg", fallbackUri: uri
  });
});

test("keep other providers, original posters and signed image URLs intact", () => {
  for (const uri of ["https://media.kitsu.io/t/p/w500/drama.png", "https://image.tmdb.org/t/p/original/drama.jpg",
    "https://image.tmdb.org/t/p/w500/drama.jpg?token=fixture"]) {
    assert.deepEqual(getPosterSource("작품", uri), { title: "작품", uri });
  }
});

const anime = "https://s4.anilist.co/file/anilistcdn/media/anime/cover/medium/bx1-CXtrrkMpJ8Zq.png";
for (const [index, uri] of [anime, anime.replace("/anime/", "/manga/"),
  anime.replace("/medium/", "/large/"), anime.replace("/medium/", "/small/"),
  anime.replace("/cover/medium/", "/banner/"), anime + "?v=1"].entries()) {
  test(`160 T-3 ${index + 1} AniList enlargement`, () => {
    assert.deepEqual(getPosterSource("작품", uri), index < 2
      ? { title: "작품", uri: uri.replace("/medium/", "/large/"), fallbackUri: uri }
      : { title: "작품", uri });
  });
}

test("160 T-4 poster file preparation by platform and host", () => {
  const tmdb = "https://image.tmdb.org/t/p/original/drama.jpg";
  const kitsu = ["https://media.kitsu.app/a.jpg", "https://media.kitsu.io/a.jpg"];
  for (const uri of [tmdb, kitsu[0]!]) assert.equal(posterFilePlan("native", uri), "on-action");
  for (const uri of kitsu) assert.equal(posterFilePlan("web", uri), "open-original-only");
  for (const uri of [tmdb, anime.replace("/medium/", "/large/"), "https://static.tvmaze.com/a.jpg",
    "https://media.kitsu.app.example.com/x.jpg"]) assert.equal(posterFilePlan("web", uri), "after-image");
});
