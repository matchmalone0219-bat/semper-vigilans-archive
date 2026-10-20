import data from "@/data/gct-regions.json";

export type TransitRegionId = keyof typeof data.regions;
export type TransitStation = (typeof data.regions.uptown.stations)[number];
export const TRANSIT_REGIONS = data.regions;
export const TRANSIT_LINES = data.lines;

export function getTransitStationDisplayName(station: TransitStation, isZh: boolean) {
  if (!isZh) return station.nameEn;
  return station.nameZh.replace(/（字样待辨）/g, "");
}
