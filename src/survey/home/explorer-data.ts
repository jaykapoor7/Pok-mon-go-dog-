/* The explorer's public data, and the arithmetic that keeps it honest.

   Livestock: FAOSTAT, crops and livestock products (QCL), element
   Stocks, head of animals by country and year, with FAO's own flag for
   each figure (official, estimated, imputed, from another organisation).
   A year with no figure is null and is drawn as hatching, never as zero.

   A regional total adds only the countries that have a figure in every
   year of the period being compared, so the line never jumps because a
   country started or stopped reporting. The total says how many
   countries it holds and how many it left out. */

export type Species = "cattle" | "buffalo" | "sheep" | "goats" | "pigs" | "chickens";
export type Region = "World" | "Africa" | "Americas" | "Asia" | "Europe" | "Oceania";

export type Livestock = {
  source: string;
  years: number[];
  species: Species[];
  flags: Record<string, string>;
  /** by M49 code: name, and per species [values by year, one flag letter per year ("-" where none)] */
  c: Record<string, { n: string } & Partial<Record<Species, [(number | null)[], string]>>>;
};

export type WorldFC = {
  type: "FeatureCollection";
  features: { type: "Feature"; id: number; properties: { m: string | null; a3: string; n: string; r: string; lx: number; ly: number }; geometry: GeoJSON.Geometry }[];
};

export const SPECIES: { id: Species; label: string; one: string }[] = [
  { id: "cattle", label: "Cattle", one: "cattle" },
  { id: "buffalo", label: "Buffalo", one: "buffalo" },
  { id: "sheep", label: "Sheep", one: "sheep" },
  { id: "goats", label: "Goats", one: "goats" },
  { id: "pigs", label: "Pigs", one: "pigs" },
  { id: "chickens", label: "Chickens", one: "chickens" },
];

export const REGIONS: { id: Region; bounds: [[number, number], [number, number]] }[] = [
  { id: "World", bounds: [[-168, -56], [188, 76]] },
  { id: "Africa", bounds: [[-20, -36], [55, 38]] },
  { id: "Americas", bounds: [[-168, -56], [-32, 72]] },
  { id: "Asia", bounds: [[26, -11], [148, 56]] },
  { id: "Europe", bounds: [[-25, 34], [46, 71]] },
  { id: "Oceania", bounds: [[110, -48], [180, 2]] },
];

export const FLAG_NAME: Record<string, string> = { A: "Official figure", E: "FAO estimate", I: "Imputed by FAO", X: "From another international organisation" };

export function fmt(n: number) {
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(a >= 1e10 ? 1 : 2)} billion`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e8 ? 0 : 1)} million`;
  if (a >= 1e3) return `${Math.round(n / 1e3)} thousand`;
  return `${Math.round(n)}`;
}
export function fmtShort(n: number) {
  const a = Math.abs(n);
  if (a >= 1e9) return `${(n / 1e9).toFixed(1)}bn`;
  if (a >= 1e6) return `${(n / 1e6).toFixed(a >= 1e7 ? 0 : 1)}m`;
  if (a >= 1e3) return `${Math.round(n / 1e3)}k`;
  return `${Math.round(n)}`;
}
export const pct = (v: number) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(Math.round(v * 100))}%`;

/** One country's figures for a species: values and flags by year index. */
export function seriesOf(d: Livestock, m: string | null | undefined, sp: Species) {
  const s = m ? d.c[m]?.[sp] : undefined;
  return s ? { v: s[0], f: s[1] } : null;
}

/** The regional total over countries with a figure in every year from `from` to the last year. */
export function regionTotal(d: Livestock, world: WorldFC, region: Region, sp: Species, from: number) {
  const i0 = d.years.indexOf(from);
  const inRegion = world.features.filter((f) => f.properties.m && (region === "World" || f.properties.r === region));
  let kept = 0, left = 0;
  const sum: number[] = d.years.map(() => 0);
  for (const f of inRegion) {
    const s = seriesOf(d, f.properties.m, sp);
    if (!s) continue;
    const whole = s.v.slice(i0).every((x) => x !== null);
    if (!whole) { left++; continue; }
    kept++;
    s.v.forEach((x, k) => { if (k >= i0 && x !== null) sum[k] += x; });
  }
  return { v: sum.map((x, k) => (k >= i0 && kept ? x : null)), kept, left };
}

/* colour: head on a log scale (teal), change diverging around no change */
const HEAD = ["#e9efe4", "#cde2d4", "#a3cbbb", "#6faf9c", "#3a8a7b", "#145f57"];
const DOWN = ["#f1dfcc", "#e8b48f", "#d47c55", "#ad4a2c"];
const UP = ["#d6e8dc", "#a6d0bf", "#5ea993", "#1d776b"];
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const x = p(a), y = p(b);
  return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`;
};
const ramp = (stops: string[], t: number) => {
  const u = Math.min(1, Math.max(0, t)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(u));
  return mix(stops[i], stops[i + 1], u - i);
};
export const headColour = (v: number, lo: number, hi: number) => ramp(HEAD, (Math.log10(Math.max(1, v)) - lo) / Math.max(0.01, hi - lo));
export const changeColour = (c: number) => (c >= 0 ? ramp(["#efe9dc", ...UP], Math.min(1, c / 0.6)) : ramp(["#efe9dc", ...DOWN], Math.min(1, -c / 0.6)));
export const HEAD_RAMP = HEAD;
export const CHANGE_RAMP = [...DOWN].reverse().concat(["#efe9dc"], UP);

/** The log range of a species' figures across every country and year, for a stable colour scale while time plays. */
export function logRange(d: Livestock, sp: Species) {
  let lo = Infinity, hi = -Infinity;
  for (const c of Object.values(d.c)) {
    const s = c[sp];
    if (!s) continue;
    for (const x of s[0]) if (x !== null && x > 0) { const l = Math.log10(x); if (l < lo) lo = l; if (l > hi) hi = l; }
  }
  return { lo: Math.max(lo, hi - 5.5), hi };
}
