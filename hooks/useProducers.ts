import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProducersNearby,
  getProducerById,
  getSavedProducers,
  toggleSaveProducer,
} from "@/services/producers";
import { getOsmProducersNearby, haversineKm, mergeProducers } from "@/services/osmProducers";
import { RAW_MILK_FARMS } from "@/services/rawMilk";
import { isDemoMode } from "@/services/demoMode";
import { useLocation } from "@/store/location";
import { useAuth } from "@/store/auth";
import type { ProducerNearbyRow } from "@/types";

export function useProducersNearby(radiusKm = 50) {
  const lat = useLocation((s) => s.lat);
  const lng = useLocation((s) => s.lng);

  return useQuery({
    queryKey: ["producers", "nearby", lat, lng, radiusKm, isDemoMode],
    queryFn: async () => {
      if (lat === null || lng === null) throw new Error("No location set");
      // Verified producers from Supabase, OpenStreetMap food places, and
      // the FSA raw milk farms. Supabase rows win when a place is in both.
      const farms: ProducerNearbyRow[] = RAW_MILK_FARMS.map((f) => ({
        id: f.id,
        name: f.name,
        producer_type: "raw_milk" as const,
        lat: f.lat,
        lng: f.lng,
        postcode: f.postcode,
        address: f.address,
        photo_urls: null,
        verified: false,
        distance_km: haversineKm(lat, lng, f.lat, f.lng),
      }));
      const [verified, osm] = await Promise.all([
        isDemoMode ? [] : getProducersNearby(lat, lng, radiusKm),
        getOsmProducersNearby(lat, lng, radiusKm),
      ]);
      return mergeProducers(mergeProducers(verified, farms), osm).filter(
        (p) => p.distance_km <= radiusKm,
      );
    },
    enabled: lat !== null && lng !== null,
    staleTime: 60 * 60 * 1000,
  });
}

export function useProducer(id: string | undefined) {
  return useQuery({
    queryKey: ["producer", id, isDemoMode],
    queryFn: () => {
      if (!id) throw new Error("No producer id");
      if (isDemoMode) return null;
      return getProducerById(id);
    },
    enabled: !!id,
  });
}

export function useSavedProducersList() {
  const userId = useAuth((s) => s.user?.id);

  return useQuery({
    queryKey: ["saved-producers", userId],
    queryFn: () => (userId ? getSavedProducers(userId) : []),
    enabled: !isDemoMode && !!userId,
  });
}

export function useToggleSaveProducer() {
  const userId = useAuth((s) => s.user?.id);
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (producerId: string) => {
      if (!userId) throw new Error("Not signed in");
      return toggleSaveProducer(userId, producerId);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["saved-producers"] });
    },
  });
}
