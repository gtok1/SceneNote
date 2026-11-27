import { create } from "zustand";
import { useAuthStore } from "@/stores/authStore";
import { changeSavedPinOwner, currentSavedPin, emptySavedPinSession, savedPinForScope, savedPinRouteAllowed, savedPinSuccess,
  type SavedPinReceipt, type SavedPinScope, type SavedPinSession } from "@/utils/savedPinReturn";
import type { TimelinePin } from "@/types/pins";

/** A confirmed save is a short-lived UI receipt, never persisted as a draft or URL. */
export const useSavedPinReturnStore = create<SavedPinSession>(() => emptySavedPinSession());
const syncAccount = () => {
  const next = changeSavedPinOwner(useSavedPinReturnStore.getState(), useAuthStore.getState().user?.id ?? null);
  useSavedPinReturnStore.setState(next, true);
};
// Observe every SDK account transition, including A -> B -> A between renders.
// Replace the observer during development HMR instead of accumulating listeners.
const observerKey = Symbol.for("scenenote.saved-pin-account");
const observers = globalThis as unknown as Record<symbol, (() => void) | undefined>;
observers[observerKey]?.();
observers[observerKey] = useAuthStore.subscribe(syncAccount);
syncAccount();

export function savedPinAccountCurrent(scope: SavedPinScope, epoch: number): boolean {
  const auth = useAuthStore.getState(), state = useSavedPinReturnStore.getState();
  return !auth.isLoading && auth.user?.id === scope.owner && state.owner === scope.owner && state.epoch === epoch;
}
export function rememberSavedPin(scope: SavedPinScope, epoch: number, pin: TimelinePin): SavedPinReceipt | null {
  if (!savedPinAccountCurrent(scope, epoch)) return null;
  const next = savedPinSuccess(useSavedPinReturnStore.getState(), scope, epoch, pin);
  if (!next) return null;
  useSavedPinReturnStore.setState(next, true);
  return next.receipt;
}
export function clearSavedPinReturn() {
  const state = useSavedPinReturnStore.getState();
  if (state.receipt) useSavedPinReturnStore.setState({ ...state, receipt: null }, true);
}
export function retainSavedPinForRoute(pathname: string, episodeId: unknown) {
  const receipt = useSavedPinReturnStore.getState().receipt;
  if (receipt && !savedPinRouteAllowed(receipt, pathname, episodeId)) clearSavedPinReturn();
}
export function openSavedPin(receipt: SavedPinReceipt, scope: SavedPinScope | null): string | null {
  const state = useSavedPinReturnStore.getState();
  if (!scope || !savedPinAccountCurrent(scope, receipt.epoch) || !currentSavedPin(state, receipt) || !savedPinForScope(state, scope)) return null;
  useSavedPinReturnStore.setState({ ...state, receipt: { ...receipt, opened: true, focusPending: true } }, true);
  return receipt.pinId;
}
export function acknowledgeSavedPinFocus(receipt: SavedPinReceipt) {
  const state = useSavedPinReturnStore.getState();
  if (!savedPinAccountCurrent(receipt, receipt.epoch) || !currentSavedPin(state, receipt)) return;
  useSavedPinReturnStore.setState({ ...state, receipt: { ...state.receipt!, focusPending: false } }, true);
}
