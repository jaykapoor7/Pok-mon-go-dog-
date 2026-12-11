import type { Issue, ModelSpec } from "./types";
import { isCount, round } from "./stats";

/* Intervention planning: where to send vaccination teams.

   Each area has an estimated dog population and a current coverage. The
   team-days available are given out in two passes. First, areas are
   brought up to the target in order of how few team-days that takes,
   which reaches the target in as many areas as the days allow. Then any
   days left go to the areas still furthest below it. The result is a
   draft: Chakra turns it into tasks only when a person approves it. */

export type PlanArea = { area: string; population: number; coverage: number };
export type PlanIn = { areas: PlanArea[]; teams: number; days: number; perTeamDay: number; target?: number };
export type PlanRow = {
  area: string; teamDays: number; dogs: number; before: number; after: number; reaches: boolean;
  /** Team-days it would take to reach the target. */
  needed: number;
};
export type PlanOut = {
  rows: PlanRow[]; budget: number; used: number; dogs: number; reaching: number;
  /** The same days split by population share, for comparison. */
  baseline: { reaching: number; dogs: number };
  tasks: { title: string; area: string; teamDays: number }[];
  target: number;
};

function needDogs(a: PlanArea, target: number) { return Math.max(0, Math.ceil(target * a.population - a.coverage * a.population)); }

export function plan({ areas, teams, days, perTeamDay, target = 0.7 }: PlanIn): PlanOut {
  const budget = teams * days;
  const need = areas.map((a) => needDogs(a, target));
  const cost = need.map((d) => Math.ceil(d / perTeamDay));
  const give = areas.map(() => 0);
  let left = budget;

  // Pass 1: fund whole areas, cheapest first (ties: lower coverage first).
  const order = areas.map((_, i) => i).filter((i) => cost[i] > 0)
    .sort((a, b) => cost[a] - cost[b] || areas[a].coverage - areas[b].coverage);
  for (const i of order) if (cost[i] <= left) { give[i] = cost[i]; left -= cost[i]; }

  // Pass 2: whatever is left goes, a team-day at a time, to the area furthest below target.
  const cov = (i: number, td: number) => Math.min(1, areas[i].coverage + (td * perTeamDay) / Math.max(1, areas[i].population));
  while (left > 0) {
    let best = -1, gap = 0;
    areas.forEach((a, i) => {
      if (give[i] >= cost[i]) return;
      const g = target - cov(i, give[i]);
      if (g > gap) { gap = g; best = i; }
    });
    if (best < 0) break;
    give[best] += 1; left -= 1;
  }

  const rows = areas.map((a, i): PlanRow => {
    const dogs = Math.min(give[i] * perTeamDay, Math.max(0, a.population - Math.round(a.coverage * a.population)));
    const after = Math.min(1, a.coverage + dogs / Math.max(1, a.population));
    return { area: a.area, teamDays: give[i], dogs, before: round(a.coverage, 3), after: round(after, 3), reaches: after + 1e-9 >= target, needed: cost[i] };
  });

  // Baseline: team-days in proportion to population, rounded down.
  const P = areas.reduce((s, a) => s + a.population, 0) || 1;
  let bReach = 0, bDogs = 0;
  areas.forEach((a) => {
    const td = Math.floor((budget * a.population) / P);
    const dogs = Math.min(td * perTeamDay, Math.max(0, a.population - Math.round(a.coverage * a.population)));
    bDogs += dogs;
    if (a.coverage + dogs / Math.max(1, a.population) + 1e-9 >= target) bReach++;
  });

  const tasks = rows.filter((r) => r.teamDays > 0).sort((a, b) => b.teamDays - a.teamDays)
    .map((r) => ({ area: r.area, teamDays: r.teamDays, title: `Vaccinate ${r.dogs} dogs in ${r.area}` }));

  return {
    rows, budget, used: budget - left, dogs: rows.reduce((s, r) => s + r.dogs, 0), reaching: rows.filter((r) => r.reaches).length,
    baseline: { reaching: bReach, dogs: bDogs }, tasks, target,
  };
}

function validate(i: PlanIn): Issue[] {
  const out: Issue[] = [];
  if (!Array.isArray(i.areas) || !i.areas.length) return [{ field: "areas", message: "Add at least one area.", severity: "error" }];
  if (!isCount(i.teams) || i.teams < 1) out.push({ field: "teams", message: "Teams must be a whole number above zero.", severity: "error" });
  if (!isCount(i.days) || i.days < 1) out.push({ field: "days", message: "Days must be a whole number above zero.", severity: "error" });
  if (!(i.perTeamDay > 0)) out.push({ field: "perTeamDay", message: "Enter how many dogs one team vaccinates in a day.", severity: "error" });
  i.areas.forEach((a, n) => {
    const name = a.area || `Row ${n + 1}`;
    if (!isCount(a.population) || a.population < 1) out.push({ field: `areas.${n}.population`, message: `${name}: estimated dogs must be a whole number above zero.`, severity: "error" });
    if (!(a.coverage >= 0 && a.coverage <= 1)) out.push({ field: `areas.${n}.coverage`, message: `${name}: coverage is a share between 0 and 1.`, severity: "error" });
  });
  return out;
}

export const PLANNING: ModelSpec<PlanIn, PlanOut> = {
  id: "intervention-planning",
  name: "Intervention plan",
  question: "Where should vaccination teams go next, with the days we have?",
  summary: "Gives out a fixed number of team-days across areas so as many areas as possible reach the coverage target, then puts the rest where coverage is lowest.",
  kind: "optimisation",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Animal health", "Public health", "Any field campaign with a coverage target"],
  method: { name: "Two-pass allocation: cheapest-to-complete first, then largest remaining gap", reference: "Selecting the smallest costs first maximises the number of areas completed within a fixed budget." },
  inputs: [
    { key: "areas", label: "Areas", type: "table", columns: [
      { key: "area", label: "Area", type: "text" },
      { key: "population", label: "Estimated dogs", type: "count", unit: "dogs" },
      { key: "coverage", label: "Current coverage", type: "proportion" },
    ] },
    { key: "teams", label: "Teams", type: "count" },
    { key: "days", label: "Days", type: "count" },
    { key: "perTeamDay", label: "Dogs a team vaccinates in a day", type: "number", unit: "dogs" },
    { key: "target", label: "Target coverage", type: "proportion", optional: true, min: 0.05, max: 0.99 },
  ],
  outputs: [
    { key: "teamDays", label: "Team-days", type: "count" },
    { key: "dogs", label: "Dogs to vaccinate", type: "count", unit: "dogs" },
    { key: "after", label: "Coverage afterwards", type: "proportion" },
    { key: "reaching", label: "Areas reaching the target", type: "count" },
    { key: "tasks", label: "Draft tasks for Chakra", type: "list" },
  ],
  assumptions: [
    "Each team vaccinates the same number of dogs a day in every area.",
    "Population and coverage figures are current, for example from the two models above.",
    "Every area is worth the same; weighting by bite reports or human density is a planned option.",
  ],
  limits: [
    "Travel time between areas is not modelled.",
    "The plan is a draft. Teams, dates and areas are confirmed by the programme before any task is sent.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-10", note: "First release." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "plan_vaccination_round", chakra: "Draft field tasks for approval" },
  example: { teams: 3, days: 4, perTeamDay: 45, areas: [
    { area: "Ward 12", population: 511, coverage: 0.76 },
    { area: "Ward 14", population: 520, coverage: 0.64 },
    { area: "Ward 15", population: 410, coverage: 0.72 },
    { area: "Ward 18", population: 590, coverage: 0.49 },
    { area: "Ward 21", population: 700, coverage: 0.38 },
    { area: "Ward 22", population: 360, coverage: 0.58 },
  ] },
  validate,
  run: plan,
};
