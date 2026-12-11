"use client";

/* The gallery's two maps, both on the generated district in geo.ts. */

import { useMemo } from "react";
import type { Map as MLMap } from "maplibre-gl";
import { CLINICS, TOWN_BOUNDS, WARDS, type LngLat } from "./geo";
import { MapFig, fc, type FC, type MapToggle } from "./MapFig";
import { int, pct, when } from "./fig";
import { hasModel, run } from "./models";
import { REQUEST_CATEGORIES, sample } from "./samples";

/* ── Clinic catchments and travel time ───────────────────────────────── */

const TRAVEL = [
  { to: 10, label: "Under 10 min", colour: "#a5d3c9" },
  { to: 20, label: "10 to 20", colour: "#4aa398" },
  { to: 30, label: "20 to 30", colour: "#1a6b76" },
  { to: Infinity, label: "Over 30", colour: "#11243f" },
];

export function ClinicMap() {
  const rows = useMemo(() => sample("clinic-catchments").rows(), []);
  const data = useMemo(() => {
    const byName = new Map(CLINICS.map((c) => [c.name, c]));
    const pts: FC["features"] = [], links: FC["features"] = [];
    let people = 0;
    const bands = TRAVEL.map(() => 0);
    for (const r of rows) {
      const at: LngLat = [Number(r.lon), Number(r.lat)], min = Number(r.travel_min), pop = Number(r.population);
      const b = TRAVEL.findIndex((t) => min < t.to);
      people += pop; bands[b] += pop;
      pts.push({ type: "Feature", properties: { id: r.settlement, pop, clinic: r.nearest_clinic, min, km: r.distance_km, band: b }, geometry: { type: "Point", coordinates: at } });
      links.push({ type: "Feature", properties: { band: b }, geometry: { type: "LineString", coordinates: [at, byName.get(String(r.nearest_clinic))!.at] } });
    }
    return { pts: fc(pts), links: fc(links), people, bands };
  }, [rows]);

  const toggles: MapToggle[] = [
    { id: "settlements", label: "Settlements", on: true, layers: ["cl-pts"] },
    { id: "links", label: "Catchment links", on: true, layers: ["cl-links"] },
    { id: "clinics", label: "Clinics", on: true, layers: ["cl-clinic-halo", "cl-clinic"] },
  ];
  const colour = ["match", ["get", "band"], 0, TRAVEL[0].colour, 1, TRAVEL[1].colour, 2, TRAVEL[2].colour, TRAVEL[3].colour] as unknown as string;
  const build = (m: MLMap) => {
    m.addSource("cl-pts", { type: "geojson", data: data.pts });
    m.addSource("cl-links", { type: "geojson", data: data.links });
    m.addSource("cl-clinics", { type: "geojson", data: fc(CLINICS.map((c) => ({ type: "Feature", properties: { name: c.name }, geometry: { type: "Point", coordinates: c.at } }))) });
    m.addLayer({ id: "cl-links", type: "line", source: "cl-links", paint: { "line-color": colour, "line-width": 0.8, "line-opacity": 0.42 } });
    m.addLayer({ id: "cl-pts", type: "circle", source: "cl-pts", paint: { "circle-color": colour, "circle-radius": ["interpolate", ["linear"], ["zoom"], 9, ["interpolate", ["linear"], ["sqrt", ["get", "pop"]], 6, 2, 80, 8], 13, ["interpolate", ["linear"], ["sqrt", ["get", "pop"]], 6, 5, 80, 22]], "circle-stroke-color": "#f8f5ec", "circle-stroke-width": 0.8, "circle-opacity": 0.92 } });
    m.addLayer({ id: "cl-clinic-halo", type: "circle", source: "cl-clinics", paint: { "circle-radius": 11, "circle-color": "#ffffff", "circle-stroke-color": "#11243f", "circle-stroke-width": 1.5 } });
    m.addLayer({ id: "cl-clinic", type: "circle", source: "cl-clinics", paint: { "circle-radius": 4.5, "circle-color": "#f05b40" } });
  };
  const within = (data.bands[0] + data.bands[1]) / data.people;

  return (
    <MapFig label="Map of settlements coloured by travel time to the nearest clinic" toggles={toggles} build={build} hover={["cl-clinic-halo", "cl-pts"]}
      labels={CLINICS.map((c) => ({ at: c.at, text: c.name.split(",")[0] }))}
      tip={(f) => (f.layer.id === "cl-clinic-halo" ? { title: String(f.properties.name), lines: ["Clinic"] } : { title: `Settlement ${f.properties.id}`, lines: [`${int(Number(f.properties.pop))} people`, `${f.properties.min} min to ${String(f.properties.clinic).split(",")[0]}`, `${f.properties.km} km by road`] })}
      cards={<>
        <div className="gl-card gl-card-legend">
          <p className="gl-card-h">Travel time to nearest clinic</p>
          <ul className="gl-ramp">{TRAVEL.map((t, i) => <li key={t.label}><i style={{ background: t.colour }} aria-hidden /><span>{t.label}</span><b>{pct(data.bands[i] / data.people)}</b></li>)}</ul>
          <p className="gl-card-n">Share of {int(data.people)} people. Circle area follows population.</p>
        </div>
        <div className="gl-card gl-card-stat"><b>{pct(within)}</b><span>of people live within 20 minutes of a clinic</span></div>
      </>} />
  );
}

/* ── Service requests, their density and their hot spots ─────────────── */

const CATS = ["#0756d6", "#b7791f", "#007c78", "#6b4fbb", "#d9482b"];
const CELL = 0.004, COLS = 24, ROWS = 15;
const DENSITY = ["#e7e3f4", "#c4bbe6", "#9a8ad3", "#6b4fbb", "#3f2a86"];
type HotOut = { cells: { row: number; col: number; value: number; z: number; band: "hot" | "cold" | "none" }[]; hot: number; cold: number };
export const HOTSPOT_MODEL = hasModel("hotspot-getis-ord") ? "hotspot-getis-ord" : null;

export function RequestMap() {
  const rows = useMemo(() => sample("service-requests").rows(), []);
  const data = useMemo(() => {
    const [x0, y0] = TOWN_BOUNDS[0];
    const grid = Array.from({ length: ROWS }, () => new Array<number>(COLS).fill(0));
    const top = Array.from({ length: ROWS * COLS }, () => new Map<string, number>());
    const count = new Map<string, number>(REQUEST_CATEGORIES.map((c) => [c, 0]));
    const pts: FC["features"] = rows.map((r) => {
      const lon = Number(r.lon), lat = Number(r.lat);
      const c = Math.min(COLS - 1, Math.floor((lon - x0) / CELL)), rr = Math.min(ROWS - 1, Math.floor((lat - y0) / CELL));
      grid[rr][c]++;
      const cat = String(r.category);
      top[rr * COLS + c].set(cat, (top[rr * COLS + c].get(cat) ?? 0) + 1);
      count.set(cat, (count.get(cat) ?? 0) + 1);
      return { type: "Feature", properties: { id: r.request_id, cat: REQUEST_CATEGORIES.indexOf(cat as (typeof REQUEST_CATEGORIES)[number]), category: cat, opened: r.opened, status: r.status, ward: r.ward }, geometry: { type: "Point", coordinates: [lon, lat] } };
    });
    const hot = HOTSPOT_MODEL ? run<HotOut>(HOTSPOT_MODEL, { grid, level: 0.95 }) : null;
    const max = Math.max(...grid.flat());
    const cells: FC["features"] = [];
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
      const n = grid[r][c];
      const h = hot?.cells.find((k) => k.row === r && k.col === c);
      const lead = [...top[r * COLS + c].entries()].sort((a, b) => b[1] - a[1])[0];
      const a = x0 + c * CELL, b = y0 + r * CELL;
      cells.push({ type: "Feature", properties: { n, k: Math.min(4, Math.floor((n / (max + 1)) * 5)), z: h ? Math.round(h.z * 10) / 10 : 0, hot: h?.band === "hot" ? 1 : 0, lead: lead ? lead[0] : "" }, geometry: { type: "Polygon", coordinates: [[[a, b], [a + CELL, b], [a + CELL, b + CELL], [a, b + CELL], [a, b]]] } });
    }
    return { pts: fc(pts), cells: fc(cells), count, hot, max };
  }, [rows]);

  const toggles: MapToggle[] = [
    { id: "points", label: "Requests", on: true, layers: ["rq-pts"] },
    { id: "grid", label: "Density grid", on: false, layers: ["rq-grid"] },
    ...(data.hot ? [{ id: "hot", label: "Hot spots", on: true, layers: ["rq-hot", "rq-hot-edge"] }] : []),
    { id: "wards", label: "Ward boundaries", on: true, layers: ["rq-wards"] },
  ];
  const build = (m: MLMap) => {
    m.addSource("rq-cells", { type: "geojson", data: data.cells });
    m.addSource("rq-pts", { type: "geojson", data: data.pts });
    m.addSource("rq-wards", { type: "geojson", data: fc(WARDS.map((w) => ({ type: "Feature", properties: { name: w.name }, geometry: { type: "Polygon", coordinates: [w.ring] } }))) });
    m.addLayer({ id: "rq-grid", type: "fill", source: "rq-cells", filter: [">", ["get", "n"], 0], paint: { "fill-color": ["match", ["get", "k"], 0, DENSITY[0], 1, DENSITY[1], 2, DENSITY[2], 3, DENSITY[3], DENSITY[4]], "fill-opacity": 0.86, "fill-outline-color": "#f1ecdf" } });
    m.addLayer({ id: "rq-hot", type: "fill", source: "rq-cells", filter: ["==", ["get", "hot"], 1], paint: { "fill-color": "#f05b40", "fill-opacity": 0.16 } });
    m.addLayer({ id: "rq-wards", type: "line", source: "rq-wards", paint: { "line-color": "#11243f", "line-opacity": 0.4, "line-width": 1 } });
    m.addLayer({ id: "rq-pts", type: "circle", source: "rq-pts", paint: { "circle-color": ["match", ["get", "cat"], 0, CATS[0], 1, CATS[1], 2, CATS[2], 3, CATS[3], CATS[4]], "circle-radius": ["interpolate", ["linear"], ["zoom"], 11, 2.2, 15, 6], "circle-opacity": 0.78, "circle-stroke-color": "#ffffff", "circle-stroke-width": ["interpolate", ["linear"], ["zoom"], 11, 0.3, 15, 1] } });
    m.addLayer({ id: "rq-hot-edge", type: "line", source: "rq-cells", filter: ["==", ["get", "hot"], 1], paint: { "line-color": "#c2371c", "line-width": 1.6 } });
  };

  return (
    <MapFig label="Map of service requests in twelve wards" bounds={TOWN_BOUNDS} toggles={toggles} build={build} hover={["rq-pts", "rq-grid", "rq-hot"]} maxZoom={16}
      labels={WARDS.map((w) => ({ at: [w.ring[3][0] + 0.0048, w.ring[3][1] - 0.0034] as LngLat, text: w.name, tone: "quiet" as const }))}
      tip={(f) => (f.layer.id === "rq-pts"
        ? { title: `${f.properties.category}`, lines: [`${f.properties.id}, ${f.properties.ward}`, `Opened ${when(String(f.properties.opened))}`, String(f.properties.status)] }
        : { title: `${f.properties.n} requests in this cell`, lines: [f.properties.lead ? `Most common: ${f.properties.lead}` : "", data.hot ? `Gi* z-score ${f.properties.z}${f.properties.hot ? ", hot spot" : ""}` : ""].filter(Boolean) })}
      cards={
        <div className="gl-card gl-card-legend">
          <p className="gl-card-h">Request category</p>
          <ul className="gl-ramp">{REQUEST_CATEGORIES.map((c, i) => <li key={c}><i className="is-dot" style={{ background: CATS[i] }} aria-hidden /><span>{c}</span><b>{int(data.count.get(c) ?? 0)}</b></li>)}</ul>
          {data.hot ? <p className="gl-card-n"><i className="gl-hot-key" aria-hidden />{data.hot.hot} of {ROWS * COLS} grid cells are hot spots at 95% confidence.</p> : null}
        </div>
      } />
  );
}
