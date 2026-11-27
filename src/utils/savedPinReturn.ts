import type { TimelinePin } from "../types/pins";

export interface SavedPinScope {
  owner: string;
  contentId: string;
  episodeId: string | null;
}
export interface SavedPinReceipt extends SavedPinScope {
  pinId: string;
  epoch: number;
  token: number;
  opened: boolean;
  focusPending: boolean;
}
export interface SavedPinSession {
  owner: string | null;
  epoch: number;
  serial: number;
  receipt: SavedPinReceipt | null;
}
type PinIdentity = Pick<TimelinePin, "id" | "user_id" | "content_id" | "episode_id">;
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const id = (value: unknown): value is string => typeof value === "string" && uuid.test(value);
export const emptySavedPinSession = (): SavedPinSession => ({ owner: null, epoch: 0, serial: 0, receipt: null });
export function savedPinScope(owner: unknown, contentId: unknown, episodeId: unknown): SavedPinScope | null {
  const episode = episodeId === "" || episodeId === undefined ? null : episodeId;
  return id(owner) && id(contentId) && (episode === null || id(episode)) ? { owner, contentId, episodeId: episode } : null;
}
export function sameSavedPinScope(left: SavedPinScope | null, right: SavedPinScope | null): boolean {
  return Boolean(left && right && left.owner === right.owner && left.contentId === right.contentId && left.episodeId === right.episodeId);
}
export function changeSavedPinOwner(state: SavedPinSession, owner: string | null): SavedPinSession {
  return state.owner === owner ? state : { ...state, owner, epoch: state.epoch + 1, receipt: null };
}
/** Only a confirmed save response supplies the destination; no list/time inference. */
export function savedPinSuccess(state: SavedPinSession, scope: SavedPinScope, epoch: number, pin: PinIdentity): SavedPinSession | null {
  if (state.owner !== scope.owner || state.epoch !== epoch || !savedPinScope(scope.owner, scope.contentId, scope.episodeId) ||
      !id(pin.id) || pin.user_id !== scope.owner || pin.content_id !== scope.contentId || pin.episode_id !== scope.episodeId) return null;
  const token = state.serial + 1;
  return { ...state, serial: token, receipt: { ...scope, pinId: pin.id, epoch, token, opened: false, focusPending: false } };
}
export function savedPinForScope(state: SavedPinSession, scope: SavedPinScope | null): SavedPinReceipt | null {
  const receipt = state.receipt;
  return receipt && state.owner === scope?.owner && receipt.epoch === state.epoch && sameSavedPinScope(receipt, scope) ? receipt : null;
}
export function currentSavedPin(state: SavedPinSession, receipt: SavedPinReceipt): boolean {
  return receipt.epoch === state.epoch && savedPinForScope(state, receipt)?.token === receipt.token && state.receipt?.pinId === receipt.pinId;
}
export function savedPinMatchesDetail(receipt: SavedPinReceipt | null, pin: PinIdentity | null | undefined): boolean {
  return Boolean(receipt && pin && receipt.pinId === pin.id && receipt.owner === pin.user_id &&
    receipt.contentId === pin.content_id && receipt.episodeId === pin.episode_id);
}
export function savedPinRouteAllowed(receipt: SavedPinReceipt, pathname: string, episodeId: unknown): boolean {
  if (pathname === `/pins/${receipt.pinId}`) return true;
  return pathname === `/content/${receipt.contentId}/pins` &&
    sameSavedPinScope(receipt, savedPinScope(receipt.owner, receipt.contentId, episodeId));
}
