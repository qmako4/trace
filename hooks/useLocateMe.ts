// Finds the phone's position, only when the user taps to allow it. The
// place name comes from the phone's own geocoder. The position alone is
// enough for the maps, so a failed name lookup isn't an error.

import { useCallback, useState } from "react";
import * as Location from "expo-location";
import { useLocation } from "@/store/location";

export type LocateResult = "ready" | "denied" | "error";

export function useLocateMe() {
  const [locating, setLocating] = useState(false);

  const locate = useCallback(async (): Promise<LocateResult> => {
    setLocating(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") return "denied";
      const { coords } = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const lat = coords.latitude;
      const lng = coords.longitude;
      const place = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lng })
        .then((r) => r[0] ?? null)
        .catch(() => null);
      const { clearOverride, setCurrent } = useLocation.getState();
      clearOverride(); // asking for "near me" beats an earlier picked area
      setCurrent({
        lat,
        lng,
        postcode: place?.postalCode ?? null,
        city: place?.city ?? place?.subregion ?? "Near me",
        region: place?.region ?? place?.country ?? "",
        country: place?.isoCountryCode ?? "",
      });
      return "ready";
    } catch {
      return "error";
    } finally {
      setLocating(false);
    }
  }, []);

  return { locating, locate };
}
