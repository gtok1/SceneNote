import { useEffect, useState } from "react";

/** True once `active` has stayed true for `ms` under the same `resetKey`; stays true until the key changes (docs/162 D-3). */
export function useHoldDeadline(active: boolean, ms: number, resetKey: string): boolean {
  const [expiredKey, setExpiredKey] = useState<string | null>(null);
  const expired = expiredKey === resetKey;

  useEffect(() => {
    if (expiredKey !== null && expiredKey !== resetKey) setExpiredKey(null);
  }, [expiredKey, resetKey]);

  useEffect(() => {
    if (!active || expired) return;
    const timer = setTimeout(() => setExpiredKey(resetKey), ms);
    return () => clearTimeout(timer);
  }, [active, expired, ms, resetKey]);

  return expired;
}
