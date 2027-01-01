// Farms registered to sell raw drinking milk, from the Food Standards
// Agency list (England, Wales and Northern Ireland), kept in
// data/raw-milk-farms.json. Selling it is not allowed in Scotland.

import data from "@/data/raw-milk-farms.json";
import hours from "@/data/raw-milk-hours.json";

export interface RawMilkFarm {
  id: string;
  name: string;
  address: string;
  postcode: string;
  animals: string;
  visited: string | null;
  hygiene: string | null;
  lat: number;
  lng: number;
}

export const RAW_MILK_FARMS: RawMilkFarm[] = data.farms;
export const RAW_MILK_LIST_DATE = data._meta.list_date;
export const OGL_CREDIT = data._meta.licence;

export interface FarmHours {
  what: string; // what the times are for, such as "Farm shop"
  lines: string[];
  source: string;
  checked: string;
}

const HOURS: Record<string, FarmHours | undefined> = hours.farms;

export function farmHours(id: string): FarmHours | null {
  return HOURS[id] ?? null;
}

export function milesBetween(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const a =
    Math.sin(rad(lat2 - lat1) / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2;
  return 7917.5 * Math.asin(Math.sqrt(a));
}

export function aboutMiles(miles: number): string {
  return miles < 1.5 ? "About 1 mile" : `About ${Math.round(miles)} miles`;
}

export function longDate(iso: string): string {
  return new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function farmsByDistance(
  lat: number,
  lng: number,
): Array<{ farm: RawMilkFarm; miles: number }> {
  return RAW_MILK_FARMS.map((farm) => ({
    farm,
    miles: milesBetween(lat, lng, farm.lat, farm.lng),
  })).sort((a, b) => a.miles - b.miles);
}

export interface FarmNearby {
  farm: RawMilkFarm;
  miles: number | null;
}

// Farms whose name, address, postcode or animals contain every word typed.
// Closest first when we know where you are, otherwise by name.
export function findFarms(query: string, you: { lat: number; lng: number } | null): FarmNearby[] {
  const words = query
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  const all = you
    ? farmsByDistance(you.lat, you.lng)
    : [...RAW_MILK_FARMS]
        .sort((a, b) => a.name.localeCompare(b.name))
        .map((farm) => ({ farm, miles: null }));
  return all.filter(({ farm }) => {
    const text = `${farm.name} ${farm.address} ${farm.postcode} ${farm.animals}`.toLowerCase();
    return words.every((w) => text.includes(w));
  });
}
