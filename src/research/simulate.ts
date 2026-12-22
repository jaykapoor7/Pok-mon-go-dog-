import { gaussian, poisson, rng, round } from "@/lib/models/stats";
import type { Animal, Area, Bite, FieldData, Return, Sex, Size, Sterilisation, SuspectCase, Survey, Vaccination } from "./types";

/* The demonstration field dataset, simulated from a fixed seed. No row describes a real animal, person, bite or place.

   A population of dogs is placed on a 12 km by 9 km grid split into 20 invented areas; then the things a programme does
   are done to it imperfectly, as in the field: registration that favours some areas, two vaccination rounds, sighting
   surveys that miss dogs, animals registered twice, monthly returns that never arrive. Because the population is
   simulated its true size is known, so every estimate in the workspace can be checked against the truth.

   What is built in, and what is not:
   - Dogs that are easy to approach are slightly more likely to be both vaccinated and seen, as reported from the field.
     Coverage from sightings is therefore biased a little high and population a little low. The bias is deliberate.
   - Vaccination has NO built-in effect on bites or on suspected cases. Any relation the workspace shows between them is
     chance or area size, and a method that reports an effect here is wrong. */

const ORIGIN = { lat: 10.976, lng: 76.901 }, COLS = 12, ROWS = 9, KM = 1000;
export const toLngLat = (x: number, y: number, o = ORIGIN): [number, number] => [round(o.lng + x / (111320 * Math.cos((o.lat * Math.PI) / 180)), 5), round(o.lat + y / 110574, 5)];
const iso = (d: Date) => d.toISOString().slice(0, 10);
const plus = (d: string, n: number) => { const t = new Date(`${d}T00:00:00Z`); t.setUTCDate(t.getUTCDate() + n); return iso(t); };
const COATS = [["tan"], ["tan", "white"], ["black"], ["black", "white"], ["white"], ["brown"], ["brown", "white"], ["tan", "black"], ["brindle"], ["cream"]];

type Dog = { area: string; x: number; y: number; sex: Sex; size: Size; colours: string[]; easy: number; notch: boolean; collar: boolean; reg?: string };

/** `approach` is how much dogs differ in how easily they are approached and seen. The demonstration uses 0.35; the method checks
    in scripts/research-evaluate.ts also run it at none and at double. */
export function simulate(seed = 20261216, approach = 0.35): FieldData {
  /* `spot` places dogs in the area that holds the grid's own corner, which version 1.0.0 left stacked on that corner. It is
     a stream of its own so that mending it moved those dogs and changed no count, survey or estimate. */
  const r = rng(seed), spot = rng(seed + 1);
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const day = (from: string, to: string) => plus(from, Math.floor(r() * ((Date.parse(to) - Date.parse(from)) / 864e5 + 1)));

  /* Areas: 20 seeds grown over the grid one cell at a time, smallest first, so shapes are irregular and sizes differ. */
  const owner: number[][] = Array.from({ length: ROWS }, () => Array(COLS).fill(-1));
  const cells: [number, number][][] = [];
  while (cells.length < 20) { const c = Math.floor(r() * COLS), q = Math.floor(r() * ROWS); if (owner[q][c] < 0 && !cells.some(([[a, b]]) => Math.abs(a - c) + Math.abs(b - q) < 2)) { owner[q][c] = cells.length; cells.push([[c, q]]); } }
  for (let left = COLS * ROWS - 20; left > 0;) {
    const order = cells.map((c, i) => ({ i, n: c.length + r() * 1.5 })).sort((a, b) => a.n - b.n);
    for (const { i } of order) {
      const edge = cells[i].flatMap(([c, q]) => ([[c + 1, q], [c - 1, q], [c, q + 1], [c, q - 1]] as [number, number][]).filter(([a, b]) => a >= 0 && b >= 0 && a < COLS && b < ROWS && owner[b][a] < 0));
      if (!edge.length) continue;
      const [c, q] = pick(edge); owner[q][c] = i; cells[i].push([c, q]); left--; break;
    }
  }
  /* Numbered from the north-west so that neighbours have near numbers. */
  const ranked = cells.map((cs) => ({ cs, cx: cs.reduce((s, c) => s + c[0], 0) / cs.length, cy: cs.reduce((s, c) => s + c[1], 0) / cs.length })).sort((a, b) => Math.round((b.cy - a.cy) / 2.2) || a.cx - b.cx);
  const areas: Area[] = ranked.map(({ cs, cx, cy }, i) => {
    const code = `D${String(i + 1).padStart(2, "0")}`;
    const [lng, lat] = toLngLat((cx + 0.5) * KM, (cy + 0.5) * KM);
    return { code, name: `Demo area ${code.slice(1)}`, cells: [...cs].sort((a, b) => a[1] - b[1] || a[0] - b[0]), km2: cs.length, lng, lat, geometry: { type: "MultiPolygon", coordinates: outline(cs) } };
  });

  /* Dogs: density differs by area and rises around a few busy places. */
  const dogs: Dog[] = [];
  const hubs = Array.from({ length: 9 }, () => ({ x: r() * COLS * KM, y: r() * ROWS * KM, s: 220 + r() * 260 }));
  const truth: FieldData["truth"] = { dogs: {}, vaccinated: {}, duplicates: [] };
  for (const a of areas) {
    const n = poisson(a.km2 * Math.exp(3.62 + 0.42 * gaussian(r)), r);
    truth.dogs[a.code] = n;
    const near = hubs.filter((h) => a.cells.some(([c, q]) => h.x >= c * KM && h.x < (c + 1) * KM && h.y >= q * KM && h.y < (q + 1) * KM));
    const corner = a.cells.some(([c, q]) => c === 0 && q === 0);
    for (let i = 0; i < n; i++) {
      let x = -1, y = -1;
      const inside = () => a.cells.some(([c, q]) => x >= c * KM && x < (c + 1) * KM && y >= q * KM && y < (q + 1) * KM);
      if (near.length && r() < 0.45) { const h = pick(near); let t = 0; do { x = h.x + h.s * gaussian(r); y = h.y + h.s * gaussian(r); } while (!inside() && ++t < 40); }
      if (!inside()) { const g = corner ? spot : r, [c, q] = a.cells[Math.floor(g() * a.cells.length)]; x = (c + g()) * KM; y = (q + g()) * KM; }
      dogs.push({ area: a.code, x: Math.round(x), y: Math.round(y), sex: r() < 0.53 ? "male" : "female", size: r() < 0.2 ? "small" : r() < 0.8 ? "medium" : "large", colours: COATS[Math.min(9, Math.floor(r() * r() * 13))], easy: Math.exp(approach * gaussian(r)), notch: false, collar: r() < 0.09 });
    }
  }
  const inArea = (code: string) => dogs.filter((d) => d.area === code);

  /* Registration: teams go where they already work, so effort runs from almost none to about half the dogs. */
  const animals: Animal[] = [];
  const effort: Record<string, number> = {};
  areas.forEach((a) => { effort[a.code] = Math.min(0.58, Math.max(0.03, 0.3 + 0.2 * gaussian(r))); });
  const register = (d: Dog, date: string): Animal => { const x: Animal = { id: `JW-${String(1001 + animals.length)}`, area: d.area, x: d.x, y: d.y, sex: r() < 0.06 ? "unknown" : d.sex, size: d.size, colours: d.colours, notch: r() < 0.12 ? null : d.notch, collar: r() < 0.3 ? null : d.collar, first: date, last: date }; animals.push(x); return x; };
  for (const d of dogs) if (r() < effort[d.area] * Math.min(1.4, d.easy)) d.reg = register(d, day("2025-02-03", "2026-09-20")).id;

  /* Sterilisation: identified dogs only, notched when released. */
  const sterilisations: Sterilisation[] = [];
  const byId = new Map(animals.map((a) => [a.id, a]));
  for (const d of dogs) if (d.reg && r() < 0.27) { const a = byId.get(d.reg)!; const date = day(a.first, "2026-11-20"); d.notch = true; if (a.notch !== null) a.notch = true; a.last = date > a.last ? date : a.last; sterilisations.push({ id: `S-${sterilisations.length + 1}`, area: d.area, x: d.x, y: d.y, date, animal: a.id }); }

  /* Two rounds. Not every area is reached in the second. */
  const rounds = [{ id: "R1", label: "Round 1", from: "2025-10-06", to: "2025-11-14" }, { id: "R2", label: "Round 2", from: "2026-10-05", to: "2026-11-13" }];
  const vaccinations: Vaccination[] = [];
  const marked = new Set<Dog>();
  for (const rd of rounds) areas.forEach((a, i) => {
    const reach = rd.id === "R2" && (i === 4 || i === 13 || i === 18) ? 0 : Math.min(0.86, Math.max(0.12, (rd.id === "R1" ? 0.44 : 0.6) + 0.17 * gaussian(r)));
    if (!reach) return;
    const start = plus(rd.from, i * 2), end = plus(start, 2);
    for (const d of inArea(a.code)) if (r() < Math.min(0.97, reach * d.easy ** 0.5)) {
      const date = day(start, end);
      const known = d.reg && byId.get(d.reg)!.first <= date && r() < 0.62 ? d.reg : null;
      if (known) { const an = byId.get(known)!; if (date > an.last) an.last = date; }
      if (rd.id === "R2") marked.add(d);
      vaccinations.push({ id: `V-${vaccinations.length + 1}`, area: a.code, x: d.x, y: d.y, date, round: rd.id, animal: known });
    }
  });
  for (const a of areas) truth.vaccinated[a.code] = inArea(a.code).filter((d) => marked.has(d)).length;

  /* Sighting surveys three to five days after the second round, in most of the areas it reached. Two were cut short. */
  const surveys: Survey[] = [];
  areas.forEach((a, i) => {
    if (!truth.vaccinated[a.code] || i === 9 || i === 16) return;
    const short = i === 2 || i === 11, p = short ? 0.055 : 0.2 + r() * 0.2;
    const sighted = inArea(a.code).filter((d) => r() < Math.min(0.95, p * d.easy ** 0.5));
    if (!sighted.length) return;
    surveys.push({ id: `SV-${surveys.length + 1}`, area: a.code, date: plus(rounds[1].from, i * 2 + 5 + Math.floor(r() * 2)), round: "R2", km: round(a.km2 * (short ? 1.1 : 4.2 + r()), 1), hours: round(a.km2 * (short ? 0.35 : 1.4 + r() * 0.4), 1), observers: 2, seen: sighted.length, marked: sighted.filter((d) => marked.has(d)).length });
  });

  /* Animals registered twice by different teams: a little moved, sometimes with a trait recorded differently. */
  for (const d of dogs.filter((x) => x.reg)) if (r() < 0.05) {
    const first = byId.get(d.reg!)!; if (first.first > "2026-08-01") continue;
    const again = register({ ...d, x: Math.round(d.x + 60 * gaussian(r)), y: Math.round(d.y + 60 * gaussian(r)), size: r() < 0.12 ? "medium" : d.size }, day(first.first, "2026-09-28"));
    truth.duplicates.push([first.id, again.id]);
  }

  /* Bites: proportional to dogs, a little seasonal, with one busier corner. Nothing here depends on vaccination. */
  const months: string[] = []; for (let y = 2025, m = 1; y < 2026 || m <= 11; m === 12 ? (y++, m = 1) : m++) months.push(`${y}-${String(m).padStart(2, "0")}`);
  const returns: Return[] = [], bites: Bite[] = [], cases: SuspectCase[] = [];
  areas.forEach((a, i) => {
    const misses = [1, 7, 12, 15].includes(i) ? 0.42 : 0.07, corner = a.lng > 76.97 && a.lat < 11.005 ? 2.1 : 1;
    months.forEach((month, k) => {
      const received = r() >= misses; returns.push({ area: a.code, month, received });
      const n = poisson(truth.dogs[a.code] * 0.0125 * corner * (1 + 0.22 * Math.cos(((k % 12) - 4) * (Math.PI / 6))), r);
      if (received) for (let j = 0; j < n; j++) { const d = pick(inArea(a.code)); const u = r(); bites.push({ id: `B-${bites.length + 1}`, area: a.code, x: d.x, y: d.y, date: `${month}-${String(1 + Math.floor(r() * 28)).padStart(2, "0")}`, category: u < 0.17 ? "I" : u < 0.66 ? "II" : "III" }); }
      for (let j = poisson(truth.dogs[a.code] * 0.00075, r); j > 0; j--) { const d = pick(inArea(a.code)); const sampled = r() < 0.46; cases.push({ id: `C-${cases.length + 1}`, area: a.code, x: d.x, y: d.y, date: `${month}-${String(1 + Math.floor(r() * 28)).padStart(2, "0")}`, sampled, status: !sampled ? "suspected" : r() < 0.4 ? "confirmed" : "negative" }); }
    });
  });
  const byDate = <T extends { date: string }>(xs: T[]) => xs.sort((p, q) => p.date.localeCompare(q.date));
  return { asOf: "2026-11-30", from: "2025-01-01", origin: ORIGIN, grid: { cols: COLS, rows: ROWS, cellKm: 1 }, target: 0.7, areas, animals, vaccinations: byDate(vaccinations), sterilisations: byDate(sterilisations), surveys, bites: byDate(bites), cases: byDate(cases), returns, rounds, truth, seed };
}

/** The outer edge of a set of grid cells, traced from the cell sides that no other cell of the area shares. */
function outline(cs: [number, number][]): number[][][][] {
  const has = new Set(cs.map((c) => c.join())), next = new Map<string, [number, number][]>();
  const add = (a: [number, number], b: [number, number]) => { const k = a.join(); next.set(k, [...(next.get(k) ?? []), b]); };
  for (const [c, q] of cs) {
    if (!has.has([c, q - 1].join())) add([c, q], [c + 1, q]);
    if (!has.has([c + 1, q].join())) add([c + 1, q], [c + 1, q + 1]);
    if (!has.has([c, q + 1].join())) add([c + 1, q + 1], [c, q + 1]);
    if (!has.has([c - 1, q].join())) add([c, q + 1], [c, q]);
  }
  const rings: [number, number][][] = [];
  while (next.size) {
    const start = next.keys().next().value!.split(",").map(Number) as [number, number]; const ring = [start]; let at = start;
    do { const k = at.join(), outs = next.get(k)!; const to = outs.shift()!; if (!outs.length) next.delete(k); ring.push(to); at = to; } while (at.join() !== start.join());
    rings.push(ring);
  }
  const areaOf = (g: [number, number][]) => g.slice(1).reduce((s, p, i) => s + g[i][0] * p[1] - p[0] * g[i][1], 0) / 2;
  const geo = (g: [number, number][]) => g.map(([c, q]) => toLngLat(c * KM, q * KM));
  const outer = rings.filter((g) => areaOf(g) > 0), holes = rings.filter((g) => areaOf(g) < 0);
  return outer.map((g, i) => [geo(g), ...(i === 0 ? holes.map(geo) : [])]);
}
