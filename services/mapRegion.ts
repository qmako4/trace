// Sums for the raw milk map: which area to show and how big the pins are.

import type { RawMilkFarm } from "./rawMilk";

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

// Every farm has its own pin at every zoom. Pins are dots across the whole
// UK, where bottles would hide each other, and grow into bottles closer in.
export type PinSize = "dot" | "small" | "full";

export function pinSize(region: MapRegion, width: number): PinSize {
  const across = (region.longitudeDelta / width) * 390; // degrees on a usual phone
  if (across > 4) return "dot";
  return across > 1.2 ? "small" : "full";
}

const SAME_POSTCODE_STEP = 0.0015; // about 100 metres

// Farms that share a postcode share a pin position, and no amount of zoom
// would part them. Nudge the second one east.
export function spreadSamePlace(farms: RawMilkFarm[]): RawMilkFarm[] {
  const seen = new Map<string, number>();
  return farms.map((farm) => {
    const place = `${farm.lat},${farm.lng}`;
    const n = seen.get(place) ?? 0;
    seen.set(place, n + 1);
    return n === 0 ? farm : { ...farm, lng: farm.lng + n * SAME_POSTCODE_STEP };
  });
}

// The area that shows all these places with room around them.
export function regionAround(places: Array<{ lat: number; lng: number }>, min = 0.008): MapRegion {
  const lats = places.map((p) => p.lat);
  const lngs = places.map((p) => p.lng);
  const south = Math.min(...lats);
  const north = Math.max(...lats);
  const west = Math.min(...lngs);
  const east = Math.max(...lngs);
  return {
    latitude: (south + north) / 2,
    longitude: (west + east) / 2,
    latitudeDelta: Math.max((north - south) * 1.5, min),
    longitudeDelta: Math.max((east - west) * 1.5, min),
  };
}

// The region to ask for so that `area` fills the part of the map left
// showing when something covers the bottom `cover` points of it.
export function regionAbove(
  area: MapRegion,
  width: number,
  height: number,
  cover: number,
): MapRegion {
  const squash = Math.cos((area.latitude * Math.PI) / 180);
  const showing = Math.max(height - cover, 1);
  const perPoint = Math.max(area.longitudeDelta / width, area.latitudeDelta / squash / showing);
  return {
    latitude: area.latitude - (cover / 2) * perPoint * squash,
    longitude: area.longitude,
    latitudeDelta: perPoint * squash * height,
    longitudeDelta: perPoint * width,
  };
}
