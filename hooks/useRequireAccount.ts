import { useCallback } from "react";
import { useAuth } from "@/store/auth";
import { useAccountGate } from "@/store/accountGate";

// Returns a guard: runs the action when signed in, otherwise shows the
// account sheet with a short reason ("to save producers").
export function useRequireAccount() {
  const session = useAuth((s) => s.session);
  const open = useAccountGate((s) => s.open);
  return useCallback(
    (reason: string, action?: () => void) => {
      if (session) {
        action?.();
        return true;
      }
      open(reason, action);
      return false;
    },
    [session, open],
  );
}

export function useIsGuest(): boolean {
  return useAuth((s) => !s.session);
}
