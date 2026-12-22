import type { Palette } from "@/components/map/basemap";

/* What every map in the app is drawn on. */
export const GLYPHS = "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf";
export const ATTRIBUTION = "© OpenStreetMap contributors · OpenFreeMap";
/* The app's ground: white roads on a quiet blue-grey, soft blue water, grey type. No paper, no sepia, no ornament. */
export const GROUND: Palette = {
  name: "paper", bg: "#f1f4f9", water: "#d6e2f5", land: "#f1f4f9", park: "#e9eef4", building: "#e6eaf1",
  road: "#ffffff", roadMajor: "#ffffff", roadCasing: "#dde3ec", rail: "rgba(11,30,61,0.10)", boundary: "rgba(11,30,61,0.18)",
  label: "#6b7486", labelHalo: "#ffffff", labelOpacity: 0.95, labels: true, showRoadNames: true, minorRoads: true, buildings: true,
  cellEdge: "#ffffff", ink: "#0b1e3d", dim: "rgba(11,30,61,0.55)", seq: [], att: [], arv: "#2457ce", hatch: "rgba(11,30,61,0.3)", feed: "#2457ce",
};
