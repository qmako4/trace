import { useQuery } from "@tanstack/react-query";
import { getCurrentAirQuality } from "@/services/airQuality";
import { DEMO_AIR_QUALITY, hasAirQualityKey, isDemoMode } from "@/services/demoMode";
import { useLocation } from "@/store/location";

export function useAirQuality() {
  const lat = useLocation((s) => s.lat);
  const lng = useLocation((s) => s.lng);

  return useQuery({
    queryKey: ["air", lat, lng, hasAirQualityKey],
    queryFn: async () => {
      // Canned AQI only in demo mode. With a real backend but no Google
      // key the card shows "Unavailable" rather than a made-up number.
      if (!hasAirQualityKey) {
        if (isDemoMode) return DEMO_AIR_QUALITY;
        throw new Error("Air quality is not configured");
      }
      if (lat === null || lng === null) throw new Error("No location set");
      return getCurrentAirQuality(lat, lng);
    },
    enabled:
      (!hasAirQualityKey && isDemoMode) || (hasAirQualityKey && lat !== null && lng !== null),
    retry: hasAirQualityKey ? 1 : false,
    staleTime: 15 * 60 * 1000,
  });
}
