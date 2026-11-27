import { TABLET_MIN_WIDTH } from "./homeLayout";

/** Leave a scrollable results area when the keyboard or a split window limits height. */
export function getSearchHeaderLayout(width: number, availableHeight: number, fontScale: number, inlineWideHeading: boolean) {
  const scale = Number.isFinite(fontScale) ? Math.max(1, fontScale) : 1;
  const scrollControls = availableHeight > 0 && availableHeight / scale <= 480;
  const inlineHeading = inlineWideHeading || (scrollControls && width / scale >= TABLET_MIN_WIDTH);
  return { scrollControls, inlineHeading };
}
