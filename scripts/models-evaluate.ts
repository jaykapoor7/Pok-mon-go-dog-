/* Evaluates every runnable model in the Model Library by simulation and
   writes src/lib/models/evaluations.json. Seeded, so it reproduces exactly:
     node --import tsx scripts/models-evaluate.ts
   Every metric says what it was measured on. None of these are field
   results; they show the method behaves as stated when its assumptions hold. */
import { writeFileSync } from "node:fs";
import { binomial, gaussian, poisson, rng } from "../src/lib/models/stats";
import { density, hotspots } from "../src/lib/models/spatial";
import { abundance, meanInterval, proportion } from "../src/lib/models/estimation";
import { dbscan, kmeans, type XY } from "../src/lib/models/clustering";
import { forecast } from "../src/lib/models/forecasting";
import { allocate, locate, type AllocUnit } from "../src/lib/models/optimisation";
import { chapman } from "../src/lib/models/population";
import { coverage } from "../src/lib/models/coverage";
import { plan, type PlanArea } from "../src/lib/models/planning";
import { reidentify, type Candidate, type Sex, type Size, type Traits } from "../src/lib/models/reid";
import type { Metric } from "../src/lib/models/types";

const pct = (v: number) => Math.round(v * 1000) / 10;
const out: Record<string, { metrics: Metric[]; how: string }> = {};

// ── Population: 4,000 simulated surveys of 600 dogs, 150 marked, each dog seen with probability 0.35.
{
  const r = rng(11), N = 600, M = 150, p = 0.35, reps = 4000;
  let bias = 0, inside = 0; const widths: number[] = [];
  for (let k = 0; k < reps; k++) {
    const R = binomial(M, p, r), C = R + binomial(N - M, p, r);
    const e = chapman({ marked: M, seen: C, markedSeen: R });
    bias += (e.estimate - N) / N;
    if (e.lower <= N && N <= e.upper) inside++;
    widths.push((e.upper - e.lower) / N);
  }
  widths.sort((a, b) => a - b);
  out["population-mark-resight"] = {
    how: "4,000 simulated sighting surveys of 600 dogs, 150 of them marked, each dog seen with probability 0.35. Simulation, not field data.",
    metrics: [
      { name: "Average error of the estimate", value: pct(bias / reps), unit: "%", on: "simulated surveys", better: "lower" },
      { name: "Intervals that contain the true number", value: pct(inside / reps), unit: "%", on: "simulated surveys, 95% intervals", better: "closer-to-95" },
      { name: "Typical interval width", value: pct(widths[reps >> 1]), unit: "%", on: "share of the true population", better: "lower" },
    ],
  };
}

// ── Coverage: true coverage from 50% to 90%, 150 dogs seen per survey, 2,000 surveys at each level.
{
  const r = rng(23), n = 150, reps = 2000; let inside = 0, wrong = 0, total = 0;
  for (let t = 50; t <= 90; t += 5) {
    const truth = t / 100;
    for (let k = 0; k < reps; k++) {
      const marked = binomial(n, truth, r);
      const row = coverage({ areas: [{ area: "x", seen: n, marked }] }).rows[0];
      if (row.lower <= truth && truth <= row.upper) inside++;
      if ((row.verdict === "reached" && truth < 0.7) || (row.verdict === "not-reached" && truth >= 0.7)) wrong++;
      total++;
    }
  }
  out["vaccination-coverage"] = {
    how: "18,000 simulated surveys of 150 dogs each, with true coverage from 50% to 90%. Simulation, not field data.",
    metrics: [
      { name: "Intervals that contain the true coverage", value: pct(inside / total), unit: "%", on: "simulated surveys, 95% intervals", better: "closer-to-95" },
      { name: "Wrong verdicts", value: pct(wrong / total), unit: "%", on: "reached called when not, or the reverse", better: "lower" },
    ],
  };
}

// ── Planning: 1,000 random cities of eight areas; compared with splitting days by population, and with the best possible count.
{
  const r = rng(37), reps = 1000; let extra = 0, never = 0, optimal = 0;
  for (let k = 0; k < reps; k++) {
    const areas: PlanArea[] = Array.from({ length: 8 }, (_, i) => ({ area: `A${i}`, population: 200 + Math.floor(r() * 700), coverage: Math.round((0.3 + r() * 0.55) * 100) / 100 }));
    const teams = 2 + Math.floor(r() * 3), days = 3 + Math.floor(r() * 4), perTeamDay = 40 + Math.floor(r() * 21);
    const o = plan({ areas, teams, days, perTeamDay });
    extra += o.reaching - o.baseline.reaching;
    if (o.reaching < o.baseline.reaching) never++;
    // Best possible number of areas brought to target within the days (every subset of eight).
    const already = areas.filter((a) => a.coverage >= 0.7).length;
    const costs = areas.map((a) => Math.ceil(Math.max(0, Math.ceil(0.7 * a.population - a.coverage * a.population)) / perTeamDay));
    let best = 0;
    for (let m = 0; m < 256; m++) {
      let c = 0, n = 0;
      for (let i = 0; i < 8; i++) if (m & (1 << i) && costs[i] > 0) { c += costs[i]; n++; }
      if (c <= teams * days) best = Math.max(best, n);
    }
    if (o.reaching >= best + already) optimal++;
  }
  out["intervention-planning"] = {
    how: "1,000 random cities of eight areas, 2 to 4 teams for 3 to 6 days. Compared with splitting team-days by population, and with every possible choice of areas.",
    metrics: [
      { name: "Extra areas reaching 70%, against splitting by population", value: Math.round((extra / reps) * 10) / 10, unit: "", on: "per simulated city", better: "higher" },
      { name: "Cities where it reached the best possible count", value: pct(optimal / reps), unit: "%", on: "simulated cities", better: "higher" },
      { name: "Cities where it did worse than splitting by population", value: pct(never / reps), unit: "%", on: "simulated cities", better: "lower" },
    ],
  };
}

// ── Re-identification by traits: 1,500 dogs in 4 km² (about 375 per km²), 2,000 noisy sightings.
{
  const r = rng(53);
  const COLS = ["black", "white", "tan", "brown", "grey", "brindle"];
  const SZ: Size[] = ["small", "medium", "large"];
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const gauss = () => Math.sqrt(-2 * Math.log(r() || 1e-9)) * Math.cos(2 * Math.PI * r());
  const dogs: Candidate[] = Array.from({ length: 1500 }, (_, i) => {
    const c1 = pick(COLS); const colours = r() < 0.6 ? [c1, pick(COLS.filter((c) => c !== c1))] : [c1];
    return { id: `D${i}`, name: `D${i}`, sex: (r() < 0.5 ? "male" : "female") as Sex, size: pick(SZ), colours, earNotch: r() < 0.6, collar: r() < 0.1, x: r() * 2000, y: r() * 2000, daysSince: Math.floor(r() * 300) };
  });
  const reps = 2000; let top1 = 0, top5 = 0, likely = 0, falseLikely = 0;
  for (let k = 0; k < reps; k++) {
    const d = pick(dogs);
    let colours = [...d.colours];
    if (r() < 0.15) colours = r() < 0.5 && colours.length > 1 ? colours.slice(0, 1) : [...colours, pick(COLS)];
    let size: Size | "unknown" = d.size;
    if (r() < 0.15) size = SZ[Math.max(0, Math.min(2, SZ.indexOf(d.size as Size) + (r() < 0.5 ? -1 : 1)))];
    const s: Traits = { sex: r() < 0.2 ? "unknown" : d.sex, size, colours, earNotch: r() < 0.1 ? null : d.earNotch, collar: null, x: d.x + gauss() * 150, y: d.y + gauss() * 150 };
    const near = dogs.filter((c) => Math.hypot(c.x - s.x, c.y - s.y) < 1500);
    const o = reidentify({ sighting: s, candidates: near });
    if (o.rows[0]?.id === d.id) top1++;
    if (o.rows.some((x) => x.id === d.id)) top5++;
    if (o.rows.find((x) => x.id === d.id)?.band === "likely") likely++;
    falseLikely += o.rows.filter((x) => x.id !== d.id && x.band === "likely").length;
  }
  out["reidentification-traits"] = {
    how: "2,000 simulated sightings of 1,500 dogs spread over 2 km × 2 km, about 375 dogs per km², with traits misrecorded 10 to 20% of the time and places off by about 150 m. Simulation, not field data.",
    metrics: [
      { name: "Right animal ranked first", value: pct(top1 / reps), unit: "%", on: "simulated sightings", better: "higher" },
      { name: "Right animal in the top five", value: pct(top5 / reps), unit: "%", on: "simulated sightings", better: "higher" },
      { name: "Right animal marked likely", value: pct(likely / reps), unit: "%", on: "simulated sightings", better: "higher" },
      { name: "Other animals also marked likely, per sighting", value: Math.round((falseLikely / reps) * 10) / 10, unit: "", on: "simulated sightings", better: "lower" },
    ],
  };
}

// ── Hotspots: 12 by 12 grids of Poisson counts, mean 5, with a 3 by 3 block at three times the rate; and grids with no block at all.
{
  const r = rng(71), reps = 500; let found = 0, falseHot = 0, bg = 0, foundFdr = 0, falseFdr = 0, nullFlag = 0, nullFlagFdr = 0;
  for (let k = 0; k < reps; k++) {
    const r0 = 1 + Math.floor(r() * 8), c0 = 1 + Math.floor(r() * 8);
    const inside = (i: number, j: number) => i >= r0 && i < r0 + 3 && j >= c0 && j < c0 + 3;
    const grid = Array.from({ length: 12 }, (_, i) => Array.from({ length: 12 }, (_, j) => poisson(inside(i, j) ? 15 : 5, r)));
    const flat = Array.from({ length: 12 }, () => Array.from({ length: 12 }, () => poisson(5, r)));
    const o = hotspots({ grid }), f = hotspots({ grid, fdr: true });
    // A background cell touching the block is expected to be flagged with it, so false alarms are counted two or more cells away.
    const far = (i: number, j: number) => i < r0 - 1 || i > r0 + 3 || j < c0 - 1 || j > c0 + 3;
    o.cells.forEach((c, n) => {
      if (inside(c.row, c.col)) { if (c.band === "hot") found++; if (f.cells[n].band === "hot") foundFdr++; }
      else if (far(c.row, c.col)) { bg++; if (c.band !== "none") falseHot++; if (f.cells[n].band !== "none") falseFdr++; }
    });
    const n0 = hotspots({ grid: flat }), n1 = hotspots({ grid: flat, fdr: true });
    nullFlag += n0.hot + n0.cold; nullFlagFdr += n1.hot + n1.cold;
  }
  out["hotspot-getis-ord"] = {
    how: "500 simulated 12 by 12 grids of Poisson counts with mean 5 and one 3 by 3 block at three times that rate, and 500 grids with no block. 95% level. Simulation, not field data.",
    metrics: [
      { name: "Cells of the planted block flagged hot", value: pct(found / (reps * 9)), unit: "%", on: "simulated grids, no correction", better: "higher" },
      { name: "Cells of the planted block flagged hot, with the correction", value: pct(foundFdr / (reps * 9)), unit: "%", on: "simulated grids, false discovery rate correction", better: "higher" },
      { name: "Cells away from the block flagged", value: pct(falseHot / bg), unit: "%", on: "cells two or more away from the block, no correction", better: "lower" },
      { name: "Cells away from the block flagged, with the correction", value: pct(falseFdr / bg), unit: "%", on: "cells two or more away from the block", better: "lower" },
      { name: "Cells flagged when there is no pattern", value: pct(nullFlag / (reps * 144)), unit: "%", on: "grids with no block, no correction; 5% is expected", better: "lower" },
      { name: "Cells flagged when there is no pattern, with the correction", value: pct(nullFlagFdr / (reps * 144)), unit: "%", on: "grids with no block", better: "lower" },
    ],
  };
}

// ── Kernel density: 300 samples of 200 points from a known two-group mixture; the estimate against the true density.
{
  const r = rng(83), reps = 300; let ise = 0, peakErr = 0, mass = 0;
  const truth = (x: number, y: number) => 0.6 * Math.exp(-((x - 3) ** 2 + (y - 6) ** 2) / 2) / (2 * Math.PI) + 0.4 * Math.exp(-((x - 7) ** 2 + (y - 3) ** 2) / (2 * 1.44)) / (2 * Math.PI * 1.44);
  let truthSq = 0;
  for (let k = 0; k < reps; k++) {
    const points = Array.from({ length: 200 }, () => (r() < 0.6 ? { x: 3 + gaussian(r), y: 6 + gaussian(r) } : { x: 7 + 1.2 * gaussian(r), y: 3 + 1.2 * gaussian(r) }));
    const o = density({ points });
    let e = 0, t2 = 0;
    o.grid.forEach((line, i) => line.forEach((d, j) => { const t = truth(o.x0 + (j + 0.5) * o.cell, o.y0 + (i + 0.5) * o.cell); e += (d - t) ** 2 * o.cell ** 2; t2 += t * t * o.cell ** 2; }));
    ise += e; truthSq += t2; mass += o.mass;
    peakErr += Math.hypot(o.peak.x - 3, o.peak.y - 6);
  }
  out["kernel-density"] = {
    how: "300 simulated samples of 200 points from a known mixture of two Gaussian groups (60% with standard deviation 1, 40% with 1.2), bandwidth from Scott's rule. Simulation, not field data.",
    metrics: [
      { name: "Integrated squared error, as a share of the true density's", value: pct(ise / truthSq), unit: "%", on: "simulated samples", better: "lower" },
      { name: "Mean distance from the estimated peak to the true mode", value: Math.round((peakErr / reps) * 100) / 100, unit: "", on: "in units of the larger group's standard deviation", better: "lower" },
      { name: "Density captured inside the grid", value: pct(mass / reps), unit: "%", on: "simulated samples", better: "higher" },
    ],
  };
}

// ── Proportion: true shares from 5% to 95%, samples of 40 and of 200; both intervals.
{
  const r = rng(97), reps = 2000; let wIn = 0, bIn = 0, total = 0, wrong = 0, small = 0, wSmall = 0, bSmall = 0;
  for (const n of [40, 200]) for (let t = 5; t <= 95; t += 5) {
    const truth = t / 100;
    for (let k = 0; k < reps; k++) {
      const row = proportion({ groups: [{ group: "x", n, k: binomial(n, truth, r) }], target: 0.8 }).rows[0];
      total++;
      if (row.lower <= truth && truth <= row.upper) { wIn++; if (n === 40) wSmall++; }
      if (row.betaLower <= truth && truth <= row.betaUpper) { bIn++; if (n === 40) bSmall++; }
      if (n === 40) small++;
      if ((row.verdict === "reached" && truth < 0.8) || (row.verdict === "not-reached" && truth >= 0.8)) wrong++;
    }
  }
  out["proportion-interval"] = {
    how: "76,000 simulated samples of 40 and of 200 units, with true shares from 5% to 95% and a target of 80%. Simulation, not field data.",
    metrics: [
      { name: "Wilson intervals that contain the true share", value: pct(wIn / total), unit: "%", on: "all simulated samples, 95% intervals", better: "closer-to-95" },
      { name: "Beta intervals that contain the true share", value: pct(bIn / total), unit: "%", on: "all simulated samples, 95% intervals", better: "closer-to-95" },
      { name: "Wilson intervals that contain the true share, samples of 40", value: pct(wSmall / small), unit: "%", on: "samples of 40 units", better: "closer-to-95" },
      { name: "Beta intervals that contain the true share, samples of 40", value: pct(bSmall / small), unit: "%", on: "samples of 40 units", better: "closer-to-95" },
      { name: "Wrong verdicts", value: pct(wrong / total), unit: "%", on: "reached called when the true share is below target, or the reverse", better: "lower" },
    ],
  };
}

// ── Abundance: a population of 2,000, two independent samples catching 20% and 25%; then with unequal catchability.
{
  const r = rng(101), N = 2000, reps = 4000; let bias = 0, inside = 0, biasH = 0, insideH = 0;
  for (let k = 0; k < reps; k++) {
    let M = 0, C = 0, R = 0, Mh = 0, Ch = 0, Rh = 0;
    for (let i = 0; i < N; i++) {
      const a = r() < 0.2, b = r() < 0.25; if (a) M++; if (b) C++; if (a && b) R++;
      // Heterogeneous: half the units are three times as easy to catch as the other half, in both samples.
      const easy = i % 2 === 0, ah = r() < (easy ? 0.3 : 0.1), bh = r() < (easy ? 0.375 : 0.125); if (ah) Mh++; if (bh) Ch++; if (ah && bh) Rh++;
    }
    const e = abundance({ marked: M, caught: C, recaptured: R }), h = abundance({ marked: Mh, caught: Ch, recaptured: Rh });
    bias += (e.estimate - N) / N; if (e.lower <= N && N <= e.upper) inside++;
    biasH += (h.estimate - N) / N; if (h.lower <= N && N <= h.upper) insideH++;
  }
  out["abundance-capture-recapture"] = {
    how: "4,000 simulated pairs of samples from a closed population of 2,000, the first catching 20% and the second 25%; repeated with half the units three times as catchable as the rest. Simulation, not field data.",
    metrics: [
      { name: "Average error of the estimate", value: pct(bias / reps), unit: "%", on: "equal catchability", better: "lower" },
      { name: "Intervals that contain the true size", value: pct(inside / reps), unit: "%", on: "equal catchability, 95% intervals", better: "closer-to-95" },
      { name: "Average error when catchability is unequal", value: pct(biasH / reps), unit: "%", on: "half the units three times as catchable", better: "lower" },
      { name: "Intervals that contain the true size when catchability is unequal", value: pct(insideH / reps), unit: "%", on: "half the units three times as catchable", better: "closer-to-95" },
    ],
  };
}

// ── Mean: samples of 30 from a normal and from a skewed (log-normal) population; both intervals.
{
  const r = rng(109), reps = 3000; let tN = 0, bN = 0, tS = 0, bS = 0;
  const skewMean = Math.exp(0.5);
  for (let k = 0; k < reps; k++) {
    const a = meanInterval({ values: Array.from({ length: 30 }, () => 50 + 10 * gaussian(r)), resamples: 1000, seed: k + 1 });
    if (a.t.lower <= 50 && 50 <= a.t.upper) tN++; if (a.bootstrap.lower <= 50 && 50 <= a.bootstrap.upper) bN++;
    const b = meanInterval({ values: Array.from({ length: 30 }, () => Math.exp(gaussian(r))), resamples: 1000, seed: k + 1 });
    if (b.t.lower <= skewMean && skewMean <= b.t.upper) tS++; if (b.bootstrap.lower <= skewMean && skewMean <= b.bootstrap.upper) bS++;
  }
  out["mean-interval"] = {
    how: "3,000 simulated samples of 30 values from a normal population, and 3,000 from a log-normal one (strongly right-skewed). 1,000 bootstrap resamples each. Simulation, not field data.",
    metrics: [
      { name: "t intervals that contain the true mean, normal data", value: pct(tN / reps), unit: "%", on: "95% intervals", better: "closer-to-95" },
      { name: "Bootstrap intervals that contain the true mean, normal data", value: pct(bN / reps), unit: "%", on: "95% intervals", better: "closer-to-95" },
      { name: "t intervals that contain the true mean, skewed data", value: pct(tS / reps), unit: "%", on: "95% intervals, log-normal samples", better: "closer-to-95" },
      { name: "Bootstrap intervals that contain the true mean, skewed data", value: pct(bS / reps), unit: "%", on: "95% intervals, log-normal samples", better: "closer-to-95" },
    ],
  };
}

/** Three Gaussian groups of 40 points and, optionally, uniform background points; returns the points and their true group (-1 for background). */
function blobs(r: () => number, sd: number, background: number) {
  const centres: [number, number][] = [[2.5, 7], [7.5, 7], [5, 2.5]];
  const points: XY[] = [], truth: number[] = [];
  centres.forEach(([cx, cy], g) => { for (let i = 0; i < 40; i++) { points.push({ x: cx + sd * gaussian(r), y: cy + sd * gaussian(r) }); truth.push(g); } });
  for (let i = 0; i < background; i++) { points.push({ x: 10 * r(), y: 9.5 * r() }); truth.push(-1); }
  return { points, truth };
}
/** Share of grouped points whose cluster is the commonest cluster of their true group. */
function agreement(labels: number[], truth: number[]) {
  let right = 0, total = 0;
  for (let g = 0; g < 3; g++) {
    const mine = labels.filter((_, i) => truth[i] === g), tally = new Map<number, number>();
    mine.forEach((l) => { if (l >= 0) tally.set(l, (tally.get(l) ?? 0) + 1); });
    right += Math.max(0, ...tally.values()); total += mine.length;
  }
  return right / total;
}

// ── DBSCAN: three groups of 40 points (sd 0.5) and 20 background points.
{
  const r = rng(113), reps = 500; let three = 0, agree = 0, noiseRight = 0, groupedAsNoise = 0;
  for (let k = 0; k < reps; k++) {
    const { points, truth } = blobs(r, 0.5, 20);
    const o = dbscan({ points, eps: 0.6, minPoints: 5 });
    if (o.clusters.length === 3) three++;
    agree += agreement(o.labels, truth);
    noiseRight += o.labels.filter((l, i) => truth[i] === -1 && l === -1).length / 20;
    groupedAsNoise += o.labels.filter((l, i) => truth[i] !== -1 && l === -1).length / 120;
  }
  out["dbscan"] = {
    how: "500 simulated sets of three Gaussian groups of 40 points (standard deviation 0.5, centres about 5 apart) with 20 uniform background points; radius 0.6, minimum 5. Simulation, not field data.",
    metrics: [
      { name: "Runs that found exactly three clusters", value: pct(three / reps), unit: "%", on: "simulated point sets", better: "higher" },
      { name: "Group points placed in their group's cluster", value: pct(agree / reps), unit: "%", on: "simulated point sets", better: "higher" },
      { name: "Background points labelled noise", value: pct(noiseRight / reps), unit: "%", on: "the rest fell inside or beside a group", better: "higher" },
      { name: "Group points labelled noise", value: pct(groupedAsNoise / reps), unit: "%", on: "points in the thin edge of a group", better: "lower" },
    ],
  };
}

// ── k-means: three groups of 40 points, well separated (sd 0.7) and overlapping (sd 1.3).
{
  const r = rng(127), reps = 300; let agree = 0, picked = 0, agreeHard = 0, pickedHard = 0, sil = 0, silHard = 0;
  for (let k = 0; k < reps; k++) {
    const a = blobs(r, 0.7, 0), o = kmeans({ points: a.points, k: 3, seed: k + 1 });
    agree += agreement(o.labels, a.truth); sil += o.silhouette;
    if (o.scan.reduce((x, y) => (y.silhouette > x.silhouette ? y : x)).k === 3) picked++;
    const b = blobs(r, 1.3, 0), h = kmeans({ points: b.points, k: 3, seed: k + 1 });
    agreeHard += agreement(h.labels, b.truth); silHard += h.silhouette;
    if (h.scan.reduce((x, y) => (y.silhouette > x.silhouette ? y : x)).k === 3) pickedHard++;
  }
  out["kmeans-silhouette"] = {
    how: "300 simulated sets of three Gaussian groups of 40 points with centres about 5 apart, once with standard deviation 0.7 (separated) and once with 1.3 (overlapping). Simulation, not field data.",
    metrics: [
      { name: "Points placed in their group's cluster, separated groups", value: pct(agree / reps), unit: "%", on: "k set to 3", better: "higher" },
      { name: "Runs where the silhouette was highest at k = 3, separated groups", value: pct(picked / reps), unit: "%", on: "k from 2 to 8", better: "higher" },
      { name: "Mean silhouette, separated groups", value: Math.round((sil / reps) * 100) / 100, unit: "", on: "k set to 3", better: "higher" },
      { name: "Points placed in their group's cluster, overlapping groups", value: pct(agreeHard / reps), unit: "%", on: "k set to 3", better: "higher" },
      { name: "Runs where the silhouette was highest at k = 3, overlapping groups", value: pct(pickedHard / reps), unit: "%", on: "k from 2 to 8", better: "higher" },
      { name: "Mean silhouette, overlapping groups", value: Math.round((silHard / reps) * 100) / 100, unit: "", on: "k set to 3", better: "higher" },
    ],
  };
}

// ── Forecast: 400 simulated monthly series of 60 points (trend, yearly season, noise); the last 12 held out.
{
  const r = rng(131), reps = 400; let mae = 0, naive = 0, inside = 0, inside1 = 0, n = 0, bt = 0, mape = 0;
  for (let k = 0; k < reps; k++) {
    const slope = 0.5 + 2 * r(), amp = 20 + 40 * r(), noise = 8 + 12 * r(), phase = Math.floor(r() * 12);
    const y = Array.from({ length: 60 }, (_, t) => 300 + slope * t + amp * Math.sin((2 * Math.PI * (t + phase)) / 12) + noise * gaussian(r));
    const train = y.slice(0, 48), o = forecast({ series: train, period: 12, horizon: 12 });
    let e = 0;
    o.forecast.forEach((f, h) => {
      const actual = y[48 + h]; e += Math.abs(actual - f.mean); mape += Math.abs((actual - f.mean) / actual);
      naive += Math.abs(actual - train[36 + h]);
      if (f.lower <= actual && actual <= f.upper) { inside++; if (h === 0) inside1++; }
      n++;
    });
    mae += e; bt += o.backtest!.mae / (e / 12);
  }
  out["holt-winters"] = {
    how: "400 simulated monthly series of 60 points with a linear trend, a yearly cycle and normal noise. Fitted on the first 48 points and scored on the 12 held back. Simulation, not field data.",
    metrics: [
      { name: "Mean absolute percentage error over 12 steps", value: pct(mape / n), unit: "%", on: "held-out points", better: "lower" },
      { name: "Mean absolute error, as a share of the seasonal naive forecast's", value: pct(mae / naive), unit: "%", on: "held-out points; below 100% beats repeating last year", better: "lower" },
      { name: "Held-out points inside the interval", value: pct(inside / n), unit: "%", on: "95% prediction intervals, steps 1 to 12", better: "closer-to-95" },
      { name: "Held-out points inside the interval, one step ahead", value: pct(inside1 / reps), unit: "%", on: "95% prediction intervals", better: "closer-to-95" },
      { name: "Backtest error against the error then realised", value: Math.round((bt / reps) * 100) / 100, unit: "ratio", on: "mean ratio of backtest MAE to held-out MAE; 1 means the backtest predicted the error" },
    ],
  };
}

// ── Budgeted allocation: 1,000 random sets of eight units; against a proportional split and against every subset.
{
  const r = rng(137), reps = 1000; let extra = 0, worse = 0, optimal = 0;
  for (let k = 0; k < reps; k++) {
    const units: AllocUnit[] = Array.from({ length: 8 }, (_, i) => ({ unit: `U${i}`, size: 200 + Math.floor(r() * 700), current: Math.round((0.3 + r() * 0.6) * 100) / 100 }));
    const budget = 6 + Math.floor(r() * 18), perEffort = 30 + Math.floor(r() * 31), target = [0.7, 0.8, 0.9][Math.floor(r() * 3)];
    const o = allocate({ units, budget, perEffort, target });
    extra += o.reaching - o.baseline.reaching; if (o.reaching < o.baseline.reaching) worse++;
    const already = units.filter((u) => u.current >= target).length;
    const costs = units.map((u) => Math.ceil(Math.max(0, Math.ceil(target * u.size - u.current * u.size)) / perEffort));
    let best = 0;
    for (let m = 0; m < 256; m++) { let c = 0, n = 0; for (let i = 0; i < 8; i++) if (m & (1 << i) && costs[i] > 0) { c += costs[i]; n++; } if (c <= budget) best = Math.max(best, n); }
    if (o.reaching >= best + already) optimal++;
  }
  out["budget-allocation"] = {
    how: "1,000 random sets of eight units with budgets of 6 to 23 and targets of 70%, 80% or 90%. Compared with a split in proportion to size, and with every possible choice of units.",
    metrics: [
      { name: "Extra units reaching the target, against a proportional split", value: Math.round((extra / reps) * 10) / 10, unit: "", on: "per simulated set", better: "higher" },
      { name: "Sets where it reached the best possible count", value: pct(optimal / reps), unit: "%", on: "checked against all 256 choices of units", better: "higher" },
      { name: "Sets where it did worse than a proportional split", value: pct(worse / reps), unit: "%", on: "simulated sets", better: "lower" },
    ],
  };
}

// ── Facility location: 500 random instances of 14 weighted demand points, 3 sites; against every one of the 364 choices.
{
  const r = rng(139), reps = 500; let optimal = 0, gap = 0, worst = 0, greedyGap = 0;
  for (let k = 0; k < reps; k++) {
    const demand = Array.from({ length: 14 }, () => ({ x: 10 * r(), y: 10 * r(), weight: 1 + Math.floor(r() * 9) }));
    const o = locate({ demand, p: 3 });
    const W = demand.reduce((s, d) => s + d.weight, 0);
    let best = Infinity;
    for (let a = 0; a < 14; a++) for (let b = a + 1; b < 14; b++) for (let c = b + 1; c < 14; c++) {
      let t = 0;
      for (const d of demand) t += d.weight * Math.min(Math.hypot(d.x - demand[a].x, d.y - demand[a].y), Math.hypot(d.x - demand[b].x, d.y - demand[b].y), Math.hypot(d.x - demand[c].x, d.y - demand[c].y));
      if (t < best) best = t;
    }
    const g = o.totalWeightedDistance / best - 1;
    if (g < 1e-4) optimal++;                       // totals are rounded to three places
    gap += g; worst = Math.max(worst, g); greedyGap += (o.steps[2].meanDistance * W) / best - 1;
  }
  out["facility-location-p-median"] = {
    how: "500 random instances of 14 weighted demand points on a 10 by 10 square, placing 3 sites. Compared with all 364 possible choices of sites.",
    metrics: [
      { name: "Instances where it found the best possible sites", value: pct(optimal / reps), unit: "%", on: "checked against every choice", better: "higher" },
      { name: "Mean excess distance over the best possible", value: pct(gap / reps), unit: "%", on: "simulated instances", better: "lower" },
      { name: "Largest excess distance over the best possible", value: pct(worst), unit: "%", on: "the worst of the 500 instances", better: "lower" },
      { name: "Mean excess distance of the greedy pass alone", value: pct(greedyGap / reps), unit: "%", on: "before the interchange pass", better: "lower" },
    ],
  };
}

writeFileSync(new URL("../src/lib/models/evaluations.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
for (const [id, e] of Object.entries(out)) console.log(id, e.metrics.map((m) => `${m.name}: ${m.value}${m.unit ?? ""}`).join(" | "));
