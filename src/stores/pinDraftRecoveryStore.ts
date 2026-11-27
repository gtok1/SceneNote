import { Platform } from "react-native";
import { create } from "zustand";
import { useAuthStore } from "@/stores/authStore";
import { emptyPinDraftSession, findPinDraft, pinDraftKey, putPinDraft, readPinDraftSession, removePinDraft,
  type PinDraftScope, type PinDraftSession, type RecoverablePinDraft } from "@/utils/pinDraftRecovery";

const storageKey = "scenenote-pin-drafts-v1";
export const usePinDraftRecoveryStore = create<PinDraftSession>(() => emptyPinDraftSession(null));
let initialized = false;
const web = () => Platform.OS === "web" && typeof window !== "undefined";
const persist = (forgetOnFailure = false) => {
  try { if (web()) window.sessionStorage.setItem(storageKey, JSON.stringify(usePinDraftRecoveryStore.getState())); }
  catch {
    // A quota/write failure must not revive a draft the user discarded or saved.
    // Removing the key may sacrifice other persisted drafts; live input is kept.
    if (forgetOnFailure && web()) {
      try { window.sessionStorage.removeItem(storageKey); }
      catch { /* If both writes and removal are denied, only memory can be cleared. */ }
    }
  }
};
export function setPinDraftAccount(owner: string | null) {
  const current = usePinDraftRecoveryStore.getState();
  if (initialized && current.owner === owner) return;
  let next = emptyPinDraftSession(owner);
  if (!initialized && owner && web()) {
    try { next = readPinDraftSession(window.sessionStorage.getItem(storageKey), owner); }
    catch { /* A denied read never makes another account's draft available. */ }
  }
  initialized = true;
  usePinDraftRecoveryStore.setState(next, true);
  persist(Object.keys(next.records).length === 0);
}
const authorized = (scope: PinDraftScope) => {
  const auth = useAuthStore.getState();
  return web() && !auth.isLoading && auth.user?.id === scope.owner && usePinDraftRecoveryStore.getState().owner === scope.owner;
};
export function getRecoverablePinDraft(scope: PinDraftScope) {
  return authorized(scope) ? findPinDraft(usePinDraftRecoveryStore.getState(), scope) : null;
}
export function storeRecoverablePinDraft(record: RecoverablePinDraft) {
  if (!authorized(record.scope)) return;
  usePinDraftRecoveryStore.setState(putPinDraft(usePinDraftRecoveryStore.getState(), record), true);
  persist();
}
export function clearRecoverablePinDraft(scope: PinDraftScope) {
  if (!authorized(scope)) return;
  const current = usePinDraftRecoveryStore.getState();
  if (!Object.hasOwn(current.records, pinDraftKey(scope))) return;
  usePinDraftRecoveryStore.setState(removePinDraft(current, scope), true);
  persist(true);
}
