import { useEffect, useRef, useState } from "react";
import { Platform } from "react-native";
import type { PinFormDraft } from "@/atoms/pinFormAtom";
import { clearRecoverablePinDraft, getRecoverablePinDraft, setPinDraftAccount, storeRecoverablePinDraft } from "@/stores/pinDraftRecoveryStore";
import { hasPinRecoveryChanges, pinDraftKey, type PinDraftScope, type RecoverablePinDraft } from "@/utils/pinDraftRecovery";

interface RecoveryOptions {
  scope: PinDraftScope;
  draft: PinFormDraft;
  initial: PinFormDraft;
  tagInput: string;
  ready: boolean;
  eligible: boolean;
  getNewRequestId: () => string;
  apply: (record: RecoverablePinDraft) => void;
}

/** Only the user's explicit choice copies a stored draft into the live form. */
export function usePinDraftRecovery({ scope, draft, initial, tagInput, ready, eligible, getNewRequestId, apply }: RecoveryOptions) {
  const enabled = Platform.OS === "web" && eligible;
  const [available, setAvailable] = useState<RecoverablePinDraft | null>(null);
  const key = pinDraftKey(scope);
  const [checkedKey, setCheckedKey] = useState<string | null>(null);
  const boundKey = useRef<string | null>(null);
  const decision = useRef<"pending" | "active" | "finished">("pending");
  const requestId = useRef<string | null>(null);
  const lastInput = useRef("");
  const persist = () => {
    if (!enabled || !ready || boundKey.current !== key || decision.current !== "active") return;
    if (!hasPinRecoveryChanges(draft, initial, tagInput)) { clearRecoverablePinDraft(scope); return; }
    storeRecoverablePinDraft({ scope, draft, tagInput, requestId: scope.mode === "create" ? requestId.current : null, updatedAt: Date.now() });
  };
  const getRequestId = () => {
    requestId.current ??= getNewRequestId();
    // Synchronous storage precedes a request whose successful response could be lost.
    persist();
    return requestId.current;
  };
  useEffect(() => {
    if (!enabled || !ready || checkedKey === key || decision.current === "finished") return;
    setPinDraftAccount(scope.owner);
    const record = getRecoverablePinDraft(scope);
    boundKey.current = key;
    requestId.current = null;
    lastInput.current = "";
    decision.current = record ? "pending" : "active";
    setAvailable(record);
    setCheckedKey(key);
  }, [enabled, ready, checkedKey, key, scope]);
  useEffect(() => {
    if (!enabled || !ready || checkedKey !== key || decision.current !== "active") return;
    const input = JSON.stringify([draft, tagInput]);
    if (lastInput.current === input) return;
    lastInput.current = input;
    if (scope.mode === "create" && hasPinRecoveryChanges(draft, initial, tagInput)) {
      try { getRequestId(); } catch { /* Typing remains usable when the save UUID API is unavailable. */ }
    } else persist();
  });
  const resume = () => {
    if (!enabled || !ready || boundKey.current !== key || decision.current !== "pending") return;
    const record = getRecoverablePinDraft(scope);
    if (record) {
      requestId.current = record.requestId;
      apply(record);
    }
    decision.current = "active";
    setAvailable(null);
  };
  const discardOffer = () => {
    if (!enabled || !ready || boundKey.current !== key || decision.current !== "pending") return;
    clearRecoverablePinDraft(scope);
    decision.current = "active";
    requestId.current = null;
    setAvailable(null);
  };
  const finish = () => {
    decision.current = "finished";
    clearRecoverablePinDraft(scope);
    setAvailable(null);
  };
  const currentOffer = available && pinDraftKey(available.scope) === key ? available : null;
  return { available: enabled && ready ? currentOffer : null, resume, discardOffer, finish, getRequestId,
    locked: enabled && (!ready || checkedKey !== key || currentOffer !== null) };
}
