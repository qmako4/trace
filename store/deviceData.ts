// What a guest builds up without an account, kept on this phone only:
// scans, foods added to today, flagged ingredients and the daily goal.
// Signed-in scans, foods and targets go to Supabase instead (see
// hooks/useScan.ts). Saved products need an account but are still stored
// here, per account, until there is a saved_products table.

import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Flag } from "@/services/ingredients";
import type { DEFAULT_TARGETS } from "@/services/dailyTargets";
import type { ScanHistoryRow } from "@/types";

const MAX_ROWS = 300;

export interface SavedProduct {
  barcode: string;
  name: string;
  brand: string | null;
  imageUrl: string | null;
  score: number | null;
  partialScore?: number | null;
}

interface DeviceDataState {
  rows: ScanHistoryRow[];
  flags: Flag[];
  targets: Partial<typeof DEFAULT_TARGETS>;
  saved: Record<string, SavedProduct[]>; // user id → products
  packIngredients: Record<string, string>; // barcode → text from the pack
  setPackIngredients: (barcode: string, text: string | null) => void;
  addRow: (row: ScanHistoryRow) => void;
  removeRow: (id: string) => void;
  toggleFlag: (flag: Flag) => void;
  setTargets: (targets: Partial<typeof DEFAULT_TARGETS>) => void;
  toggleSaved: (userId: string, product: SavedProduct) => void;
}

export const useDeviceData = create<DeviceDataState>()(
  persist(
    (set) => ({
      rows: [],
      flags: [],
      targets: {},
      saved: {},
      packIngredients: {},
      setPackIngredients: (barcode, text) =>
        set((s) => {
          const next = { ...s.packIngredients };
          if (text) next[barcode] = text;
          else delete next[barcode];
          return { packIngredients: next };
        }),
      addRow: (row) =>
        set((s) => {
          // Looking at the same product again replaces its earlier scan.
          const rest = row.logged
            ? s.rows
            : s.rows.filter((r) => r.logged || r.barcode !== row.barcode);
          return { rows: [row, ...rest].slice(0, MAX_ROWS) };
        }),
      removeRow: (id) => set((s) => ({ rows: s.rows.filter((r) => r.id !== id) })),
      toggleFlag: (flag) =>
        set((s) => ({
          flags: s.flags.includes(flag) ? s.flags.filter((f) => f !== flag) : [...s.flags, flag],
        })),
      setTargets: (targets) => set((s) => ({ targets: { ...s.targets, ...targets } })),
      toggleSaved: (userId, product) =>
        set((s) => {
          const mine = s.saved[userId] ?? [];
          const has = mine.some((p) => p.barcode === product.barcode);
          return {
            saved: {
              ...s.saved,
              [userId]: has
                ? mine.filter((p) => p.barcode !== product.barcode)
                : [product, ...mine],
            },
          };
        }),
    }),
    {
      name: "trace-device-data",
      version: 1,
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
