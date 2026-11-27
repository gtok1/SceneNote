export const HOME_CONTENT_MAX_WIDTH = 1200;
export const TABLET_MIN_WIDTH = 600;
export const LARGE_DESKTOP_MIN_WIDTH = 1280;

export interface HomeLayout {
  gutter: number;
  contentWidth: number;
  posterColumns: number;
  posterGap: number;
  posterWidth: number;
  pinColumns: number;
  pinWidth: number;
  continueLimit: number;
  railTileWidth: number;
}

export function getHomeLayout(width: number): HomeLayout {
  const w = Number.isFinite(width) && width > 0 ? width : 375;
  const mobile = w < TABLET_MIN_WIDTH;
  const gutter = mobile ? 16 : 24;
  const posterGap = mobile ? 12 : 16;
  const posterColumns = mobile ? 3 : w < 960 ? 4 : w < LARGE_DESKTOP_MIN_WIDTH ? 5 : 6;
  const pinColumns = mobile ? 1 : w < 960 ? 2 : 3;
  const contentWidth = Math.min(w, HOME_CONTENT_MAX_WIDTH) - gutter * 2;

  return {
    gutter,
    contentWidth,
    posterColumns,
    posterGap,
    posterWidth: Math.floor((contentWidth - posterGap * (posterColumns - 1)) / posterColumns),
    pinColumns,
    pinWidth: Math.floor((contentWidth - posterGap * (pinColumns - 1)) / pinColumns),
    continueLimit: posterColumns * (mobile ? 2 : 1),
    railTileWidth: mobile ? 120 : 148,
  };
}
