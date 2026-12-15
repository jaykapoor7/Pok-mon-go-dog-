// The illustrative surveillance scenario on the hero region, computed once and
// shipped as JSON. Everything here is simulated and labelled so on screen:
// real geography (villages, roads, elevation, vegetation, water) with
// illustrative cattle, a vector-borne disease of cattle, reports and
// interventions. The model and its assumptions are written out in
// ASSUMPTIONS below and shown beside the visual.
//
//   node scripts/atlas/scenario.mjs            writes public/atlas/hero/scenario.json
import fs from "node:fs";
import sharp from "sharp";
import { latLngToCell, cellToLatLng, cellToBoundary, polygonToCells, gridDisk } from "h3-js";

const DIR = "public/atlas/hero";
const meta = JSON.parse(fs.readFileSync(`${DIR}/region.json`, "utf8"));
const vec = JSON.parse(fs.readFileSync(`${DIR}/vectors.json`, "utf8"));
const [A, B, C, D] = meta.bbox;
const lonOf = (u) => A + u * (C - A), latOf = (v) => D - v * (D - B);
const uOf = (lon) => (lon - A) / (C - A), vOf = (lat) => (D - lat) / (D - B);
const kmX = meta.widthKm, kmY = meta.depthKm;
const dist = (p, q) => Math.hypot((p[0] - q[0]) * kmX, (p[1] - q[1]) * kmY);

async function grid(file) {
  const { data, info } = await sharp(`${DIR}/${file}`).raw().toBuffer({ resolveWithObject: true });
  return { data, w: info.width, h: info.height, ch: info.channels };
}
const hg = await grid("height.webp"), dg = await grid("data.webp");
const px = (g, u, v, c) => { const x = Math.min(g.w - 1, Math.max(0, Math.round(u * (g.w - 1)))), y = Math.min(g.h - 1, Math.max(0, Math.round(v * (g.h - 1)))); return g.data[(y * g.w + x) * g.ch + c]; };
const elev = (u, v) => meta.height.min + ((px(hg, u, v, 0) * 256 + px(hg, u, v, 1)) / 65535) * (meta.height.max - meta.height.min);
const ndvi = (u, v) => (px(dg, u, v, 0) / 255) * 1.2 - 0.2;
const ndwi = (u, v) => (px(dg, u, v, 1) / 255) * 1.2 - 0.6;
const tempC = (e) => 27 - (6.5 * (e - 300)) / 1000;

// Seeded randomness, so the scenario is the same on every build.
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());
const binom = (r, n, p) => { if (n <= 0 || p <= 0) return 0; if (n < 40) { let k = 0; for (let i = 0; i < n; i++) if (r() < p) k++; return k; } const m = n * p, s = Math.sqrt(n * p * (1 - p)); return Math.max(0, Math.min(n, Math.round(m + s * gauss(r)))); };

// ── Illustrative cattle: herds around the mapped villages, more on farmed plains.
const R0 = rng(11);
const herds = [];
for (const p of vec.villages) {
  const e = elev(p[0], p[1]), g = ndvi(p[0], p[1]);
  if (g < 0.12) continue;
  const plains = e < 900 ? 1 : 0.35;
  const n = Math.round((2 + R0() * 4) * plains);
  for (let i = 0; i < n; i++) {
    const q = [p[0] + (gauss(R0) * 0.5) / kmX, p[1] + (gauss(R0) * 0.5) / kmY];
    if (q[0] < 0.01 || q[0] > 0.99 || q[1] < 0.01 || q[1] > 0.99) continue;
    herds.push({ p: q.map((x) => +x.toFixed(4)), head: Math.round(Math.exp(3.4 + gauss(R0) * 0.55)) });
  }
}

// ── Cells: H3 resolution 7 (about 5 km² each) covering the region.
const RES = 7;
const ring = [[D, A], [D, C], [B, C], [B, A], [D, A]];
const ids = polygonToCells(ring, RES);
const cells = ids.map((id) => {
  const [lat, lon] = cellToLatLng(id);
  const c = [uOf(lon), vOf(lat)];
  const e = elev(c[0], c[1]);
  let wet = -1; for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) wet = Math.max(wet, ndwi(c[0] + (i * 0.8) / kmX, c[1] + (j * 0.8) / kmY));
  const T = tempC(e);
  const suit = (1 / (1 + Math.exp(-(T - 21) / 1.6))) * (0.55 + 0.45 * Math.min(1, Math.max(0, (wet + 0.25) / 0.45)));
  return { id, c, e, T, suit, cattle: 0, herds: 0, ring: cellToBoundary(id).map(([la, lo]) => [+uOf(lo).toFixed(4), +vOf(la).toFixed(4)]) };
});
const index = new Map(cells.map((c, i) => [c.id, i]));
for (const h of herds) { const id = latLngToCell(latOf(h.p[1]), lonOf(h.p[0]), RES); const i = index.get(id); if (i !== undefined) { cells[i].cattle += h.head; cells[i].herds++; } }
const towns = vec.towns.filter((t) => t.p[0] > 0 && t.p[0] < 1 && t.p[1] > 0 && t.p[1] < 1);
const markets = towns.filter((t) => elev(t.p[0], t.p[1]) < 900);

// Neighbours within 12 km, with an exponential kernel (scale 3 km).
const KER = 3, REACH = 12;
const nb = cells.map((a) => cells.map((b, j) => [j, dist(a.c, b.c)]).filter(([, d]) => d <= REACH).map(([j, d]) => [j, Math.exp(-d / KER)]));
// Each cell trades cattle with its nearest market town; cells sharing a market are coupled weakly.
const market = cells.map((c) => markets.length ? markets.map((m, k) => [k, dist(c.c, m.p)]).sort((x, y) => x[1] - y[1])[0][0] : -1);

const ASSUMPTIONS = [
  "Unit: herds, aggregated to H3 resolution 7 cells (about 5 km²). Cattle are illustrative, placed around the region's real villages.",
  "Disease: a vector-borne disease of cattle, susceptible, exposed, infectious and removed (SEIR). Latent period 7 days, infectious period 14 days.",
  "Transmission falls with distance (exponential, 3 km scale, up to 12 km) and scales with vector suitability.",
  "Vector suitability rises with modelled air temperature (logistic around 21 °C) and with surface water nearby (Sentinel-2 NDWI).",
  "Cattle trade couples villages that share a market town.",
  "Reporting: 40% of infected herds are reported, 2 to 6 days after onset.",
  "Vaccination: 1,500 head a day from day 24, 80% protective after 10 days.",
  "48 seeded runs per strategy; bands show the 5th to 95th percentile.",
];

const DAYS = 100, RUNS = 48;
const STRATS = ["none", "ring", "guided"];
function run(seed, strat) {
  const r = rng(seed);
  const n = cells.length;
  const N = cells.map((c) => c.cattle), S = N.slice(), E = new Array(n).fill(0), I = new Array(n).fill(0), Rm = new Array(n).fill(0), V = new Array(n).fill(0), W = new Array(n).fill(0);
  const pend = []; // [dayProtected, cell, head]
  // Seed: a herd near Karamadai on the plains.
  const seedCell = cells.map((c, i) => [i, dist(c.c, [0.62, 0.86]) + (c.cattle < 200 ? 99 : 0)]).sort((a, b) => a[1] - b[1])[0][0];
  E[seedCell] = 12; S[seedCell] -= 12;
  const reports = [], daily = [], infectedBy = new Array(n).fill(-1);
  let reported = new Set();
  const beta = 0.15, sigma = 1 / 7, gamma = 1 / 14, cap = 1500;
  for (let t = 0; t < DAYS; t++) {
    const prev = I.map((x, i) => (N[i] ? x / N[i] : 0));
    const mk = new Map(); cells.forEach((c, i) => { if (market[i] >= 0) mk.set(market[i], (mk.get(market[i]) ?? 0) + I[i]); });
    const mkN = new Map(); cells.forEach((c, i) => { if (market[i] >= 0) mkN.set(market[i], (mkN.get(market[i]) ?? 0) + N[i]); });
    const newE = new Array(n).fill(0), newEW = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      if (!S[i] && !W[i]) continue;
      let force = 0; for (const [j, k] of nb[i]) force += k * prev[j];
      if (market[i] >= 0) force += 0.06 * (mk.get(market[i]) / Math.max(1, mkN.get(market[i])));
      const p = 1 - Math.exp(-beta * cells[i].suit * force);
      newE[i] = binom(r, S[i], p);
      const w = binom(r, W[i], p); W[i] -= w; E[i] += w; newEW[i] = w;
    }
    for (let i = 0; i < n; i++) {
      const eI = binom(r, E[i], sigma), iR = binom(r, I[i], gamma);
      S[i] -= newE[i]; E[i] += newE[i] - eI; I[i] += eI - iR; Rm[i] += iR;
      if (eI > 0 && infectedBy[i] < 0) infectedBy[i] = t;
      if (eI > 0 && !reported.has(i) && r() < 1 - Math.pow(0.6, Math.min(eI / 20, 6))) { reported.add(i); reports.push({ cell: i, day: t + 2 + Math.floor(r() * 5) }); }
    }
    // Vaccination from day 24.
    if (strat !== "none" && t >= 24) {
      let budget = cap;
      const known = reports.filter((x) => x.day <= t).map((x) => x.cell);
      let order;
      if (strat === "ring") {
        const near = new Map();
        for (const kc of known) for (let i = 0; i < n; i++) { const d = dist(cells[i].c, cells[kc].c); if (d <= 5) near.set(i, Math.min(near.get(i) ?? 99, d)); }
        order = [...near.entries()].sort((a, b) => a[1] - b[1]).map(([i]) => i);
      } else {
        // Model-guided: expected new infections from neighbours' known prevalence and suitability.
        const kp = new Array(n).fill(0); for (const kc of known) kp[kc] = 1;
        const score = cells.map((c, i) => { let f = 0; for (const [j, k] of nb[i]) f += k * kp[j]; return [i, f * c.suit * (S[i] / Math.max(1, N[i])) * Math.sqrt(N[i])]; });
        order = score.filter((x) => x[1] > 0).sort((a, b) => b[1] - a[1]).map(([i]) => i);
      }
      for (const i of order) { if (budget <= 0) break; const k = Math.min(budget, S[i]); if (k > 0) { pend.push([t + 10, i, k]); budget -= k; S[i] -= k; W[i] += k; V[i] += k; } }
    }
    // Ten days after vaccination, 80% of those not yet infected are protected; the rest stay susceptible.
    for (const q of pend) if (q[0] === t) { const k = Math.min(q[2], W[q[1]]); const prot = Math.round(0.8 * k); W[q[1]] -= k; S[q[1]] += k - prot; }
    daily.push(Rm.reduce((s, x) => s + x, 0) + I.reduce((s, x) => s + x, 0) + E.reduce((s, x) => s + x, 0));
  }
  return { daily, infectedBy, reports, V };
}

const out = { assumptions: ASSUMPTIONS, days: DAYS, runs: RUNS, res: RES, label: "Illustrative scenario. Simulated data.", cells: [], herds, markets: markets.map((m) => ({ name: m.name, p: m.p })), strategies: {} };
for (const s of STRATS) {
  const runs = Array.from({ length: RUNS }, (_, k) => run(1000 + k, s));
  const q = (arr, f) => { const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(f * a.length))]; };
  const totals = []; for (let t = 0; t < DAYS; t++) { const v = runs.map((x) => x.daily[t]); totals.push([q(v, 0.05), q(v, 0.5), q(v, 0.95)].map(Math.round)); }
  // Weekly probability that a cell has been infected.
  const weeks = []; for (let t = 0; t < DAYS; t += 7) weeks.push(cells.map((_, i) => Math.round((100 * runs.filter((x) => x.infectedBy[i] >= 0 && x.infectedBy[i] <= t).length) / RUNS)));
  // The reference run: the run whose final total is the median, for reports on the map.
  const finals = runs.map((x, k) => [k, x.daily[DAYS - 1]]).sort((a, b) => a[1] - b[1]);
  const ref = runs[finals[RUNS >> 1][0]];
  out.strategies[s] = { totals, weeks, reports: ref.reports.filter((x) => x.day < DAYS).map((x) => [x.cell, x.day]), vaccinated: ref.V.reduce((a, b) => a + b, 0) };
}
out.cells = cells.map((c) => ({ id: c.id, c: c.c.map((x) => +x.toFixed(4)), ring: c.ring, cattle: c.cattle, suit: +c.suit.toFixed(3), t: +c.T.toFixed(1) }));
fs.writeFileSync(`${DIR}/scenario.json`, JSON.stringify(out));
const fin = (s) => out.strategies[s].totals[DAYS - 1];
console.log("cells", cells.length, "herds", herds.length, "cattle", herds.reduce((a, h) => a + h.head, 0), "markets", markets.map((m) => m.name).join(","));
for (const s of STRATS) console.log(s, "final p5/p50/p95", fin(s).join(" / "), "reports", out.strategies[s].reports.length, "vacc", out.strategies[s].vaccinated);
console.log((fs.statSync(`${DIR}/scenario.json`).size / 1024).toFixed(0) + "k");
