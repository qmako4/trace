import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { create } from "zustand";
import { getProductByBarcode } from "@/services/openFoodFacts";
import { calculateTraceScore } from "@/services/scoring";
import { supabase } from "@/services/supabase";
import { isDemoMode, DEMO_SCAN_HISTORY } from "@/services/demoMode";
import { useAuth } from "@/store/auth";
import type { OFFProduct, ScanHistoryRow, TraceScore } from "@/types";

export interface ScanResult {
  product: OFFProduct;
  score: TraceScore;
  scanId: string | null;
}

// In-memory scan history for demo mode. Real mode goes to Supabase.
interface DemoHistoryState {
  rows: ScanHistoryRow[];
  push: (row: ScanHistoryRow) => void;
}
const useDemoHistory = create<DemoHistoryState>((set) => ({
  rows: DEMO_SCAN_HISTORY,
  push: (row) => set((state) => ({ rows: [row, ...state.rows] })),
}));

export function useScan() {
  const userId = useAuth((s) => s.user?.id);
  const qc = useQueryClient();
  const pushDemo = useDemoHistory((s) => s.push);

  return useMutation<ScanResult, Error, { barcode: string; boughtFrom?: string }>({
    mutationFn: async ({ barcode, boughtFrom }) => {
      // Open Food Facts is keyless — always try the real call first.
      // An unknown barcode throws ProductNotFoundError; the result screen
      // shows an honest "not found" state instead of a made-up product.
      const product: OFFProduct = await getProductByBarcode(barcode);
      const score: TraceScore = calculateTraceScore(product, "supermarket");

      // Nutrition from the OFF product nutriments. These are per 100 g;
      // one "portion" is logged as 100 g until serving sizes are added.
      const kcal = product.nutriments["energy-kcal_100g"] ?? null;
      const protein_g = product.nutriments.proteins_100g ?? null;
      const carbs_g = product.nutriments.carbohydrates_100g ?? null;
      const fat_g = product.nutriments.fat_100g ?? null;

      let scanId: string | null = null;

      if (isDemoMode) {
        const id = `scan-${Date.now()}`;
        scanId = id;
        pushDemo({
          id,
          user_id: "demo-user",
          barcode,
          product_name: product.product_name,
          brand: product.brands,
          score: score.score,
          nova_classification: product.nova_group,
          product_image_url: product.image_front_url ?? product.image_url,
          scored_at: new Date().toISOString(),
          bought_from: boughtFrom ?? null,
          kcal,
          protein_g,
          carbs_g,
          fat_g,
          portions: 1,
          meal: null,
          logged: false,
        });
      } else if (userId) {
        const { data, error } = await supabase
          .from("scan_history")
          .insert({
            user_id: userId,
            barcode,
            product_name: product.product_name,
            brand: product.brands,
            score: score.score,
            nova_classification: product.nova_group,
            product_image_url: product.image_front_url ?? product.image_url,
            bought_from: boughtFrom ?? null,
            kcal,
            protein_g,
            carbs_g,
            fat_g,
            portions: 1,
            logged: false,
          })
          .select("id")
          .single();
        if (error) throw error;
        scanId = (data as { id: string } | null)?.id ?? null;
      }

      return { product, score, scanId };
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["scan-history"] });
      qc.invalidateQueries({ queryKey: ["today-summary"] });
    },
  });
}

export function useScanHistory(limit = 20) {
  const userId = useAuth((s) => s.user?.id);
  const demoRows = useDemoHistory((s) => s.rows);
  return useQuery({
    queryKey: ["scan-history", userId, limit, isDemoMode, demoRows.length],
    queryFn: async (): Promise<ScanHistoryRow[]> => {
      if (isDemoMode) return demoRows.slice(0, limit);
      if (!userId) return [];
      const { data, error } = await supabase
        .from("scan_history")
        .select("*")
        .eq("user_id", userId)
        .order("scored_at", { ascending: false })
        .limit(limit);
      if (error) throw error;
      return (data ?? []) as ScanHistoryRow[];
    },
    enabled: isDemoMode || !!userId,
  });
}
