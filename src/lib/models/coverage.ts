import type { Issue, ModelSpec } from "./types";
import { betaCdf, isCount, round, wilson } from "./stats";

/* Vaccination coverage from a post-vaccination sighting survey.

   Vaccinated dogs are marked when vaccinated. A survey counts the dogs it
   sees in each area and how many carry the mark. Coverage is the marked
   share, with a Wilson interval, and the chance it has reached the target
   is read from a Beta posterior with a flat prior. 70% is the coverage
   WHO recommends for dog vaccination campaigns against rabies. */

export type CoverageArea = { area: string; seen: number; marked: number; population?: number };
export type CoverageIn = { areas: CoverageArea[]; target?: number; level?: number };
export type CoverageVerdict = "reached" | "not-reached" | "uncertain";
export type CoverageRow = {
  area: string; coverage: number; lower: number; upper: number;
  /** Probability that true coverage is at or above the target. */
  chance: number; verdict: CoverageVerdict;
  /** Dogs still to vaccinate to reach the target, when the area's population is known. */
  toTarget: number | null;
};
export type CoverageOut = { rows: CoverageRow[]; pooled: { coverage: number; lower: number; upper: number }; target: number; reached: number; level: number };

export const VERDICT_WORD: Record<CoverageVerdict, string> = { reached: "Reached", "not-reached": "Not reached", uncertain: "Too close to call" };

export function coverage({ areas, target = 0.7, level = 0.95 }: CoverageIn): CoverageOut {
  let S = 0, K = 0;
  const rows = areas.map((a): CoverageRow => {
    S += a.seen; K += a.marked;
    const w = wilson(a.marked, a.seen, level);
    const chance = 1 - betaCdf(target, a.marked + 1, a.seen - a.marked + 1);
    const verdict: CoverageVerdict = w.lower >= target ? "reached" : w.upper < target ? "not-reached" : "uncertain";
    const toTarget = a.population && a.population > 0 ? Math.max(0, Math.ceil(target * a.population - w.p * a.population)) : null;
    return { area: a.area, coverage: round(w.p, 3), lower: round(w.lower, 3), upper: round(w.upper, 3), chance: round(chance, 3), verdict, toTarget };
  });
  const pw = wilson(K, S, level);
  return { rows, pooled: { coverage: round(pw.p, 3), lower: round(pw.lower, 3), upper: round(pw.upper, 3) }, target, reached: rows.filter((r) => r.verdict === "reached").length, level };
}

function validate(i: CoverageIn): Issue[] {
  const out: Issue[] = [];
  if (!Array.isArray(i.areas) || !i.areas.length) return [{ field: "areas", message: "Add at least one area.", severity: "error" }];
  if (i.target !== undefined && !(i.target > 0 && i.target < 1)) out.push({ field: "target", message: "The target is a share between 0 and 1, such as 0.7.", severity: "error" });
  i.areas.forEach((a, n) => {
    const name = a.area || `Row ${n + 1}`;
    if (!isCount(a.seen) || a.seen < 1) out.push({ field: `areas.${n}.seen`, message: `${name}: dogs seen must be a whole number above zero.`, severity: "error" });
    else if (!isCount(a.marked) || a.marked > a.seen) out.push({ field: `areas.${n}.marked`, message: `${name}: marked dogs must be a whole number no larger than dogs seen.`, severity: "error" });
    else if (a.seen < 30) out.push({ field: `areas.${n}.seen`, message: `${name}: fewer than 30 dogs seen, so the interval is wide.`, severity: "warning" });
  });
  return out;
}

export const COVERAGE: ModelSpec<CoverageIn, CoverageOut> = {
  id: "vaccination-coverage",
  name: "Vaccination coverage",
  question: "Has each area reached the coverage that stops rabies spreading?",
  summary: "Turns a post-vaccination sighting survey into coverage per area, with an interval, the chance the target was reached and the dogs still to vaccinate.",
  kind: "statistical",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Animal health", "Public health", "Any campaign with a marked share"],
  method: { name: "Wilson score interval; Beta posterior with a flat prior", reference: "Wilson 1927; WHO Expert Consultation on Rabies, TRS 1012 (2018)" },
  inputs: [
    { key: "areas", label: "Areas", type: "table", columns: [
      { key: "area", label: "Area", type: "text" },
      { key: "seen", label: "Dogs seen", type: "count", unit: "dogs" },
      { key: "marked", label: "Marked as vaccinated", type: "count", unit: "dogs" },
      { key: "population", label: "Estimated dogs", type: "count", unit: "dogs", optional: true, help: "From the population estimate, when there is one." },
    ] },
    { key: "target", label: "Target coverage", type: "proportion", optional: true, min: 0.05, max: 0.99, help: "70% unless the programme set another." },
    { key: "level", label: "Confidence level", type: "proportion", optional: true, min: 0.8, max: 0.99 },
  ],
  outputs: [
    { key: "coverage", label: "Coverage", type: "proportion" },
    { key: "lower", label: "Lower bound", type: "proportion" },
    { key: "upper", label: "Upper bound", type: "proportion" },
    { key: "chance", label: "Chance the target was reached", type: "proportion" },
    { key: "verdict", label: "Verdict", type: "choice", choices: ["Reached", "Not reached", "Too close to call"] },
    { key: "toTarget", label: "Dogs still to vaccinate", type: "count", unit: "dogs" },
  ],
  assumptions: [
    "Every vaccinated dog was marked, and the mark lasts until the survey.",
    "The survey sees vaccinated and unvaccinated dogs equally often.",
    "Dogs counted in one area were not counted again in another.",
  ],
  limits: [
    "Owned dogs kept indoors are not seen, so coverage describes free-roaming dogs only.",
    "A verdict of too close to call means more dogs need to be seen, not that the target was missed.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-10", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "estimate_vaccination_coverage", chakra: "Plan a catch-up vaccination round" },
  example: { areas: [
    { area: "Ward 12", seen: 186, marked: 150, population: 640 },
    { area: "Ward 14", seen: 154, marked: 98, population: 520 },
    { area: "Ward 15", seen: 97, marked: 70, population: 410 },
    { area: "Ward 18", seen: 131, marked: 64, population: 590 },
  ] },
  validate,
  run: coverage,
};
