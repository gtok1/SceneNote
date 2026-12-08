import assert from "node:assert/strict";
import { it } from "node:test";

it("157 T-6 removes only whole placeholder titles matching the current episode", async () => {
  const { meaningfulEpisodeTitle } = await import("./episodeTitle");
  for (const title of ["에피소드 10", "Episode 10", "ep 10", "EP.10", "제10화", "10화", "#10", "第10話", "10", "에피소드 010"]) {
    assert.equal(meaningfulEpisodeTitle(title, 10), null, title);
  }
  assert.equal(meaningfulEpisodeTitle("에피소드 9", 10), "에피소드 9");
  assert.equal(meaningfulEpisodeTitle(" 각성 ", 10), "각성");
  assert.equal(meaningfulEpisodeTitle("  ", 10), null);
  assert.equal(meaningfulEpisodeTitle(null, 10), null);
  assert.equal(meaningfulEpisodeTitle("Episode 10", null), "Episode 10");
});
