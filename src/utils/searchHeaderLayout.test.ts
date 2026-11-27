import assert from "node:assert/strict";
import test from "node:test";
import { getSearchHeaderLayout } from "./searchHeaderLayout";

test("short landscape windows keep the search field and title on one row", () => {
  for (const height of [240, 390, 480]) {
    assert.deepEqual(getSearchHeaderLayout(844, height, 1, false), { scrollControls: true, inlineHeading: true });
  }
});

test("short narrow split windows preserve the width of the input", () => {
  for (const width of [320, 360, 400]) {
    assert.deepEqual(getSearchHeaderLayout(width, 240, 1, false), { scrollControls: true, inlineHeading: false });
  }
  assert.deepEqual(getSearchHeaderLayout(690, 520, 1.3, false), { scrollControls: true, inlineHeading: false });
});

test("tall windows preserve the existing heading and toolbar placement", () => {
  for (const inline of [false, true]) {
    assert.deepEqual(getSearchHeaderLayout(1024, 900, 1, inline), { scrollControls: false, inlineHeading: inline });
  }
  assert.deepEqual(getSearchHeaderLayout(844, 0, NaN, false), { scrollControls: false, inlineHeading: false });
});
