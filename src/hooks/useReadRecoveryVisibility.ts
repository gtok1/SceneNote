import { useIsFocused } from "@react-navigation/native";
import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";

import { readRecoveryVisible } from "@/utils/readRetry";

// A read recovery control appears only when recovery is needed and stays for this visit once shown or pressed,
// so focus is never dropped (docs/160 D-9, docs/143 F-2).
export function useReadRecoveryVisibility(needsRecovery: boolean, scopeKey: string | null) {
  const focused = useIsFocused();
  const [stickyScope, setStickyScope] = useState<string | null>(null);
  const keep = useCallback(() => {
    if (scopeKey !== null) setStickyScope(scopeKey);
  }, [scopeKey]);

  useEffect(() => {
    if (focused && needsRecovery) keep();
  }, [focused, keep, needsRecovery]);
  useEffect(() => {
    setStickyScope(current => current === scopeKey ? current : null);
  }, [scopeKey]);
  useFocusEffect(useCallback(() => () => setStickyScope(null), []));

  return { visible: readRecoveryVisible({ needsRecovery, stickyScope, scopeKey }), keep };
}
