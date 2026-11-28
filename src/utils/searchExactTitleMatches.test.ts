import assert from "node:assert/strict";
import test from "node:test";
import { prioritizeExactSearchTitles } from "./searchExactTitleMatches";

const card = (id: string, title_primary: string, match_titles: string[] = []) => ({ id, title_primary, title_original: null, match_titles });
test("exact verified aliases precede unrelated later-dated cards without inventing titles or changing stable group order", () => {
  const rows = [card("unrelated2028", "다른 신작"), card("anime209499", "TANK CHAIR: Sensha Isu", ["TANK CHAIR-탱크체어-", "탱크체어"]), card("other2018", "무관한 구작")];
  assert.deepEqual(prioritizeExactSearchTitles(rows, "탱크 체어").map(row => row.id), ["anime209499", "unrelated2028", "other2018"]);
  assert.equal(rows[0]?.id, "unrelated2028");
  assert.equal(prioritizeExactSearchTitles(rows, "탱크체어")[0]?.title_primary, "TANK CHAIR: Sensha Isu");
});
test("shared titles keep distinct remake IDs and the chosen within-group date order", () => {
  const old = card("435", "Magic Knight Rayearth"), fresh = card("178868", "Magic Knight Rayearth"), other = card("third", "다른 작품");
  assert.deepEqual(prioritizeExactSearchTitles([other, fresh, old], "MAGIC KNIGHT: RAYEARTH"), [fresh, old, other]);
  assert.deepEqual(prioritizeExactSearchTitles([other, old, fresh], "MagicKnightRayearth"), [old, fresh, other]);
});
test("partial words and unverified transliterations do not gain exact-match priority", () => {
  const rows = [card("a", "다른 작품"), card("b", "TANK CHAIR")];
  for (const query of ["탱크체어", "tank", "", " \t "]) assert.deepEqual(prioritizeExactSearchTitles(rows, query), rows);
});
