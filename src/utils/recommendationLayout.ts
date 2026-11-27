import { getHomeLayout } from "./homeLayout";

export type SearchGalleryVariant = "compact" | "tablet" | "expanded";

// Wider split panes have room for a full synopsis even when they fit just one card.
const MIN_INFO_VIEWPORT_WIDTH = 480;
const MIN_INFO_CARD_WIDTH = 320;

export function getSearchGalleryLayout(availableWidth: number, fontScale = 1): {
  columns: number;
  variant: SearchGalleryVariant;
} {
  const width = Number.isFinite(availableWidth) && availableWidth > 0 ? availableWidth : 375;
  const scale = Number.isFinite(fontScale) && fontScale > 0 ? Math.max(1, fontScale) : 1;
  if (width < MIN_INFO_VIEWPORT_WIDTH) {
    return { columns: width / scale >= 360 ? 2 : 1, variant: "compact" };
  }

  const { contentWidth, posterGap } = getHomeLayout(width);
  const columnsThatFit = Math.floor((contentWidth + posterGap) / (MIN_INFO_CARD_WIDTH * scale + posterGap));
  const columns = Math.max(1, Math.min(3, columnsThatFit));
  return { columns, variant: columns === 3 ? "expanded" : "tablet" };
}
