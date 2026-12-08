// Guest-first auth. The app opens straight to Home with no account.
// Features that genuinely need an account (saving, synced history,
// personal targets) call requireAccount(); guests get a dismissible
// sheet explaining why, signed-in users just proceed.

import { create } from "zustand";

interface AccountGateState {
  visible: boolean;
  reason: string | null;
  open: (reason?: string) => void;
  close: () => void;
}

export const useAccountGate = create<AccountGateState>((set) => ({
  visible: false,
  reason: null,
  open: (reason) => set({ visible: true, reason: reason ?? null }),
  close: () => set({ visible: false }),
}));
