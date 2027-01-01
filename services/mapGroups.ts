// Groups farms whose pins would overlap at the current zoom, so the map
// shows one pin with a count instead of a pile.

import type { RawMilkFarm } from "./rawMilk";

export interface MapRegion {
  latitude: number;
  longitude: number;
  latitudeDelta: number;
  longitudeDelta: number;
}

export interface FarmGroup {
  key: string;
  lat: number;
  lng: number;
  farms: RawMilkFarm[];
}

// Pins closer than this many points are joined.
export const PIN_GAP = 46;
const SAME_POSTCODE_STEP = 0.0015; // about 100 metres

interface Point {
  x: number;
  y: number;
  farms: RawMilkFarm[];
}

const toX = (lng: number) => (lng + 180) / 360;
const toY = (lat: number) =>
  0.5 - Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) / (2 * Math.PI);
const toLng = (x: number) => x * 360 - 180;
const toLat = (y: number) => (Math.atan(Math.sinh(Math.PI * (1 - 2 * y))) * 180) / Math.PI;

// Zoom in half steps, so groups hold still while the map is panned.
export function zoomStep(region: MapRegion, width: number): number {
  return Math.round(2 * Math.log2((width * 360) / region.longitudeDelta / 256)) / 2;
}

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

export function groupFarms(farms: RawMilkFarm[], zoom: number): FarmGroup[] {
  const gap = PIN_GAP / (256 * 2 ** zoom);
  let points: Point[] = farms.map((f) => ({ x: toX(f.lng), y: toY(f.lat), farms: [f] }));
  // Joining moves a group's centre, so repeat until nothing overlaps.
  for (let before = -1; before !== points.length;) {
    before = points.length;
    points = joinOnce(points, gap);
  }
  return points.map((p) => ({
    key: p.farms.map((f) => f.id).join("+"),
    lat: toLat(p.y),
    lng: toLng(p.x),
    farms: p.farms,
  }));
}

function joinOnce(points: Point[], gap: number): Point[] {
  const out: Point[] = [];
  for (const p of points) {
    const near = out.find((o) => Math.hypot(o.x - p.x, o.y - p.y) < gap);
    if (!near) {
      out.push({ ...p });
      continue;
    }
    const a = near.farms.length;
    const b = p.farms.length;
    near.x = (near.x * a + p.x * b) / (a + b);
    near.y = (near.y * a + p.y * b) / (a + b);
    near.farms = [...near.farms, ...p.farms];
  }
  return out;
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
