// Guest-first auth. The app opens straight to Home with no account.
// Features that need an account call requireAccount(); guests get a
// dismissible sheet explaining why, signed-in users just proceed. If the
// guest signs up from that sheet, the thing they tapped is then done.

import { create } from "zustand";

interface AccountGateState {
  visible: boolean;
  reason: string | null;
  pending: (() => void) | null;
  open: (reason?: string, pending?: () => void) => void;
  close: () => void; // hide the sheet, keep the pending action (going to sign up)
  dismiss: () => void; // "Not now"
  runPending: () => void;
}

export const useAccountGate = create<AccountGateState>((set, get) => ({
  visible: false,
  reason: null,
  pending: null,
  open: (reason, pending) =>
    set({ visible: true, reason: reason ?? null, pending: pending ?? null }),
  close: () => set({ visible: false }),
  dismiss: () => set({ visible: false, pending: null }),
  runPending: () => {
    const { pending } = get();
    set({ pending: null });
    pending?.();
  },
}));
