import type { Issue, ModelSpec } from "./types";
import { gaussian, normCdf, rng, round, zFor } from "./stats";

/* Spatial analysis: where values on a grid are significantly high or low
   compared with the grid as a whole (Getis-Ord Gi*), and a smooth density
   surface from point locations (kernel density estimation). */

/* ── hot and cold spots on a grid of counts ──────────────────────────── */

export type HotspotBand = "hot" | "cold" | "none";
export type HotspotCell = {
  row: number; col: number; value: number;
  /** The Gi* statistic, a z-score under the hypothesis of no spatial pattern. */
  z: number;
  /** Two-sided p-value from the standard normal. */
  p: number;
  band: HotspotBand;
};
export type HotspotIn = { grid: number[][]; level?: number; neighbours?: "queen" | "rook"; fdr?: boolean };
export type HotspotOut = {
  cells: HotspotCell[]; rows: number; cols: number;
  mean: number; sd: number; hot: number; cold: number;
  /** The |z| a cell must exceed to be flagged, after any correction. */
  threshold: number;
  level: number; neighbours: "queen" | "rook"; fdr: boolean;
};

export function hotspots({ grid, level = 0.95, neighbours = "queen", fdr = false }: HotspotIn): HotspotOut {
  const rows = grid.length, cols = grid[0].length, n = rows * cols;
  let sum = 0, sq = 0;
  for (const r of grid) for (const v of r) { sum += v; sq += v * v; }
  const mean = sum / n, S = Math.sqrt(Math.max(0, sq / n - mean * mean));
  const cells: HotspotCell[] = [];
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    // Binary weights: the cell itself and its neighbours (eight for queen, four for rook).
    let w = 0, wx = 0;
    for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
      if (neighbours === "rook" && dr !== 0 && dc !== 0) continue;
      const rr = r + dr, cc = c + dc;
      if (rr < 0 || cc < 0 || rr >= rows || cc >= cols) continue;
      w++; wx += grid[rr][cc];
    }
    const denom = S * Math.sqrt((n * w - w * w) / (n - 1));
    const z = denom > 0 ? (wx - mean * w) / denom : 0;
    cells.push({ row: r, col: c, value: grid[r][c], z: round(z, 3), p: round(2 * (1 - normCdf(Math.abs(z))), 5), band: "none" });
  }
  const alpha = 1 - level;
  let threshold = zFor(level);
  if (fdr) {
    // Benjamini-Hochberg: the largest k with p(k) <= k/n * alpha sets the cut.
    const ps = cells.map((c) => 2 * (1 - normCdf(Math.abs(c.z)))).sort((a, b) => a - b);
    let cut = 0;
    ps.forEach((p, k) => { if (p <= ((k + 1) / n) * alpha) cut = p; });
    threshold = cut > 0 ? zFor(1 - cut) : Infinity;
  }
  for (const c of cells) c.band = Math.abs(c.z) >= threshold - 1e-12 ? (c.z > 0 ? "hot" : "cold") : "none";
  return {
    cells, rows, cols, mean: round(mean, 3), sd: round(S, 3),
    hot: cells.filter((c) => c.band === "hot").length, cold: cells.filter((c) => c.band === "cold").length,
    threshold: Number.isFinite(threshold) ? round(threshold, 3) : threshold, level, neighbours, fdr,
  };
}

function validateHotspots(i: HotspotIn): Issue[] {
  if (!Array.isArray(i.grid) || i.grid.length < 3 || !Array.isArray(i.grid[0]) || i.grid[0].length < 3) return [{ field: "grid", message: "Enter a grid of at least 3 rows and 3 columns.", severity: "error" }];
  const out: Issue[] = [];
  const cols = i.grid[0].length;
  if (i.grid.some((r) => !Array.isArray(r) || r.length !== cols)) return [{ field: "grid", message: "Every row of the grid must have the same number of values.", severity: "error" }];
  if (i.grid.some((r) => r.some((v) => typeof v !== "number" || !Number.isFinite(v)))) return [{ field: "grid", message: "Every cell must be a number.", severity: "error" }];
  if (i.grid.length * cols > 10000) out.push({ field: "grid", message: "This page takes grids of up to 10,000 cells.", severity: "error" });
  if (i.level !== undefined && !(i.level >= 0.5 && i.level < 1)) out.push({ field: "level", message: "The confidence level is between 0.5 and 1, such as 0.95.", severity: "error" });
  if (i.neighbours !== undefined && i.neighbours !== "queen" && i.neighbours !== "rook") out.push({ field: "neighbours", message: "Neighbours is queen (eight cells) or rook (four cells).", severity: "error" });
  if (!out.length) {
    const flat = i.grid.flat();
    if (new Set(flat).size === 1) out.push({ field: "grid", message: "Every cell has the same value, so there is no pattern to test.", severity: "warning" });
    else if (flat.length < 30) out.push({ field: "grid", message: "With fewer than 30 cells the normal approximation behind the z-scores is rough.", severity: "warning" });
  }
  return out;
}

export const HOTSPOTS: ModelSpec<HotspotIn, HotspotOut> = {
  id: "hotspot-getis-ord",
  name: "Hotspot detection",
  question: "Which cells of a grid have significantly more, or fewer, events than the grid as a whole?",
  summary: "Computes the Getis-Ord Gi* statistic for every cell of a grid from the cell and its neighbours, and flags the cells whose z-score is significant at the chosen level, with an optional false discovery rate correction.",
  kind: "geospatial",
  family: "spatial",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Incident and report counts", "Case surveillance", "Service demand", "Sample positivity by area"],
  method: { name: "Getis-Ord Gi* with binary contiguity weights; Benjamini-Hochberg correction optional", reference: "Getis and Ord 1992, Geographical Analysis 24:189-206; Ord and Getis 1995, Geographical Analysis 27:286-306; Benjamini and Hochberg 1995, JRSS B 57:289-300" },
  inputs: [
    { key: "grid", label: "Grid of counts", type: "matrix", help: "One row per line, values separated by spaces or commas." },
    { key: "level", label: "Confidence level", type: "proportion", optional: true, min: 0.8, max: 0.999 },
    { key: "neighbours", label: "Neighbours", type: "choice", choices: ["queen", "rook"], optional: true, help: "Queen counts the eight surrounding cells, rook the four that share an edge." },
    { key: "fdr", label: "False discovery rate correction", type: "boolean", optional: true, help: "Controls the expected share of flagged cells that are false." },
  ],
  outputs: [
    { key: "cells", label: "Cells with z-score, p-value and band", type: "table" },
    { key: "hot", label: "Hot cells", type: "count" },
    { key: "cold", label: "Cold cells", type: "count" },
    { key: "threshold", label: "z threshold applied", type: "number" },
  ],
  assumptions: [
    "Cells are equal in size, so counts are comparable without a denominator. Rates should be computed first where populations differ.",
    "Under the null hypothesis values are arranged at random across the grid, and Gi* is approximately standard normal.",
    "A cell and the cells that touch it form the neighbourhood; edge cells have fewer neighbours and the statistic accounts for that.",
  ],
  limits: [
    "One test is run per cell. Without the correction, about 5 in 100 cells are flagged at the 95% level when there is no pattern at all.",
    "The result depends on cell size: a cluster smaller than a cell, or split across a boundary, can be missed.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "detect_hotspots" },
  example: { grid: [
    [2, 3, 1, 4, 2, 3, 2, 1, 3, 2],
    [3, 2, 4, 3, 2, 1, 3, 2, 2, 4],
    [1, 4, 3, 2, 3, 4, 9, 11, 8, 3],
    [2, 3, 2, 3, 2, 8, 14, 16, 10, 2],
    [3, 2, 3, 1, 3, 7, 12, 13, 9, 3],
    [2, 1, 2, 3, 2, 3, 6, 7, 4, 2],
    [0, 1, 0, 2, 3, 2, 3, 2, 3, 1],
    [1, 0, 1, 1, 2, 3, 2, 4, 2, 3],
  ] },
  validate: validateHotspots,
  run: hotspots,
};

/* ── kernel density over points ──────────────────────────────────────── */

export type Point = { x: number; y: number; weight?: number };
export type DensityIn = { points: Point[]; bandwidth?: number; cells?: number };
export type DensityOut = {
  /** Density per unit area at each cell centre, row 0 at the smallest y. */
  grid: number[][];
  x0: number; y0: number; cell: number; rows: number; cols: number;
  bandwidth: number;
  /** True when the bandwidth came from Scott's rule and was not given. */
  chosen: boolean;
  peak: { x: number; y: number; density: number };
  /** Share of the total mass that falls inside the grid; close to 1 when the margin is wide enough. */
  mass: number;
  n: number;
};

export function density({ points, bandwidth, cells = 40 }: DensityIn): DensityOut {
  const n = points.length;
  const w = points.map((p) => p.weight ?? 1), W = w.reduce((s, v) => s + v, 0) || 1;
  const mx = points.reduce((s, p, i) => s + w[i] * p.x, 0) / W, my = points.reduce((s, p, i) => s + w[i] * p.y, 0) / W;
  const sx = Math.sqrt(points.reduce((s, p, i) => s + w[i] * (p.x - mx) ** 2, 0) / W), sy = Math.sqrt(points.reduce((s, p, i) => s + w[i] * (p.y - my) ** 2, 0) / W);
  // Scott's rule in two dimensions: h = sigma * n^(-1/6), with sigma the mean of the two standard deviations.
  const scott = ((sx + sy) / 2 || 1) * n ** (-1 / 6);
  const h = bandwidth && bandwidth > 0 ? bandwidth : scott;
  const minX = Math.min(...points.map((p) => p.x)) - 3 * h, maxX = Math.max(...points.map((p) => p.x)) + 3 * h;
  const minY = Math.min(...points.map((p) => p.y)) - 3 * h, maxY = Math.max(...points.map((p) => p.y)) + 3 * h;
  const cell = Math.max(maxX - minX, maxY - minY) / cells;
  const cols = Math.max(1, Math.ceil((maxX - minX) / cell)), rows = Math.max(1, Math.ceil((maxY - minY) / cell));
  const norm = 1 / (2 * Math.PI * h * h * W);
  const grid: number[][] = [];
  let peak = { x: 0, y: 0, density: -1 }, mass = 0;
  for (let r = 0; r < rows; r++) {
    const y = minY + (r + 0.5) * cell, line: number[] = [];
    for (let c = 0; c < cols; c++) {
      const x = minX + (c + 0.5) * cell;
      let d = 0;
      for (let i = 0; i < n; i++) {
        const q = ((x - points[i].x) ** 2 + (y - points[i].y) ** 2) / (2 * h * h);
        if (q < 18) d += w[i] * Math.exp(-q);
      }
      d *= norm; mass += d * cell * cell;
      if (d > peak.density) peak = { x, y, density: d };
      line.push(d);
    }
    grid.push(line);
  }
  const sig = (v: number) => Number(v.toPrecision(4));
  return {
    grid: grid.map((l) => l.map(sig)), x0: sig(minX), y0: sig(minY), cell: sig(cell), rows, cols,
    bandwidth: sig(h), chosen: !(bandwidth && bandwidth > 0),
    peak: { x: sig(peak.x), y: sig(peak.y), density: sig(peak.density) }, mass: round(mass, 3), n,
  };
}

function validateDensity(i: DensityIn): Issue[] {
  if (!Array.isArray(i.points) || i.points.length < 3) return [{ field: "points", message: "Enter at least three points.", severity: "error" }];
  const out: Issue[] = [];
  if (i.points.some((p) => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) out.push({ field: "points", message: "Every point needs two numbers, x and y.", severity: "error" });
  if (i.points.some((p) => p && p.weight !== undefined && !(Number.isFinite(p.weight) && p.weight >= 0))) out.push({ field: "points", message: "A weight must be zero or more.", severity: "error" });
  if (i.points.length > 5000) out.push({ field: "points", message: "This page takes up to 5,000 points.", severity: "error" });
  if (i.bandwidth !== undefined && !(i.bandwidth > 0)) out.push({ field: "bandwidth", message: "The bandwidth is a distance above zero, in the units of the coordinates.", severity: "error" });
  if (i.cells !== undefined && !(Number.isInteger(i.cells) && i.cells >= 8 && i.cells <= 120)) out.push({ field: "cells", message: "Grid cells along the longer side is a whole number from 8 to 120.", severity: "error" });
  if (!out.length && i.points.length < 20) out.push({ field: "points", message: "With fewer than 20 points the surface mostly shows the kernel around each point.", severity: "warning" });
  return out;
}

export const DENSITY: ModelSpec<DensityIn, DensityOut> = {
  id: "kernel-density",
  name: "Kernel density surface",
  question: "Where are these points concentrated, as a smooth surface instead of a count per cell?",
  summary: "Estimates a continuous density surface from point locations with a Gaussian kernel, on a regular grid, with the bandwidth taken from Scott's rule unless one is given.",
  kind: "geospatial",
  family: "spatial",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Reports, visits and sightings", "Sample locations", "Any set of located events"],
  method: { name: "Bivariate Gaussian kernel density estimate with Scott's rule bandwidth", reference: "Silverman 1986, Density Estimation for Statistics and Data Analysis; Scott 1992, Multivariate Density Estimation" },
  inputs: [
    { key: "points", label: "Points", type: "points", help: "One per line: x, y and an optional weight." },
    { key: "bandwidth", label: "Bandwidth", type: "number", optional: true, help: "The kernel's standard deviation, in the units of the coordinates. Scott's rule unless set." },
    { key: "cells", label: "Grid cells on the longer side", type: "count", optional: true, min: 8, max: 120 },
  ],
  outputs: [
    { key: "grid", label: "Density per unit area", type: "matrix" },
    { key: "bandwidth", label: "Bandwidth used", type: "number" },
    { key: "peak", label: "Location of the highest density", type: "text" },
    { key: "mass", label: "Share of the density inside the grid", type: "proportion" },
  ],
  assumptions: [
    "Coordinates are in a projected system where a unit is the same distance in x and y.",
    "One bandwidth suits the whole area. Dense and sparse regions are smoothed equally.",
    "Each point is an independent event; repeated reports of the same event should be removed first.",
  ],
  limits: [
    "The surface describes where points were recorded, which reflects where people looked as well as where events happened.",
    "Density does not stop at barriers such as rivers or boundaries, and it says nothing about statistical significance; use the hotspot model for that.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "estimate_density" },
  example: { points: samplePoints() },
  validate: validateDensity,
  run: density,
};

/** 60 fixed sample points: two concentrations and a scattered background, from a seeded generator. */
function samplePoints(): Point[] {
  const r = rng(7), pts: Point[] = [];
  for (let i = 0; i < 26; i++) pts.push({ x: round(3 + 0.7 * gaussian(r), 2), y: round(6.5 + 0.6 * gaussian(r), 2) });
  for (let i = 0; i < 20; i++) pts.push({ x: round(7 + 0.9 * gaussian(r), 2), y: round(3 + 0.7 * gaussian(r), 2) });
  for (let i = 0; i < 14; i++) pts.push({ x: round(10 * r(), 2), y: round(9 * r(), 2) });
  return pts;
}
