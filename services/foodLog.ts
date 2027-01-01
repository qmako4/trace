// Small helpers over scan_history rows. Nutrition on a row is per 100 g
// or 100 ml, and `portions` is how many of those were eaten. Meal photos
// store the whole meal with portions = 1.

import type { ScanHistoryRow } from "@/types";

export function isPhotoRow(row: ScanHistoryRow): boolean {
  return row.barcode.startsWith("photo-");
}

export function isToday(iso: string): boolean {
  return new Date(iso).toDateString() === new Date().toDateString();
}

export function eatenToday(rows: ScanHistoryRow[]): ScanHistoryRow[] {
  return rows.filter((r) => r.logged && isToday(r.scored_at));
}

export function rowKcal(row: ScanHistoryRow): number {
  return Math.round((row.kcal ?? 0) * (row.portions ?? 1));
}

// Newest first, one entry per product.
export function recentProducts(rows: ScanHistoryRow[]): ScanHistoryRow[] {
  const seen = new Set<string>();
  return rows.filter((r) => {
    if (isPhotoRow(r) || seen.has(r.barcode)) return false;
    seen.add(r.barcode);
    return true;
  });
}
