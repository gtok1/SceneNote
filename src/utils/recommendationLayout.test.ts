import assert from "node:assert/strict";
import test from "node:test";

import { getHomeLayout } from "./homeLayout";
import { getSearchGalleryLayout } from "./recommendationLayout";

test("folded phones retain compact cards and wider split panes show a full synopsis", () => {
  for (const width of [320, 359]) {
    assert.deepEqual(getSearchGalleryLayout(width), { columns: 1, variant: "compact" });
  }
  for (const width of [360, 375, 390, 430, 479]) {
    assert.deepEqual(getSearchGalleryLayout(width), { columns: 2, variant: "compact" });
  }
  for (const width of [480, 507, 599, 600, 674, 703]) {
    assert.deepEqual(getSearchGalleryLayout(width), { columns: 1, variant: "tablet" });
  }
});

test("folds, landscape tablets and desktop rows fit as many information cards as the content can hold", () => {
  for (const width of [704, 720, 740, 768, 800, 844, 884, 912, 959, 960, 1024, 1039]) {
    assert.deepEqual(getSearchGalleryLayout(width), { columns: 2, variant: "tablet" });
  }
  for (const width of [1040, 1105, 1180, 1279, 1280, 1366, 1440, 2000]) {
    assert.deepEqual(getSearchGalleryLayout(width), { columns: 3, variant: "expanded" });
  }
});

test("enlarged text reduces density using the actual capped content width", () => {
  assert.deepEqual(getSearchGalleryLayout(375, 1.3), { columns: 1, variant: "compact" });
  assert.deepEqual(getSearchGalleryLayout(895, 1.3), { columns: 1, variant: "tablet" });
  assert.deepEqual(getSearchGalleryLayout(896, 1.3), { columns: 2, variant: "tablet" });
  assert.deepEqual(getSearchGalleryLayout(2000, 1.3), { columns: 2, variant: "tablet" });
  assert.deepEqual(getSearchGalleryLayout(1440, 2), { columns: 1, variant: "tablet" });
});

test("every multi-column information grid leaves at least 320 scaled points per card", () => {
  for (const scale of [1, 1.15, 1.3, 1.5, 2]) {
    for (let width = 480; width <= 2000; width++) {
      const { contentWidth, posterGap } = getHomeLayout(width);
      const { columns } = getSearchGalleryLayout(width, scale);
      const cardWidth = (contentWidth - (columns - 1) * posterGap) / columns;
      assert.ok(columns === 1 || cardWidth >= 320 * scale, `width ${width}, scale ${scale}`);
    }
  }
});

test("invalid dimensions use the phone fallback and invalid text scale uses the default", () => {
  for (const invalid of [NaN, 0, -1, Infinity]) {
    assert.deepEqual(getSearchGalleryLayout(invalid), getSearchGalleryLayout(375));
    assert.deepEqual(getSearchGalleryLayout(1280, invalid), getSearchGalleryLayout(1280));
  }
});
