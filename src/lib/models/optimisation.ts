import type { Issue, ModelSpec } from "./types";
import { isCount, round } from "./stats";

/* Optimisation: where a fixed budget does the most, and where a fixed
   number of facilities should stand. Both are heuristics with a stated
   objective, and both are evaluated against exhaustive search on small
   instances (scripts/models-evaluate.ts). The animal-health intervention
   plan is a preset of the first. */

/* ── a budget across units, to bring as many as possible to a target ─── */

export type AllocUnit = { unit: string; size: number; current: number };
export type AllocIn = { units: AllocUnit[]; budget: number; perEffort: number; target: number };
export type AllocRow = {
  unit: string;
  /** Effort given to this unit, in whole budget units. */
  effort: number;
  /** Items that effort completes. */
  items: number;
  before: number; after: number; reaches: boolean;
  /** Effort it would take to reach the target. */
  needed: number;
};
export type AllocOut = {
  rows: AllocRow[]; budget: number; used: number; items: number; reaching: number;
  /** The same budget split in proportion to unit size, for comparison. */
  baseline: { reaching: number; items: number };
  target: number;
};

export function allocate({ units, budget, perEffort, target }: AllocIn): AllocOut {
  const need = units.map((u) => Math.max(0, Math.ceil(target * u.size - u.current * u.size)));
  const cost = need.map((d) => Math.ceil(d / perEffort));
  const give = units.map(() => 0);
  let left = budget;

  // Pass 1: complete whole units, cheapest first (ties: lower current share first).
  const order = units.map((_, i) => i).filter((i) => cost[i] > 0)
    .sort((a, b) => cost[a] - cost[b] || units[a].current - units[b].current);
  for (const i of order) if (cost[i] <= left) { give[i] = cost[i]; left -= cost[i]; }

  // Pass 2: what is left goes, one budget unit at a time, to the unit furthest below the target.
  const share = (i: number, e: number) => Math.min(1, units[i].current + (e * perEffort) / Math.max(1, units[i].size));
  while (left > 0) {
    let best = -1, gap = 0;
    units.forEach((_, i) => {
      if (give[i] >= cost[i]) return;
      const g = target - share(i, give[i]);
      if (g > gap) { gap = g; best = i; }
    });
    if (best < 0) break;
    give[best] += 1; left -= 1;
  }

  const rows = units.map((u, i): AllocRow => {
    const items = Math.min(give[i] * perEffort, Math.max(0, u.size - Math.round(u.current * u.size)));
    const after = Math.min(1, u.current + items / Math.max(1, u.size));
    return { unit: u.unit, effort: give[i], items, before: round(u.current, 3), after: round(after, 3), reaches: after + 1e-9 >= target, needed: cost[i] };
  });

  // Baseline: budget in proportion to size, rounded down.
  const S = units.reduce((s, u) => s + u.size, 0) || 1;
  let bReach = 0, bItems = 0;
  units.forEach((u) => {
    const e = Math.floor((budget * u.size) / S);
    const items = Math.min(e * perEffort, Math.max(0, u.size - Math.round(u.current * u.size)));
    bItems += items;
    if (u.current + items / Math.max(1, u.size) + 1e-9 >= target) bReach++;
  });

  return {
    rows, budget, used: budget - left, items: rows.reduce((s, r) => s + r.items, 0), reaching: rows.filter((r) => r.reaches).length,
    baseline: { reaching: bReach, items: bItems }, target,
  };
}

function validateAlloc(i: AllocIn): Issue[] {
  const out: Issue[] = [];
  if (!Array.isArray(i.units) || !i.units.length) return [{ field: "units", message: "Add at least one unit.", severity: "error" }];
  if (!isCount(i.budget) || i.budget < 1) out.push({ field: "budget", message: "The budget must be a whole number above zero.", severity: "error" });
  if (!(i.perEffort > 0)) out.push({ field: "perEffort", message: "Enter how many items one budget unit completes.", severity: "error" });
  if (!(i.target > 0 && i.target <= 1)) out.push({ field: "target", message: "The target is a share above 0 and at most 1, such as 0.8.", severity: "error" });
  i.units.forEach((u, n) => {
    const name = u?.unit || `Row ${n + 1}`;
    if (!u || !isCount(u.size) || u.size < 1) out.push({ field: `units.${n}.size`, message: `${name}: size must be a whole number above zero.`, severity: "error" });
    if (!u || !(u.current >= 0 && u.current <= 1)) out.push({ field: `units.${n}.current`, message: `${name}: the current share is between 0 and 1.`, severity: "error" });
  });
  return out;
}

export const ALLOCATION: ModelSpec<AllocIn, AllocOut> = {
  id: "budget-allocation",
  name: "Budgeted allocation to a target",
  question: "How should a fixed budget be split across units so that the most units reach a target?",
  summary: "Splits a whole-number budget across units to maximise how many reach a target share, then spends any remainder on the units furthest below it, and compares the result with a split in proportion to size.",
  kind: "optimisation",
  family: "optimisation",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Field campaigns", "Audit and inspection rounds", "Any programme with a per-unit completion target"],
  method: { name: "Two-pass greedy allocation: cheapest-to-complete first, then largest remaining gap", reference: "Completing the smallest costs first maximises the number completed within a budget (the cardinality knapsack; Kellerer, Pferschy and Pisinger 2004, Knapsack Problems, ch. 2)." },
  inputs: [
    { key: "units", label: "Units", type: "table", columns: [
      { key: "unit", label: "Unit", type: "text" },
      { key: "size", label: "Size", type: "count", help: "Items in the unit." },
      { key: "current", label: "Current share", type: "proportion" },
    ] },
    { key: "budget", label: "Budget", type: "count", help: "Whole budget units, such as team-days or inspector shifts." },
    { key: "perEffort", label: "Items per budget unit", type: "number" },
    { key: "target", label: "Target share", type: "proportion", min: 0.01, max: 1 },
  ],
  outputs: [
    { key: "effort", label: "Budget given", type: "count" },
    { key: "items", label: "Items completed", type: "count" },
    { key: "after", label: "Share afterwards", type: "proportion" },
    { key: "reaching", label: "Units reaching the target", type: "count" },
    { key: "baseline", label: "Units reaching it under a proportional split", type: "count" },
  ],
  assumptions: [
    "One budget unit completes the same number of items in every unit.",
    "Sizes and current shares are up to date.",
    "Every unit counts equally towards the objective.",
  ],
  limits: [
    "The first pass is optimal for the count of units reaching the target; the second pass is a rule for the remainder with no optimality claim.",
    "Travel, set-up cost and diminishing returns within a unit are outside the model.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release. The intervention plan model now calls it." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "allocate_budget" },
  example: { budget: 14, perEffort: 40, target: 0.8, units: [
    { unit: "Site A", size: 520, current: 0.84 },
    { unit: "Site B", size: 480, current: 0.71 },
    { unit: "Site C", size: 410, current: 0.78 },
    { unit: "Site D", size: 600, current: 0.52 },
    { unit: "Site E", size: 700, current: 0.44 },
    { unit: "Site F", size: 360, current: 0.63 },
  ] },
  validate: validateAlloc,
  run: allocate,
};

/* ── facility location: p sites that minimise weighted distance ──────── */

export type Site = { id?: string; x: number; y: number; weight?: number };
export type LocateIn = { demand: Site[]; p: number; candidates?: Site[] };
export type LocateOut = {
  /** The chosen sites, in the order the greedy pass added them. */
  chosen: { id: string; x: number; y: number; served: number; load: number }[];
  /** For each demand point, the index into `chosen` of its nearest site. */
  assignment: number[];
  meanDistance: number; maxDistance: number; totalWeightedDistance: number;
  /** Weighted mean distance after each site was added, before the interchange pass. */
  steps: { p: number; meanDistance: number }[];
  /** Swaps the interchange pass made after the greedy pass. */
  swaps: number;
};

export function locate({ demand, p, candidates }: LocateIn): LocateOut {
  const cand = candidates?.length ? candidates : demand;
  const n = demand.length, m = cand.length;
  const w = demand.map((d) => d.weight ?? 1);
  const W = w.reduce((s, v) => s + v, 0) || 1;
  const dist = cand.map((c) => demand.map((d) => Math.hypot(c.x - d.x, c.y - d.y)));
  const costOf = (set: number[]) => {
    let t = 0;
    for (let j = 0; j < n; j++) { let best = Infinity; for (const c of set) if (dist[c][j] < best) best = dist[c][j]; t += w[j] * best; }
    return t;
  };

  // Greedy: add the candidate that lowers total weighted distance the most.
  const chosen: number[] = [];
  const nearest = new Array<number>(n).fill(Infinity);
  const steps: LocateOut["steps"] = [];
  for (let k = 0; k < p; k++) {
    let best = -1, bestCost = Infinity;
    for (let c = 0; c < m; c++) {
      if (chosen.includes(c)) continue;
      let t = 0;
      for (let j = 0; j < n; j++) t += w[j] * Math.min(nearest[j], dist[c][j]);
      if (t < bestCost - 1e-12) { bestCost = t; best = c; }
    }
    chosen.push(best);
    for (let j = 0; j < n; j++) nearest[j] = Math.min(nearest[j], dist[best][j]);
    steps.push({ p: k + 1, meanDistance: round(bestCost / W, 3) });
  }

  // Interchange (Teitz and Bart): swap a chosen site for an unchosen one while that lowers the total.
  let cost = costOf(chosen), swaps = 0, improved = true;
  while (improved && swaps < 200) {
    improved = false;
    for (let a = 0; a < chosen.length && !improved; a++) {
      for (let c = 0; c < m; c++) {
        if (chosen.includes(c)) continue;
        const trial = chosen.map((v, i) => (i === a ? c : v));
        const t = costOf(trial);
        if (t < cost - 1e-9) { chosen[a] = c; cost = t; swaps++; improved = true; break; }
      }
    }
  }

  const assignment = demand.map((_, j) => { let b = 0; chosen.forEach((c, i) => { if (dist[c][j] < dist[chosen[b]][j]) b = i; }); return b; });
  const far = demand.map((_, j) => dist[chosen[assignment[j]]][j]);
  return {
    chosen: chosen.map((c, i) => ({
      id: cand[c].id ?? `${candidates?.length ? "C" : "P"}${c + 1}`, x: cand[c].x, y: cand[c].y,
      served: assignment.filter((a) => a === i).length,
      load: round(assignment.reduce((s, a, j) => s + (a === i ? w[j] : 0), 0), 3),
    })),
    assignment, meanDistance: round(cost / W, 3), maxDistance: round(Math.max(...far), 3), totalWeightedDistance: round(cost, 3), steps, swaps,
  };
}

function siteIssues(list: Site[], field: string, word: string): Issue[] {
  const out: Issue[] = [];
  list.forEach((s, n) => {
    if (!s || !Number.isFinite(s.x) || !Number.isFinite(s.y)) out.push({ field, message: `${word} ${n + 1}: x and y must be numbers.`, severity: "error" });
    else if (s.weight !== undefined && !(Number.isFinite(s.weight) && s.weight >= 0)) out.push({ field, message: `${word} ${n + 1}: the weight must be zero or more.`, severity: "error" });
  });
  return out.slice(0, 3);
}

function validateLocate(i: LocateIn): Issue[] {
  if (!Array.isArray(i.demand) || i.demand.length < 2) return [{ field: "demand", message: "Enter at least two demand points.", severity: "error" }];
  if (i.demand.length > 1500) return [{ field: "demand", message: "This page takes up to 1,500 demand points.", severity: "error" }];
  const out = siteIssues(i.demand, "demand", "Demand point");
  const cands = Array.isArray(i.candidates) && i.candidates.length ? i.candidates : null;
  if (cands) out.push(...siteIssues(cands, "candidates", "Candidate site"));
  if (cands && cands.length > 400) out.push({ field: "candidates", message: "This page takes up to 400 candidate sites.", severity: "error" });
  const m = (cands ?? i.demand).length;
  if (!isCount(i.p) || i.p < 1) out.push({ field: "p", message: "The number of sites must be a whole number above zero.", severity: "error" });
  else if (i.p > m) out.push({ field: "p", message: `There are only ${m} candidate sites to choose from.`, severity: "error" });
  if (!cands && i.demand.length > 400 && !out.length) out.push({ field: "candidates", message: "With more than 400 demand points, give a list of candidate sites.", severity: "error" });
  return out;
}

export const LOCATION: ModelSpec<LocateIn, LocateOut> = {
  id: "facility-location-p-median",
  name: "Facility location",
  question: "Where should a fixed number of sites stand so that demand travels the least?",
  summary: "Chooses p sites from a list of candidates to minimise the demand-weighted mean straight-line distance to the nearest chosen site, by greedy addition followed by an interchange pass.",
  kind: "optimisation",
  family: "optimisation",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Clinics, depots and collection points", "Sampling stations", "Service coverage planning"],
  method: { name: "Greedy addition with Teitz-Bart vertex interchange for the p-median problem", reference: "Hakimi 1964, Operations Research 12:450-459; Teitz and Bart 1968, Operations Research 16:955-961" },
  inputs: [
    { key: "demand", label: "Demand points", type: "points", help: "One per line: x, y and an optional weight." },
    { key: "p", label: "Sites to place", type: "count" },
    { key: "candidates", label: "Candidate sites", type: "points", optional: true, help: "One per line: x, y. Left empty, every demand point is a candidate." },
  ],
  outputs: [
    { key: "chosen", label: "Chosen sites", type: "table" },
    { key: "assignment", label: "Nearest site for each demand point", type: "list" },
    { key: "meanDistance", label: "Weighted mean distance", type: "number" },
    { key: "maxDistance", label: "Longest distance", type: "number" },
    { key: "steps", label: "Mean distance as sites are added", type: "table" },
  ],
  assumptions: [
    "Distance is the straight line between a demand point and a site, in the units of the coordinates.",
    "Each demand point uses its nearest chosen site, and sites have no capacity limit.",
    "Weights measure demand correctly, such as people, samples or visits per point.",
  ],
  limits: [
    "The heuristic finds a local optimum under single swaps; the evaluation reports how often that is the global optimum on small instances.",
    "Road networks, travel time and site capacity are outside the model. Coordinates should be projected (metres or kilometres), since degrees of longitude shrink with latitude.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "locate_facilities" },
  example: { p: 3, demand: [
    { x: 1.2, y: 7.8, weight: 120 }, { x: 2.1, y: 8.6, weight: 80 }, { x: 2.8, y: 7.1, weight: 150 }, { x: 1.6, y: 6.4, weight: 60 },
    { x: 3.4, y: 8.2, weight: 90 }, { x: 6.9, y: 7.4, weight: 200 }, { x: 7.8, y: 8.1, weight: 110 }, { x: 8.4, y: 6.6, weight: 70 },
    { x: 7.2, y: 6.1, weight: 130 }, { x: 8.9, y: 7.9, weight: 50 }, { x: 4.2, y: 2.4, weight: 160 }, { x: 5.1, y: 1.6, weight: 90 },
    { x: 3.6, y: 1.9, weight: 70 }, { x: 5.6, y: 3.1, weight: 140 }, { x: 4.8, y: 3.8, weight: 100 }, { x: 6.3, y: 2.2, weight: 60 },
    { x: 5.0, y: 5.4, weight: 40 }, { x: 2.4, y: 4.3, weight: 30 },
  ] },
  validate: validateLocate,
  run: locate,
};
