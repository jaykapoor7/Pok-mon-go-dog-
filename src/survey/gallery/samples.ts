/* The gallery's sample datasets. Each is produced by a seeded generator,
   so the same rows come out on the server, in the browser and in the
   Studio workspace, which reads GALLERY_SAMPLES to open a piece's data.
   None of it describes a real place, organisation or person. */

import { CLINICS, EAST, KM, NORTH, SOUTH, TOWN, WEST, WARDS, day, hour, km, r5, rng, wardAt, type LngLat } from "./geo";

export type SampleColumnType = "text" | "number" | "date" | "lat" | "lon" | "category";
export type SampleColumn = { key: string; label: string; type: SampleColumnType };
export type SampleRow = Record<string, string | number>;
export type GallerySample = { id: string; name: string; describe: string; columns: SampleColumn[]; rows: () => SampleRow[] };

const once = <T,>(make: () => T) => { let v: T | undefined; return () => (v ??= make()); };
const r1 = (v: number) => Math.round(v * 10) / 10;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const id = (prefix: string, n: number, width = 4) => `${prefix}-${String(n).padStart(width, "0")}`;

/* ── Vaccine cold chain: eight refrigerators, hourly, fourteen days ──── */

export const COLD_START = "2026-03-02";
export const COLD_UNITS = [
  { unit: "CC-01", site: "District store", at: [0.4525, 0.3172] as LngLat },
  { unit: "CC-02", site: "District store", at: [0.4525, 0.3172] as LngLat },
  { unit: "CC-03", site: "Clinic 2", at: CLINICS[1].at },
  { unit: "CC-04", site: "Clinic 3", at: CLINICS[2].at },
  { unit: "CC-05", site: "Clinic 4", at: CLINICS[3].at },
  { unit: "CC-06", site: "Clinic 5", at: CLINICS[4].at },
  { unit: "CC-07", site: "Clinic 6", at: CLINICS[5].at },
  { unit: "CC-08", site: "Clinic 7", at: CLINICS[6].at },
];
/** [unit index, first hour, hours, peak change in °C]. Positive is warming, negative is freezing. */
const EPISODES: [number, number, number, number][] = [
  [2, 61, 7, 5.4], [2, 230, 4, 3.9], [3, 142, 11, 7.8], [4, 96, 5, 4.4], [5, 201, 9, -5.2], [5, 300, 3, 4.1], [6, 33, 6, 5.0], [6, 255, 14, 8.6], [7, 180, 4, 3.6],
];
const coldRows = once(() => {
  const g = rng(4101);
  const out: SampleRow[] = [];
  COLD_UNITS.forEach((u, ui) => {
    const base = 4.6 + g.between(-0.5, 0.6);
    for (let h = 0; h < 14 * 24; h++) {
      let t = base + Math.sin(((h % 24) - 9) / 24 * 2 * Math.PI) * 0.55 + g.normal() * 0.28;
      let door = g.next() < 0.22 && h % 24 >= 8 && h % 24 <= 17 ? g.int(1, 4) : 0;
      for (const [eu, start, len, peak] of EPISODES) {
        if (eu !== ui || h < start || h >= start + len) continue;
        const x = (h - start + 0.5) / len;
        t += peak * Math.sin(Math.PI * x) ** 0.7;
        if (peak > 0) door += Math.round(g.between(6, 28) * Math.sin(Math.PI * x));
      }
      t = r1(t);
      out.push({ logged_at: hour(COLD_START, h), site: u.site, unit: u.unit, temp_c: t, door_open_min: door, in_range: t >= 2 && t <= 8 ? "Yes" : "No", lat: r5(u.at[1]), lon: r5(u.at[0]) });
    }
  });
  return out;
});

/* ── Municipal service requests: twenty-six weeks across twelve wards ── */

export const REQUEST_START = "2026-01-05";
export const REQUEST_WEEKS = 26;
export const REQUEST_CATEGORIES = ["Waste collection", "Street lighting", "Water leak", "Road surface", "Drainage"] as const;
const requestRows = once(() => {
  const g = rng(7702);
  const spots: [LngLat, number, number][] = [
    [[TOWN[0] - 0.021, TOWN[1] + 0.012], 0.0052, 5], [[TOWN[0] + 0.026, TOWN[1] - 0.014], 0.0064, 4], [[TOWN[0] + 0.006, TOWN[1] + 0.019], 0.004, 3], [[TOWN[0] - 0.034, TOWN[1] - 0.017], 0.0058, 2.4],
  ];
  const out: SampleRow[] = [];
  const dow = [1.25, 1.18, 1.1, 1.05, 1.0, 0.55, 0.4];
  let n = 0;
  for (let w = 0; w < REQUEST_WEEKS; w++) {
    /* a steady rise, one slow swell across the half year and week-to-week noise */
    const level = 66 + w * 1.7 + 9 * Math.sin((w / 26) * 2 * Math.PI) + g.normal() * 3;
    for (let d = 0; d < 7; d++) {
      const count = Math.max(0, Math.round((level / 6.53) * dow[d] + g.normal() * 1.6));
      for (let k = 0; k < count; k++) {
        let p: LngLat | null = null, ward = null as ReturnType<typeof wardAt>;
        while (!ward) {
          if (g.next() < 0.62) { const s = g.weighted(spots, spots.map((x) => x[2])); p = [s[0][0] + g.normal() * s[1], s[0][1] + g.normal() * s[1]]; }
          else p = [g.between(WARDS[8].ring[0][0], WARDS[3].ring[2][0]), g.between(WARDS[8].ring[0][1], WARDS[3].ring[2][1])];
          ward = wardAt(p);
        }
        const category = g.weighted(REQUEST_CATEGORIES, w >= 4 && w <= 10 ? [26, 18, 16, 14, 34] : [30, 22, 17, 19, 12]);
        const typical = { "Waste collection": 2.2, "Street lighting": 6.5, "Water leak": 3.4, "Road surface": 14, Drainage: 8.5 }[category];
        const days = Math.max(0, Math.round(typical * Math.exp(g.normal() * 0.55)));
        const age = (REQUEST_WEEKS - w) * 7 - d;
        const closed = days < age && g.next() < 0.97;
        out.push({ request_id: id("SR", ++n, 5), opened: day(REQUEST_START, w * 7 + d), category, ward: ward.name, status: closed ? "Closed" : age < 4 ? "New" : "In progress", days_to_close: closed ? days : "", lat: r5(p![1]), lon: r5(p![0]) });
      }
    }
  }
  return out;
});

/* ── Clinic catchments: settlements, their nearest clinic, travel time ─ */

/** Straight-line distance, lengthened by a detour factor, at an assumed road speed. */
export const DETOUR = 1.3, SPEED_KMH = 30;
export const travelMinutes = (from: LngLat, to: LngLat) => Math.round((km(from, to) * DETOUR / SPEED_KMH) * 60);
const settlementRows = once(() => {
  const g = rng(3303);
  const out: SampleRow[] = [];
  for (let i = 1; i <= 420; i++) {
    /* settlements gather near clinics and the town, with a scatter across the rest of the district */
    let p: LngLat;
    do {
      if (g.next() < 0.58) { const c = g.pick(CLINICS); p = [c.at[0] + g.normal() * 0.03, c.at[1] + g.normal() * 0.026]; }
      else p = [g.between(WEST, EAST), g.between(SOUTH, NORTH)];
    } while (p[0] < WEST + 0.004 || p[0] > EAST - 0.004 || p[1] < SOUTH + 0.004 || p[1] > NORTH - 0.004);
    const near = CLINICS.map((c) => ({ c, d: km(p, c.at) })).sort((a, b) => a.d - b.d)[0];
    const population = Math.round(clamp(Math.exp(5.6 + g.normal() * 0.8) * (km(p, TOWN) < 4 ? 2.4 : 1), 40, 6000) / 10) * 10;
    out.push({ settlement: id("S", i, 3), population, nearest_clinic: near.c.name, distance_km: r1(near.d * DETOUR), travel_min: travelMinutes(p, near.c.at), lat: r5(p[1]), lon: r5(p[0]) });
  }
  return out;
});

/* ── Environmental sensors: twenty-four sites, ninety days of PM2.5 ──── */

export const AIR_START = "2026-02-01";
export const AIR_DAYS = 90;
const airRows = once(() => {
  const g = rng(5504);
  const sensors = Array.from({ length: 24 }, (_, i) => {
    const roadside = i < 12;
    const p: LngLat = roadside ? [TOWN[0] + g.normal() * 0.022, TOWN[1] + g.normal() * 0.016] : [g.between(WEST + 0.02, EAST - 0.02), g.between(SOUTH + 0.02, NORTH - 0.02)];
    return { name: id("AQ", i + 1, 2), type: roadside ? "Roadside" : "Background", at: p, offset: g.normal() * 2.2 };
  });
  /* one regional signal every site shares, so the two groups rise and fall together */
  const regional: number[] = [];
  let x = 0;
  for (let d = 0; d < AIR_DAYS; d++) { x = 0.82 * x + g.normal() * 3.1; regional.push(x + 7 * Math.exp(-(((d - 38) / 5) ** 2)) - d * 0.035); }
  const out: SampleRow[] = [];
  for (let d = 0; d < AIR_DAYS; d++) {
    const weekend = d % 7 === 0 || d % 7 === 6; /* the series starts on a Sunday */
    for (const s of sensors) {
      const traffic = s.type === "Roadside" ? (weekend ? 5.5 : 10.5) : 0;
      const pm = clamp(14 + regional[d] + traffic + s.offset + g.normal() * 2.4, 2, 90);
      const temp = 21 + d * 0.06 + g.normal() * 1.6;
      out.push({ date: day(AIR_START, d), sensor: s.name, site_type: s.type, pm25: r1(pm), temp_c: r1(temp), humidity_pct: Math.round(clamp(62 - d * 0.1 + g.normal() * 7, 20, 98)), lat: r5(s.at[1]), lon: r5(s.at[0]) });
    }
  }
  return out;
});

/* ── Laboratory sample tracking: nine hundred samples, three labs ────── */

export const LAB_TESTS = ["PCR", "Serology", "Culture", "Histology"] as const;
const labRows = once(() => {
  const g = rng(6605);
  const hours = { PCR: 20, Serology: 30, Culture: 74, Histology: 118 };
  const out: SampleRow[] = [];
  for (let i = 1; i <= 900; i++) {
    const test = g.weighted(LAB_TESTS, [34, 28, 24, 14]);
    const lab = g.weighted(["Lab A", "Lab B", "Lab C"], [45, 33, 22]);
    const priority = g.next() < 0.24 ? "Urgent" : "Routine";
    const d = Math.floor(((i - 1) / 900) * 120);
    const base = hours[test] * (priority === "Urgent" ? 0.58 : 1) * (lab === "Lab C" ? 1.22 : lab === "Lab B" ? 0.94 : 1);
    const turnaround = r1(base * Math.exp(g.normal() * 0.3));
    const open = d > 113 && g.next() < 0.55;
    const rejected = !open && g.next() < 0.035;
    out.push({ sample_id: id("LS", i, 5), received: day("2026-01-12", d), test, lab, priority, status: open ? (g.next() < 0.5 ? "Received" : "In analysis") : rejected ? "Rejected" : "Reported", turnaround_h: open || rejected ? "" : turnaround });
  }
  return out;
});

/* ── Herd health visits: ten villages, six hundred and forty visits ──── */

export const VILLAGES = ["Village A", "Village B", "Village C", "Village D", "Village E", "Village F", "Village G", "Village H", "Village I", "Village J"].map((name, i) => {
  const g = rng(900 + i);
  return { name, at: [r5(g.between(WEST + 0.03, EAST - 0.03)), r5(g.between(SOUTH + 0.03, NORTH - 0.03))] as LngLat, rate: [0.86, 0.64, 0.79, 0.9, 0.71, 0.83, 0.55, 0.77, 0.88, 0.68][i], visits: [92, 44, 71, 85, 38, 66, 52, 74, 80, 38][i] };
});
const herdRows = once(() => {
  const g = rng(8806);
  const out: SampleRow[] = [];
  let n = 0;
  for (const v of VILLAGES) {
    for (let k = 0; k < v.visits; k++) {
      const species = g.weighted(["Cattle", "Goats", "Sheep", "Buffalo"], [42, 30, 18, 10]);
      const herd = Math.max(2, Math.round(Math.exp((species === "Goats" || species === "Sheep" ? 2.9 : 2.2) + g.normal() * 0.55)));
      const examined = Math.max(1, Math.round(herd * clamp(g.between(0.55, 1.02), 0, 1)));
      let vaccinated = 0, lame = 0;
      for (let a = 0; a < examined; a++) { if (g.next() < v.rate) vaccinated++; if (g.next() < 0.06) lame++; }
      out.push({ visit_id: id("HV", ++n), visited: day("2026-02-02", g.int(0, 118)), village: v.name, species, herd_size: herd, examined, vaccinated, lame, lat: r5(v.at[1] + g.normal() * 1.4 / KM), lon: r5(v.at[0] + g.normal() * 1.4 / KM) });
    }
  }
  return out.sort((a, b) => String(a.visited).localeCompare(String(b.visited)) || String(a.visit_id).localeCompare(String(b.visit_id)));
});

export const GALLERY_SAMPLES: GallerySample[] = [
  {
    id: "cold-chain-logs", name: "Vaccine cold chain temperature logs",
    describe: "Hourly readings from eight vaccine refrigerators at seven sites over fourteen days, with door-open minutes and whether each reading is inside 2 to 8 °C.",
    columns: [
      { key: "logged_at", label: "Logged at", type: "date" }, { key: "site", label: "Site", type: "category" }, { key: "unit", label: "Unit", type: "category" },
      { key: "temp_c", label: "Temperature (°C)", type: "number" }, { key: "door_open_min", label: "Door open (min)", type: "number" }, { key: "in_range", label: "In range", type: "category" },
      { key: "lat", label: "Latitude", type: "lat" }, { key: "lon", label: "Longitude", type: "lon" },
    ],
    rows: coldRows,
  },
  {
    id: "service-requests", name: "Municipal service requests",
    describe: "Requests raised with a town's services over twenty-six weeks, each with a category, a ward, a status, days to close and a location.",
    columns: [
      { key: "request_id", label: "Request", type: "text" }, { key: "opened", label: "Opened", type: "date" }, { key: "category", label: "Category", type: "category" }, { key: "ward", label: "Ward", type: "category" },
      { key: "status", label: "Status", type: "category" }, { key: "days_to_close", label: "Days to close", type: "number" }, { key: "lat", label: "Latitude", type: "lat" }, { key: "lon", label: "Longitude", type: "lon" },
    ],
    rows: requestRows,
  },
  {
    id: "clinic-catchments", name: "Settlements and clinic travel time",
    describe: "Four hundred and twenty settlements with population, the nearest of seven clinics, road distance and estimated travel time.",
    columns: [
      { key: "settlement", label: "Settlement", type: "text" }, { key: "population", label: "Population", type: "number" }, { key: "nearest_clinic", label: "Nearest clinic", type: "category" },
      { key: "distance_km", label: "Distance (km)", type: "number" }, { key: "travel_min", label: "Travel time (min)", type: "number" }, { key: "lat", label: "Latitude", type: "lat" }, { key: "lon", label: "Longitude", type: "lon" },
    ],
    rows: settlementRows,
  },
  {
    id: "air-quality-sensors", name: "Air quality sensor readings",
    describe: "Daily PM2.5, temperature and humidity from twenty-four sensors, twelve at roadsides and twelve at background sites, over ninety days.",
    columns: [
      { key: "date", label: "Date", type: "date" }, { key: "sensor", label: "Sensor", type: "category" }, { key: "site_type", label: "Site type", type: "category" }, { key: "pm25", label: "PM2.5 (µg/m³)", type: "number" },
      { key: "temp_c", label: "Temperature (°C)", type: "number" }, { key: "humidity_pct", label: "Humidity (%)", type: "number" }, { key: "lat", label: "Latitude", type: "lat" }, { key: "lon", label: "Longitude", type: "lon" },
    ],
    rows: airRows,
  },
  {
    id: "lab-sample-register", name: "Laboratory sample register",
    describe: "Nine hundred samples received by three laboratories, with the test requested, priority, status and hours from receipt to report.",
    columns: [
      { key: "sample_id", label: "Sample", type: "text" }, { key: "received", label: "Received", type: "date" }, { key: "test", label: "Test", type: "category" }, { key: "lab", label: "Laboratory", type: "category" },
      { key: "priority", label: "Priority", type: "category" }, { key: "status", label: "Status", type: "category" }, { key: "turnaround_h", label: "Turnaround (h)", type: "number" },
    ],
    rows: labRows,
  },
  {
    id: "herd-health-visits", name: "Herd health visits",
    describe: "Six hundred and forty veterinary visits to herds in ten villages, with animals examined, vaccinated and lame at each visit.",
    columns: [
      { key: "visit_id", label: "Visit", type: "text" }, { key: "visited", label: "Visited", type: "date" }, { key: "village", label: "Village", type: "category" }, { key: "species", label: "Species", type: "category" },
      { key: "herd_size", label: "Herd size", type: "number" }, { key: "examined", label: "Examined", type: "number" }, { key: "vaccinated", label: "Vaccinated", type: "number" }, { key: "lame", label: "Lame", type: "number" },
      { key: "lat", label: "Latitude", type: "lat" }, { key: "lon", label: "Longitude", type: "lon" },
    ],
    rows: herdRows,
  },
];

export const sample = (sid: string) => GALLERY_SAMPLES.find((s) => s.id === sid)!;
