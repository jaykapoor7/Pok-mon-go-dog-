import type { Issue, ModelSpec } from "./types";
import { isCount } from "./stats";
import { allocate } from "./optimisation";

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

/** The general budgeted allocation (optimisation.ts): the budget is teams times days, an item is a dog vaccinated. */
export function plan({ areas, teams, days, perTeamDay, target = 0.7 }: PlanIn): PlanOut {
  const o = allocate({ units: areas.map((a) => ({ unit: a.area, size: a.population, current: a.coverage })), budget: teams * days, perEffort: perTeamDay, target });
  const rows = o.rows.map((r): PlanRow => ({ area: r.unit, teamDays: r.effort, dogs: r.items, before: r.before, after: r.after, reaches: r.reaches, needed: r.needed }));
  const tasks = rows.filter((r) => r.teamDays > 0).sort((a, b) => b.teamDays - a.teamDays)
    .map((r) => ({ area: r.area, teamDays: r.teamDays, title: `Vaccinate ${r.dogs} dogs in ${r.area}` }));
  return { rows, budget: o.budget, used: o.used, dogs: o.items, reaching: o.reaching, baseline: { reaching: o.baseline.reaching, dogs: o.baseline.items }, tasks, target };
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
  family: "optimisation",
  basedOn: "budget-allocation",
  appliedIn: "Animal health",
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
  versions: [{ version: "1.0.0", date: "2026-12-10", note: "First release." }, { version: "1.0.1", date: "2026-12-11", note: "Calls the general budgeted allocation model. Results are unchanged." }],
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
