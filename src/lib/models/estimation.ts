import type { Issue, ModelSpec } from "./types";
import { betaCdf, betaInv, isCount, rng, round, tFor, wilson, zFor } from "./stats";

/* Statistical estimation: a proportion against a target, an abundance from
   two samples, and a mean. Each returns a point estimate with an interval
   and states what the interval assumes. The animal-health models
   (vaccination coverage, population estimate) are presets of the first two. */

/* ── a proportion, per group, against a target ───────────────────────── */

export type ProportionGroup = { group: string; n: number; k: number; size?: number };
export type ProportionIn = { groups: ProportionGroup[]; target?: number; level?: number };
export type ProportionVerdict = "reached" | "not-reached" | "uncertain";
export type ProportionRow = {
  group: string;
  /** Observed share k / n. */
  p: number;
  /** Wilson score interval. */
  lower: number; upper: number;
  /** Equal-tailed credible interval from Beta(k + 1, n - k + 1). */
  betaLower: number; betaUpper: number;
  /** Posterior probability that the true share is at or above the target; null without a target. */
  chance: number | null;
  verdict: ProportionVerdict | null;
  /** Units still needed to bring the group to the target, when its size is given. */
  toTarget: number | null;
};
export type ProportionOut = {
  rows: ProportionRow[];
  pooled: { p: number; lower: number; upper: number };
  target: number | null; reached: number; level: number;
};

export function proportion({ groups, target, level = 0.95 }: ProportionIn): ProportionOut {
  let N = 0, K = 0;
  const tail = (1 - level) / 2;
  const rows = groups.map((g): ProportionRow => {
    N += g.n; K += g.k;
    const w = wilson(g.k, g.n, level);
    const a = g.k + 1, b = g.n - g.k + 1;
    const chance = target === undefined ? null : 1 - betaCdf(target, a, b);
    const verdict: ProportionVerdict | null = target === undefined ? null : w.lower >= target ? "reached" : w.upper < target ? "not-reached" : "uncertain";
    const toTarget = target !== undefined && g.size && g.size > 0 ? Math.max(0, Math.ceil(target * g.size - w.p * g.size)) : null;
    return {
      group: g.group, p: round(w.p, 3), lower: round(w.lower, 3), upper: round(w.upper, 3),
      betaLower: round(betaInv(tail, a, b), 3), betaUpper: round(betaInv(1 - tail, a, b), 3),
      chance: chance === null ? null : round(chance, 3), verdict, toTarget,
    };
  });
  const pw = wilson(K, N, level);
  return {
    rows, pooled: { p: round(pw.p, 3), lower: round(pw.lower, 3), upper: round(pw.upper, 3) },
    target: target ?? null, reached: rows.filter((r) => r.verdict === "reached").length, level,
  };
}

function validateProportion(i: ProportionIn): Issue[] {
  const out: Issue[] = [];
  if (!Array.isArray(i.groups) || !i.groups.length) return [{ field: "groups", message: "Add at least one group.", severity: "error" }];
  if (i.target !== undefined && !(i.target > 0 && i.target < 1)) out.push({ field: "target", message: "The target is a share between 0 and 1, such as 0.8.", severity: "error" });
  if (i.level !== undefined && !(i.level >= 0.5 && i.level < 1)) out.push({ field: "level", message: "The confidence level is between 0.5 and 1, such as 0.95.", severity: "error" });
  i.groups.forEach((g, n) => {
    const name = g?.group || `Row ${n + 1}`;
    if (!g || !isCount(g.n) || g.n < 1) out.push({ field: `groups.${n}.n`, message: `${name}: the sample size must be a whole number above zero.`, severity: "error" });
    else if (!isCount(g.k) || g.k > g.n) out.push({ field: `groups.${n}.k`, message: `${name}: the count with the attribute must be a whole number no larger than the sample size.`, severity: "error" });
    else if (g.n < 30) out.push({ field: `groups.${n}.n`, message: `${name}: a sample below 30 gives a wide interval.`, severity: "warning" });
  });
  return out;
}

export const PROPORTION: ModelSpec<ProportionIn, ProportionOut> = {
  id: "proportion-interval",
  name: "Proportion against a target",
  question: "What share of each group has the attribute, and has the group reached the target?",
  summary: "Computes the share with an attribute in each sampled group, a Wilson score interval, a Beta credible interval and the posterior probability that the true share meets a target.",
  kind: "statistical",
  family: "estimation",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Any sampled share: completion, compliance, coverage, defect rate"],
  method: { name: "Wilson score interval; Beta(k + 1, n - k + 1) posterior from a uniform prior", reference: "Wilson 1927, JASA 22:209-212; Brown, Cai and DasGupta 2001, Statistical Science 16:101-133" },
  inputs: [
    { key: "groups", label: "Groups", type: "table", columns: [
      { key: "group", label: "Group", type: "text" },
      { key: "n", label: "Sampled", type: "count" },
      { key: "k", label: "With attribute", type: "count" },
      { key: "size", label: "Group size", type: "count", optional: true, help: "The whole group, when known. Used to count the units still needed." },
    ] },
    { key: "target", label: "Target share", type: "proportion", optional: true, min: 0.01, max: 0.99 },
    { key: "level", label: "Confidence level", type: "proportion", optional: true, min: 0.8, max: 0.99 },
  ],
  outputs: [
    { key: "p", label: "Observed share", type: "proportion" },
    { key: "lower", label: "Wilson lower bound", type: "proportion" },
    { key: "upper", label: "Wilson upper bound", type: "proportion" },
    { key: "betaLower", label: "Beta lower bound", type: "proportion" },
    { key: "betaUpper", label: "Beta upper bound", type: "proportion" },
    { key: "chance", label: "Probability the target is met", type: "proportion" },
    { key: "verdict", label: "Verdict", type: "choice", choices: ["reached", "not-reached", "uncertain"] },
    { key: "toTarget", label: "Units still needed", type: "count" },
  ],
  assumptions: [
    "Each sampled unit is drawn independently and is equally likely to be sampled whether or not it has the attribute.",
    "A unit is counted in one group only.",
    "The attribute is recorded correctly for every sampled unit.",
  ],
  limits: [
    "A verdict of uncertain means the interval straddles the target; a larger sample resolves it.",
    "Clustered samples (whole households, whole batches) give intervals that are too narrow; a design effect is a planned option.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release. The vaccination coverage model now calls it." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "estimate_proportion" },
  example: { target: 0.8, groups: [
    { group: "Site A", n: 186, k: 164, size: 520 },
    { group: "Site B", n: 154, k: 112, size: 480 },
    { group: "Site C", n: 97, k: 79, size: 410 },
    { group: "Site D", n: 131, k: 71, size: 600 },
  ] },
  validate: validateProportion,
  run: proportion,
};

/* ── abundance from two samples ──────────────────────────────────────── */

export type AbundanceIn = { marked: number; caught: number; recaptured: number; level?: number };
export type AbundanceOut = {
  /** Chapman's nearly unbiased estimate, rounded to a whole unit. */
  estimate: number; lower: number; upper: number; se: number;
  /** Units known to exist: every unit in either sample. */
  known: number;
  /** The uncorrected Lincoln-Petersen estimate, or null when nothing was recaptured. */
  lincolnPetersen: number | null;
  level: number;
};

export function abundance({ marked: M, caught: C, recaptured: R, level = 0.95 }: AbundanceIn): AbundanceOut {
  const N = ((M + 1) * (C + 1)) / (R + 1) - 1;
  const v = ((M + 1) * (C + 1) * (M - R) * (C - R)) / ((R + 1) ** 2 * (R + 2));
  const known = M + C - R;
  const f = Math.max(N - known, 1e-9);
  const z = zFor(level);
  const k = Math.exp(z * Math.sqrt(Math.log(1 + v / (f * f))));
  return {
    estimate: round(N), lower: round(known + f / k), upper: round(known + f * k), se: round(Math.sqrt(v), 1), known,
    lincolnPetersen: R > 0 ? round((M * C) / R) : null, level,
  };
}

function validateAbundance(i: AbundanceIn): Issue[] {
  const out: Issue[] = [];
  if (!isCount(i.marked) || i.marked < 1) out.push({ field: "marked", message: "The first sample must be a whole number above zero.", severity: "error" });
  if (!isCount(i.caught) || i.caught < 1) out.push({ field: "caught", message: "The second sample must be a whole number above zero.", severity: "error" });
  if (!isCount(i.recaptured)) out.push({ field: "recaptured", message: "Enter how many units were in both samples.", severity: "error" });
  if (i.level !== undefined && !(i.level >= 0.5 && i.level < 1)) out.push({ field: "level", message: "The confidence level is between 0.5 and 1, such as 0.95.", severity: "error" });
  if (out.length) return out;
  if (i.recaptured > i.caught) out.push({ field: "recaptured", message: "Units in both samples cannot be more than the second sample.", severity: "error" });
  if (i.recaptured > i.marked) out.push({ field: "recaptured", message: "Units in both samples cannot be more than the first sample.", severity: "error" });
  if (!out.length && i.recaptured < 7) out.push({ field: "recaptured", message: "Fewer than 7 units were in both samples, so the estimate is unstable and its interval wide.", severity: "warning" });
  return out;
}

export const ABUNDANCE: ModelSpec<AbundanceIn, AbundanceOut> = {
  id: "abundance-capture-recapture",
  name: "Abundance from two samples",
  question: "How large is a population that two independent samples each caught only part of?",
  summary: "Estimates the size of a closed population from two samples and their overlap, using Chapman's estimator with a log-transformed interval bounded below by the units already seen.",
  kind: "statistical",
  family: "estimation",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Two-source case ascertainment", "Registers and audits", "Wildlife and marked populations"],
  method: { name: "Chapman's two-sample estimator with Chao's log-transformed interval", reference: "Chapman 1951, Univ. Calif. Publ. Stat. 1:131-160; Chao 1987, Biometrics 43:783-791" },
  inputs: [
    { key: "marked", label: "First sample", type: "count", help: "Units identified in the first sample or list." },
    { key: "caught", label: "Second sample", type: "count", help: "Units identified in the second sample or list." },
    { key: "recaptured", label: "In both", type: "count", help: "Units that appear in both." },
    { key: "level", label: "Confidence level", type: "proportion", optional: true, min: 0.8, max: 0.99 },
  ],
  outputs: [
    { key: "estimate", label: "Estimated population", type: "count" },
    { key: "lower", label: "Lower bound", type: "count" },
    { key: "upper", label: "Upper bound", type: "count" },
    { key: "se", label: "Standard error", type: "number" },
    { key: "known", label: "Units known to exist", type: "count" },
    { key: "lincolnPetersen", label: "Lincoln-Petersen estimate", type: "count" },
  ],
  assumptions: [
    "The population is closed between the two samples: no units enter or leave.",
    "The two samples are independent: being in the first does not change the chance of being in the second.",
    "Every unit has the same chance of being caught within a sample.",
    "Units are matched across samples without error.",
  ],
  limits: [
    "Positive dependence between the samples (the same units are easy to find twice) biases the estimate downwards.",
    "Unequal catchability biases it downwards as well; a model with more than two samples is needed to measure that.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release. The population estimate model now calls it." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "estimate_abundance" },
  example: { marked: 412, caught: 380, recaptured: 96 },
  validate: validateAbundance,
  run: abundance,
};

/* ── a mean, with a t interval and a bootstrap interval ──────────────── */

export type MeanIn = { values: number[]; level?: number; resamples?: number; seed?: number };
export type MeanOut = {
  n: number; mean: number; median: number; sd: number; se: number;
  /** Student's t interval. */
  t: { lower: number; upper: number };
  /** Percentile bootstrap interval. */
  bootstrap: { lower: number; upper: number };
  resamples: number; level: number;
};

export function meanInterval({ values, level = 0.95, resamples = 2000, seed = 1 }: MeanIn): MeanOut {
  const n = values.length;
  const mean = values.reduce((s, v) => s + v, 0) / n;
  const sd = Math.sqrt(values.reduce((s, v) => s + (v - mean) ** 2, 0) / (n - 1));
  const se = sd / Math.sqrt(n);
  const sorted = [...values].sort((a, b) => a - b);
  const median = n % 2 ? sorted[(n - 1) / 2] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const half = tFor(level, n - 1) * se;
  const r = rng(seed);
  const means = new Float64Array(resamples);
  for (let b = 0; b < resamples; b++) {
    let s = 0;
    for (let i = 0; i < n; i++) s += values[Math.floor(r() * n)];
    means[b] = s / n;
  }
  means.sort();
  const q = (p: number) => {
    const at = p * (resamples - 1), lo = Math.floor(at), hi = Math.min(resamples - 1, lo + 1);
    return means[lo] + (means[hi] - means[lo]) * (at - lo);
  };
  const dp = 4;
  return {
    n, mean: round(mean, dp), median: round(median, dp), sd: round(sd, dp), se: round(se, dp),
    t: { lower: round(mean - half, dp), upper: round(mean + half, dp) },
    bootstrap: { lower: round(q((1 - level) / 2), dp), upper: round(q(1 - (1 - level) / 2), dp) },
    resamples, level,
  };
}

function validateMean(i: MeanIn): Issue[] {
  if (!Array.isArray(i.values) || i.values.length < 2) return [{ field: "values", message: "Enter at least two values.", severity: "error" }];
  const out: Issue[] = [];
  if (i.values.some((v) => typeof v !== "number" || !Number.isFinite(v))) out.push({ field: "values", message: "Every value must be a number.", severity: "error" });
  if (i.values.length > 20000) out.push({ field: "values", message: "This page takes up to 20,000 values.", severity: "error" });
  if (i.level !== undefined && !(i.level >= 0.5 && i.level < 1)) out.push({ field: "level", message: "The confidence level is between 0.5 and 1, such as 0.95.", severity: "error" });
  if (i.resamples !== undefined && !(isCount(i.resamples) && i.resamples >= 200 && i.resamples <= 20000)) out.push({ field: "resamples", message: "Resamples is a whole number from 200 to 20,000.", severity: "error" });
  if (i.seed !== undefined && !isCount(i.seed)) out.push({ field: "seed", message: "The seed is a whole number, zero or more.", severity: "error" });
  if (!out.length && new Set(i.values).size === 1) out.push({ field: "values", message: "Every value is the same, so both intervals have zero width.", severity: "warning" });
  else if (!out.length && i.values.length < 15) out.push({ field: "values", message: "With fewer than 15 values the bootstrap interval tends to be too narrow; read the t interval.", severity: "warning" });
  return out;
}

export const MEAN: ModelSpec<MeanIn, MeanOut> = {
  id: "mean-interval",
  name: "Mean with an interval",
  question: "What is the average of this measurement, and how precisely does the sample fix it?",
  summary: "Computes the sample mean with a Student's t interval and a percentile bootstrap interval, so the two can be compared when the data are skewed.",
  kind: "statistical",
  family: "estimation",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Any measured quantity: durations, doses, costs, concentrations"],
  method: { name: "Student's t interval; percentile bootstrap with a seeded generator", reference: "Student 1908, Biometrika 6:1-25; Efron 1979, Annals of Statistics 7:1-26" },
  inputs: [
    { key: "values", label: "Values", type: "series", help: "Numbers separated by commas, spaces or new lines." },
    { key: "level", label: "Confidence level", type: "proportion", optional: true, min: 0.8, max: 0.99 },
    { key: "resamples", label: "Bootstrap resamples", type: "count", optional: true, help: "2,000 unless set." },
    { key: "seed", label: "Seed", type: "count", optional: true, help: "The same seed gives the same bootstrap interval." },
  ],
  outputs: [
    { key: "mean", label: "Mean", type: "number" },
    { key: "median", label: "Median", type: "number" },
    { key: "sd", label: "Standard deviation", type: "number" },
    { key: "se", label: "Standard error", type: "number" },
    { key: "t", label: "t interval", type: "text" },
    { key: "bootstrap", label: "Bootstrap interval", type: "text" },
  ],
  assumptions: [
    "The values are independent draws from one population.",
    "The t interval assumes the sample mean is close to normally distributed, which holds for moderate samples unless the data are heavily skewed.",
    "The bootstrap assumes the sample resembles the population it came from.",
  ],
  limits: [
    "Both intervals describe the mean, which a few extreme values can move a long way; the median is reported beside it.",
    "Values measured repeatedly on the same unit are correlated, and both intervals are then too narrow.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-11", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "estimate_mean" },
  example: { values: [18.2, 22.5, 19.1, 31.4, 24.8, 20.3, 17.6, 26.9, 45.2, 21.7, 19.8, 23.4, 28.1, 20.9, 18.7, 36.5, 22.2, 25.6, 19.4, 21.1, 27.3, 23.9, 20.6, 52.8] },
  validate: validateMean,
  run: meanInterval,
};
