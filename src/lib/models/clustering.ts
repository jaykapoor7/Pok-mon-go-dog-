import type { Issue, ModelSpec } from "./types";
import { isCount, rng, round } from "./stats";
import type { Point } from "./spatial";

/* Clustering: groups of points found from the data. DBSCAN finds groups
   of any shape from local density and leaves isolated points as noise;
   k-means splits the points into a chosen number of compact groups, and
   the silhouette score says how well separated those groups are. */

export type XY = Pick<Point, "x" | "y">;

/* ── DBSCAN ──────────────────────────────────────────────────────────── */

export type DbscanIn = { points: XY[]; eps: number; minPoints: number };
export type DbscanOut = {
  /** Cluster number for each point, from 0; -1 is noise. */
  labels: number[];
  /** True for core points: at least minPoints within eps, itself included. */
  core: boolean[];
  clusters: { id: number; size: number; cx: number; cy: number }[];
  noise: number; eps: number; minPoints: number;
};

export function dbscan({ points, eps, minPoints }: DbscanIn): DbscanOut {
  const n = points.length, e2 = eps * eps;
  const near = points.map((p) => { const out: number[] = []; for (let j = 0; j < n; j++) if ((p.x - points[j].x) ** 2 + (p.y - points[j].y) ** 2 <= e2) out.push(j); return out; });
  const core = near.map((l) => l.length >= minPoints);
  const labels = new Array<number>(n).fill(-2);
  let k = 0;
  for (let i = 0; i < n; i++) {
    if (labels[i] !== -2) continue;
    if (!core[i]) { labels[i] = -1; continue; }
    labels[i] = k;
    const queue = [...near[i]];
    for (let q = 0; q < queue.length; q++) {
      const j = queue[q];
      if (labels[j] === -1) labels[j] = k;          // a border point reached from a core point
      if (labels[j] !== -2) continue;
      labels[j] = k;
      if (core[j]) queue.push(...near[j]);
    }
    k++;
  }
  const clusters = Array.from({ length: k }, (_, id) => {
    const m = points.filter((_, i) => labels[i] === id);
    return { id, size: m.length, cx: round(m.reduce((s, p) => s + p.x, 0) / m.length, 3), cy: round(m.reduce((s, p) => s + p.y, 0) / m.length, 3) };
  });
  return { labels, core, clusters, noise: labels.filter((l) => l === -1).length, eps, minPoints };
}

function pointIssues(points: XY[], min: number, max: number): Issue[] {
  if (!Array.isArray(points) || points.length < min) return [{ field: "points", message: `Enter at least ${min} points.`, severity: "error" }];
  if (points.length > max) return [{ field: "points", message: `This page takes up to ${max.toLocaleString("en-GB")} points.`, severity: "error" }];
  if (points.some((p) => !p || !Number.isFinite(p.x) || !Number.isFinite(p.y))) return [{ field: "points", message: "Every point needs two numbers, x and y.", severity: "error" }];
  return [];
}

function validateDbscan(i: DbscanIn): Issue[] {
  const out = pointIssues(i.points, 3, 3000);
  if (!(i.eps > 0)) out.push({ field: "eps", message: "The neighbourhood radius is a distance above zero.", severity: "error" });
  if (!isCount(i.minPoints) || i.minPoints < 2) out.push({ field: "minPoints", message: "Minimum points is a whole number, 2 or more.", severity: "error" });
  return out;
}

export const DBSCAN: ModelSpec<DbscanIn, DbscanOut> = {
  id: "dbscan",
  name: "Density clustering",
  question: "Which points form dense groups, and which stand alone?",
  summary: "Groups points that have at least a minimum number of neighbours within a radius, joins groups that touch, and labels every point that belongs to no group as noise.",
  kind: "machine-learning",
  family: "clustering",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Located reports and events", "Sites and assets", "Any two-dimensional point set"],
  method: { name: "DBSCAN with Euclidean distance", reference: "Ester, Kriegel, Sander and Xu 1996, Proc. KDD-96:226-231; Schubert et al. 2017, ACM TODS 42(3):19" },
  inputs: [
    { key: "points", label: "Points", type: "points", help: "One per line: x, y." },
    { key: "eps", label: "Neighbourhood radius", type: "number", help: "In the units of the coordinates." },
    { key: "minPoints", label: "Minimum points", type: "count", help: "Neighbours within the radius, the point itself included, that make a point a core point." },
  ],
  outputs: [
    { key: "labels", label: "Cluster for each point (-1 is noise)", type: "list" },
    { key: "clusters", label: "Clusters with size and centre", type: "table" },
    { key: "noise", label: "Noise points", type: "count" },
  ],
  assumptions: [
    "Distance is the straight line between points, in a projected coordinate system.",
    "Clusters have broadly similar density, so one radius and one minimum suit all of them.",
  ],
  limits: [
    "The result depends on the radius and the minimum. A k-distance plot is the usual way to choose the radius and is a planned addition.",
    "A border point within reach of two clusters joins whichever is found first, so its label can depend on the order of the input.",
    "Clusters of very different density cannot be separated with one radius.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "cluster_by_density" },
  example: { eps: 0.9, minPoints: 4, points: sample(11, [[2.5, 7, 0.45, 16], [7, 6.5, 0.55, 18], [5, 2.5, 0.5, 14]], 9) },
  validate: validateDbscan,
  run: dbscan,
};

/** Fixed sample points: Gaussian groups [cx, cy, sd, n] plus uniform background on a 10 by 9 extent. */
function sample(seed: number, groups: [number, number, number, number][], background: number): XY[] {
  const r = rng(seed), g = () => Math.sqrt(-2 * Math.log(r() || 1e-12)) * Math.cos(2 * Math.PI * r());
  const out: XY[] = [];
  for (const [cx, cy, sd, n] of groups) for (let i = 0; i < n; i++) out.push({ x: round(cx + sd * g(), 2), y: round(cy + sd * g(), 2) });
  for (let i = 0; i < background; i++) out.push({ x: round(10 * r(), 2), y: round(9 * r(), 2) });
  return out;
}

/* ── k-means with a silhouette score ─────────────────────────────────── */

export type KmeansIn = { points: XY[]; k: number; seed?: number };
export type KmeansOut = {
  labels: number[];
  centres: { x: number; y: number; size: number }[];
  /** Sum of squared distances from each point to its centre. */
  inertia: number;
  /** Mean silhouette over all points, from -1 to 1. */
  silhouette: number;
  iterations: number; k: number;
  /** Mean silhouette for each k from 2 to 8, with the same seed, to compare choices of k. */
  scan: { k: number; silhouette: number }[];
};

function lloyd(points: XY[], k: number, seed: number) {
  const n = points.length, r = rng(seed);
  const d2 = (p: XY, c: XY) => (p.x - c.x) ** 2 + (p.y - c.y) ** 2;
  let best: { labels: number[]; centres: XY[]; inertia: number; iterations: number } | null = null;
  // Ten k-means++ starts; the run with the lowest inertia is kept.
  for (let start = 0; start < 10; start++) {
    const centres: XY[] = [points[Math.floor(r() * n)]];
    while (centres.length < k) {
      const d = points.map((p) => Math.min(...centres.map((c) => d2(p, c))));
      const total = d.reduce((s, v) => s + v, 0);
      let t = r() * total, pick = n - 1;
      for (let i = 0; i < n; i++) { t -= d[i]; if (t <= 0) { pick = i; break; } }
      centres.push(points[pick]);
    }
    let labels = new Array<number>(n).fill(0), iterations = 0;
    let cs = centres.map((c) => ({ x: c.x, y: c.y }));
    for (; iterations < 100; iterations++) {
      const next = points.map((p) => { let b = 0; for (let c = 1; c < k; c++) if (d2(p, cs[c]) < d2(p, cs[b])) b = c; return b; });
      const moved = next.some((l, i) => l !== labels[i]);
      labels = next;
      cs = cs.map((c, j) => {
        const m = points.filter((_, i) => labels[i] === j);
        return m.length ? { x: m.reduce((s, p) => s + p.x, 0) / m.length, y: m.reduce((s, p) => s + p.y, 0) / m.length } : c;
      });
      if (!moved && iterations > 0) break;
    }
    const inertia = points.reduce((s, p, i) => s + d2(p, cs[labels[i]]), 0);
    if (!best || inertia < best.inertia - 1e-12) best = { labels, centres: cs, inertia, iterations };
  }
  return best!;
}

/** Mean silhouette (Rousseeuw 1987): for each point, (b - a) / max(a, b), with a the mean distance to its own cluster and b to the nearest other. */
export function silhouette(points: XY[], labels: number[], k: number): number {
  const n = points.length;
  const size = new Array<number>(k).fill(0);
  labels.forEach((l) => size[l]++);
  let total = 0;
  for (let i = 0; i < n; i++) {
    if (size[labels[i]] <= 1) continue;             // a point alone in its cluster scores 0
    const sums = new Array<number>(k).fill(0);
    for (let j = 0; j < n; j++) if (j !== i) sums[labels[j]] += Math.hypot(points[i].x - points[j].x, points[i].y - points[j].y);
    const a = sums[labels[i]] / (size[labels[i]] - 1);
    let b = Infinity;
    for (let c = 0; c < k; c++) if (c !== labels[i] && size[c] > 0) b = Math.min(b, sums[c] / size[c]);
    if (Number.isFinite(b)) total += (b - a) / Math.max(a, b);
  }
  return total / n;
}

export function kmeans({ points, k, seed = 1 }: KmeansIn): KmeansOut {
  const fit = lloyd(points, k, seed);
  const distinct = new Set(points.map((p) => `${p.x},${p.y}`)).size;
  const scan: KmeansOut["scan"] = [];
  for (let kk = 2; kk <= Math.min(8, distinct - 1); kk++) {
    const f = kk === k ? fit : lloyd(points, kk, seed);
    scan.push({ k: kk, silhouette: round(silhouette(points, f.labels, kk), 3) });
  }
  return {
    labels: fit.labels,
    centres: fit.centres.map((c, j) => ({ x: round(c.x, 3), y: round(c.y, 3), size: fit.labels.filter((l) => l === j).length })),
    inertia: round(fit.inertia, 3), silhouette: k >= 2 ? round(silhouette(points, fit.labels, k), 3) : 0, iterations: fit.iterations, k, scan,
  };
}

function validateKmeans(i: KmeansIn): Issue[] {
  const out = pointIssues(i.points, 3, 1500);
  if (out.length) return out;
  const distinct = new Set(i.points.map((p) => `${p.x},${p.y}`)).size;
  if (!isCount(i.k) || i.k < 2) out.push({ field: "k", message: "The number of clusters is a whole number, 2 or more.", severity: "error" });
  else if (i.k > distinct) out.push({ field: "k", message: `There are only ${distinct} distinct points, so at most ${distinct} clusters.`, severity: "error" });
  else if (i.k > 12) out.push({ field: "k", message: "This page takes up to 12 clusters.", severity: "error" });
  if (i.seed !== undefined && !isCount(i.seed)) out.push({ field: "seed", message: "The seed is a whole number, zero or more.", severity: "error" });
  return out;
}

export const KMEANS: ModelSpec<KmeansIn, KmeansOut> = {
  id: "kmeans-silhouette",
  name: "k-means clustering",
  question: "How do these points split into k compact groups, and how well separated are the groups?",
  summary: "Partitions points into k clusters by minimising squared distance to cluster centres, reports the mean silhouette of the result, and repeats for k from 2 to 8 so the choices can be compared.",
  kind: "machine-learning",
  family: "clustering",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Service areas and territories", "Grouping sites or samples by two measurements", "Any two-dimensional point set"],
  method: { name: "Lloyd's algorithm with k-means++ seeding, ten starts; mean silhouette width", reference: "Lloyd 1982, IEEE Trans. Inf. Theory 28:129-137; Arthur and Vassilvitskii 2007, Proc. SODA:1027-1035; Rousseeuw 1987, J. Comput. Appl. Math. 20:53-65" },
  inputs: [
    { key: "points", label: "Points", type: "points", help: "One per line: x, y." },
    { key: "k", label: "Clusters (k)", type: "count" },
    { key: "seed", label: "Seed", type: "count", optional: true, help: "The same seed gives the same starting centres and the same result." },
  ],
  outputs: [
    { key: "labels", label: "Cluster for each point", type: "list" },
    { key: "centres", label: "Cluster centres and sizes", type: "table" },
    { key: "silhouette", label: "Mean silhouette", type: "number" },
    { key: "inertia", label: "Within-cluster sum of squares", type: "number" },
    { key: "scan", label: "Silhouette for k from 2 to 8", type: "table" },
  ],
  assumptions: [
    "Clusters are roughly round and similar in spread, since each point joins its nearest centre.",
    "Both coordinates are on the same scale. Measurements in different units should be standardised first.",
  ],
  limits: [
    "Every point is assigned to a cluster, outliers included; use DBSCAN when isolated points should stay out.",
    "The algorithm finds a local minimum. Ten seeded starts reduce the risk and make the result reproducible, without a guarantee of the global minimum.",
    "A high silhouette shows separation in these two coordinates only.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "cluster_k_means" },
  example: { k: 3, points: sample(23, [[2.5, 6.8, 0.7, 18], [7.2, 6.2, 0.8, 20], [4.8, 2.4, 0.7, 16]], 0) },
  validate: validateKmeans,
  run: kmeans,
};
