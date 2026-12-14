export const CHOICE_RAIL_REVEAL_FALLBACK_MS = 400;
export type ChoiceRailPlacement = "measuring" | "fits" | "place";

/** Check the full row before positioning a selection inside the space between its arrows. */
export function choiceRailPlacement(railWidth: number, viewport: number, contentWidth: number): ChoiceRailPlacement {
  if (!(railWidth > 0) || !(contentWidth > 0)) return "measuring";
  if (contentWidth <= railWidth + 1) return "fits";
  if (!(viewport > 0) || viewport >= railWidth - 1) return "measuring";
  return "place";
}

/** Leave some of the previous page visible to keep neighbouring choices in context. */
export function choicePageOffset(offset: number, viewport: number, end: number, direction: -1 | 1) {
  const distance = Math.max(viewport / 2, viewport - 64);
  return Math.max(0, Math.min(end, offset + direction * distance));
}

/** Keep a visible selection still, otherwise show the next choice alongside it when both fit. */
export function visibleChoiceOffset(offset: number, viewport: number, end: number, left: number, width: number, lookahead = 0) {
  const right = left + width;
  const clamp = (x: number) => Math.max(0, Math.min(end, x));
  if (left >= offset && right <= offset + viewport) return clamp(offset);
  const ahead = Number.isFinite(lookahead) && lookahead > 0 ? lookahead : 0;
  const want = right + ahead;
  return clamp(left < offset || want - left > viewport ? left : want - viewport);
}
