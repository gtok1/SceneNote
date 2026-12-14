import assert from "node:assert/strict";
import { it } from "node:test";
import { CHOICE_RAIL_REVEAL_FALLBACK_MS, choicePageOffset, choiceRailPlacement, visibleChoiceOffset } from "./episodeChoiceRail";

it("pages within the viewport and stops at either end", () => {
  const next = choicePageOffset(0, 158, 434, 1);
  assert.ok(next > 0 && next < 158);
  assert.equal(choicePageOffset(next, 158, 434, -1), 0);
  assert.equal(choicePageOffset(410, 158, 434, 1), 434);
  assert.equal(choicePageOffset(0, 600, 0, 1), 0);
});

it("165 T-2 waits for the rail and its arrows before revealing the selected choice", () => {
  assert.equal(choiceRailPlacement(0, 0, 0), "measuring");
  assert.equal(choiceRailPlacement(320, 320, 300), "fits");
  assert.equal(choiceRailPlacement(320, 320, 321), "fits");
  assert.equal(choiceRailPlacement(320, 320, 700), "measuring");
  assert.equal(choiceRailPlacement(320, 224, 700), "place");
  assert.equal(choiceRailPlacement(320, 0, 700), "measuring");
  assert.equal(choiceRailPlacement(NaN, 224, 700), "measuring");
  assert.equal(choiceRailPlacement(320, 224, NaN), "measuring");
  assert.equal(CHOICE_RAIL_REVEAL_FALLBACK_MS, 400);
});

it("keeps a visible choice still and reveals a clipped choice by its measured width", () => {
  assert.equal(visibleChoiceOffset(120, 160, 440, 140, 68), 120);
  assert.equal(visibleChoiceOffset(120, 160, 440, 94, 68), 94);
  assert.equal(visibleChoiceOffset(120, 160, 440, 250, 68), 158);
  assert.equal(visibleChoiceOffset(120, 100, 440, 260, 130), 260);
});

it("164 T-1 reveals the next choice when the selected choice must move", () => {
  const offsets = [
    visibleChoiceOffset(0, 213, 499, 360, 52, 60),
    visibleChoiceOffset(199, 213, 499, 360, 52, 60),
    visibleChoiceOffset(0, 213, 499, 660, 52, 0),
    visibleChoiceOffset(0, 158, 900, 360, 104, 112),
    visibleChoiceOffset(0, 213, 240, 360, 52, 60),
    visibleChoiceOffset(0, 213, 499, 360, 52, NaN),
    visibleChoiceOffset(0, 213, 499, 360, 52, -10),
    visibleChoiceOffset(300, 213, 499, 240, 52, 60)
  ];
  assert.deepEqual(offsets, [259, 199, 499, 360, 240, 199, 199, 240]);
});
