import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getProductByBarcode } from "@/services/openFoodFacts";
import { withPackIngredients } from "@/services/packIngredients";
import { partialScore, scoreIfKnown } from "@/services/scoring";
import { supabase } from "@/services/supabase";
import { isDemoMode } from "@/services/demoMode";
import { useAuth } from "@/store/auth";
import { useDeviceData } from "@/store/deviceData";
import type { OFFProduct, PartialScore, ScanHistoryRow, TraceScore } from "@/types";

export interface ScanResult {
  product: OFFProduct;
  // Null when there's no processing group, see services/scoring.ts.
  score: TraceScore | null;
  // Nutrition only. Set when there's no full score but there is enough nutrition.
  partial: PartialScore | null;
}

// The part of a history row that describes the food itself.
export type FoodItem = Pick<
  ScanHistoryRow,
  | "barcode"
  | "product_name"
  | "brand"
  | "score"
  | "partial_score"
  | "nova_classification"
  | "product_image_url"
  | "kcal"
  | "protein_g"
  | "carbs_g"
  | "fat_g"
>;

export function foodItemFrom({ product, score, partial }: ScanResult, barcode: string): FoodItem {
  const n = product.nutriments;
  const kcal = n["energy-kcal_100g"];
  return {
    barcode,
    product_name: product.product_name || null,
    brand: product.brands || null,
    score: score?.score ?? null,
    partial_score: partial?.score ?? null,
    nova_classification: product.nova_group ?? null,
    product_image_url: product.image_front_url ?? product.image_url ?? null,
    kcal: typeof kcal === "number" ? Math.round(kcal) : null,
    protein_g: n.proteins_100g ?? null,
    carbs_g: n.carbohydrates_100g ?? null,
    fat_g: n.fat_100g ?? null,
  };
}

function localRow(item: FoodItem, portions: number, logged: boolean): ScanHistoryRow {
  return {
    ...item,
    id: `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    user_id: "local",
    scored_at: new Date().toISOString(),
    bought_from: null,
    portions,
    meal: null,
    logged,
  };
}

// Guests (and builds with no backend) keep rows on the phone. Signed-in
// users' rows go to Supabase.
async function storeRow(food: FoodItem, portions: number, logged: boolean): Promise<void> {
  // Callers may pass a whole history row. Copy only the food, or the old
  // row's id and date would come along and the insert would clash.
  const item: FoodItem = {
    barcode: food.barcode,
    product_name: food.product_name,
    brand: food.brand,
    score: food.score,
    nova_classification: food.nova_classification,
    product_image_url: food.product_image_url,
    kcal: food.kcal,
    protein_g: food.protein_g,
    carbs_g: food.carbs_g,
    fat_g: food.fat_g,
  };
  const userId = useAuth.getState().user?.id;
  if (isDemoMode || !userId) {
    useDeviceData.getState().addRow(
      localRow({ ...item, partial_score: food.partial_score ?? null }, portions, logged),
    );
    return;
  }
  const { error } = await supabase
    .from("scan_history")
    .insert({ ...item, user_id: userId, bought_from: null, portions, logged });
  if (error) throw error;
}

export function useScan() {
  const qc = useQueryClient();

  return useMutation<ScanResult, Error, { barcode: string }>({
    mutationFn: async ({ barcode }) => {
      const found = await getProductByBarcode(barcode);
      // The live API leaves out fields it has no value for.
      const listed: OFFProduct = {
        ...found,
        nova_group: found.nova_group ?? null,
        nutriments: found.nutriments ?? {},
      };
      const pack = useDeviceData.getState().packIngredients[barcode];
      const product = withPackIngredients(listed, pack);
      const score = scoreIfKnown(product, "supermarket");
      const result = { product, score, partial: score ? null : partialScore(product) };
      // Failing to keep the history shouldn't hide the result.
      await storeRow(foodItemFrom(result, barcode), 1, false).catch((e) => {
        if (__DEV__) console.warn("[Trace] couldn't store scan:", e);
      });
      return result;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["scan-history"] }),
  });
}

export function useAddFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ item, portions }: { item: FoodItem; portions: number }) =>
      storeRow(item, portions, true),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["scan-history"] }),
  });
}

export function useRemoveFood() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: ScanHistoryRow) => {
      if (row.id.startsWith("local-")) {
        useDeviceData.getState().removeRow(row.id);
        return;
      }
      // Stays in the scan history, just no longer counted as eaten.
      const { error } = await supabase
        .from("scan_history")
        .update({ logged: false })
        .eq("id", row.id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["scan-history"] }),
  });
}

// Everything scanned or eaten, newest first: the account's rows plus
// anything added on this phone before signing in.
export function useScanHistory() {
  const userId = useAuth((s) => s.user?.id);
  const local = useDeviceData((s) => s.rows);
  const remote = useQuery({
    queryKey: ["scan-history", userId],
    queryFn: async (): Promise<ScanHistoryRow[]> => {
      if (!userId) return [];
      const { data, error } = await supabase
        .from("scan_history")
        .select("*")
        .eq("user_id", userId)
        .order("scored_at", { ascending: false })
        .limit(200);
      if (error) throw error;
      return (data ?? []) as ScanHistoryRow[];
    },
    enabled: !isDemoMode && !!userId,
  });
  const rows = useMemo(
    () =>
      [...local, ...(remote.data ?? [])].sort((a, b) => b.scored_at.localeCompare(a.scored_at)),
    [local, remote.data],
  );
  return { rows, isError: remote.isError };
}
