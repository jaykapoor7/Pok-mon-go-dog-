/* The gallery's generated district. Every map in the gallery is drawn on
   this one invented geography: a river, a few roads, twelve wards and
   seven clinics, placed by a seeded generator around 0.32 N, 0.46 E,
   which is open sea. Nothing here is a real place. */

export type LngLat = [number, number];

/** A small seeded generator (mulberry32). The same seed always gives the same numbers. */
export function rng(seed: number) {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const normal = () => {
    let u = 0;
    while (u === 0) u = next();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * next());
  };
  return {
    next,
    normal,
    between: (lo: number, hi: number) => lo + (hi - lo) * next(),
    int: (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: <T,>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)],
    weighted: <T,>(xs: readonly T[], w: readonly number[]) => {
      const total = w.reduce((s, v) => s + v, 0);
      let r = next() * total;
      for (let i = 0; i < xs.length; i++) { r -= w[i]; if (r <= 0) return xs[i]; }
      return xs[xs.length - 1];
    },
  };
}

export const WEST = 0.3, EAST = 0.62, SOUTH = 0.2, NORTH = 0.44;
export const BOUNDS: [LngLat, LngLat] = [[WEST, SOUTH], [EAST, NORTH]];
/** Kilometres per degree this close to the equator. */
export const KM = 111.2;
export const km = (a: LngLat, b: LngLat) => Math.hypot((a[0] - b[0]) * KM, (a[1] - b[1]) * KM);
export const r5 = (v: number) => Math.round(v * 1e5) / 1e5;

/** The river crosses the district from the north-west to the south-east. */
export const RIVER: LngLat[] = Array.from({ length: 41 }, (_, i) => {
  const t = i / 40;
  return [r5(WEST - 0.01 + t * (EAST - WEST + 0.02)), r5(0.385 - t * 0.11 + Math.sin(t * 7.2) * 0.022 + Math.sin(t * 17) * 0.006)] as LngLat;
});

/** The town sits where the roads meet. */
export const TOWN: LngLat = [0.452, 0.318];

export const ROADS: LngLat[][] = [
  [[WEST - 0.01, 0.262], [0.36, 0.281], [0.41, 0.305], TOWN, [0.5, 0.326], [0.56, 0.352], [EAST + 0.01, 0.366]],
  [[0.43, SOUTH - 0.01], [0.438, 0.25], [0.446, 0.29], TOWN, [0.461, 0.35], [0.481, 0.4], [0.49, NORTH + 0.01]],
  [TOWN, [0.42, 0.34], [0.38, 0.372], [0.34, 0.41], [0.325, NORTH + 0.01]],
  [TOWN, [0.49, 0.29], [0.54, 0.255], [0.585, 0.225], [EAST + 0.01, 0.214]],
];

export type Clinic = { id: string; name: string; at: LngLat };
export const CLINICS: Clinic[] = [
  { id: "C1", name: "Clinic 1, town", at: [0.455, 0.321] },
  { id: "C2", name: "Clinic 2, north road", at: [0.478, 0.392] },
  { id: "C3", name: "Clinic 3, west road", at: [0.352, 0.279] },
  { id: "C4", name: "Clinic 4, east road", at: [0.566, 0.354] },
  { id: "C5", name: "Clinic 5, south-east", at: [0.548, 0.251] },
  { id: "C6", name: "Clinic 6, north-west", at: [0.362, 0.386] },
  { id: "C7", name: "Clinic 7, south road", at: [0.437, 0.238] },
];

/** Twelve wards of the town: a four by three grid around the centre. */
export const WARD_W = 0.024, WARD_H = 0.02;
export const WARD_ORIGIN: LngLat = [TOWN[0] - WARD_W * 2, TOWN[1] - WARD_H * 1.5];
export type Ward = { id: string; name: string; ring: LngLat[]; centre: LngLat };
export const WARDS: Ward[] = Array.from({ length: 12 }, (_, i) => {
  const c = i % 4, r = Math.floor(i / 4);
  const x0 = r5(WARD_ORIGIN[0] + c * WARD_W), y0 = r5(WARD_ORIGIN[1] + (2 - r) * WARD_H), x1 = r5(x0 + WARD_W), y1 = r5(y0 + WARD_H);
  return { id: `W${i + 1}`, name: `Ward ${i + 1}`, ring: [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], centre: [r5((x0 + x1) / 2), r5((y0 + y1) / 2)] };
});
export const TOWN_BOUNDS: [LngLat, LngLat] = [[WARD_ORIGIN[0], WARD_ORIGIN[1]], [WARD_ORIGIN[0] + WARD_W * 4, WARD_ORIGIN[1] + WARD_H * 3]];
export function wardAt(p: LngLat): Ward | null {
  const c = Math.floor((p[0] - WARD_ORIGIN[0]) / WARD_W), r = 2 - Math.floor((p[1] - WARD_ORIGIN[1]) / WARD_H);
  return c >= 0 && c < 4 && r >= 0 && r < 3 ? WARDS[r * 4 + c] : null;
}

const pad = (n: number) => String(n).padStart(2, "0");
/** A calendar day, `days` after an ISO date, as YYYY-MM-DD. */
export function day(from: string, days: number): string {
  const d = new Date(`${from}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}
export const hour = (from: string, hours: number) => `${day(from, Math.floor(hours / 24))}T${pad(((hours % 24) + 24) % 24)}:00`;
