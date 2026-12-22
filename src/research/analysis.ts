import { getModel, runModel } from "@/lib/models/registry";
import type { PopulationOut } from "@/lib/models/population";
import type { CoverageOut, CoverageVerdict } from "@/lib/models/coverage";
import type { PlanOut } from "@/lib/models/planning";
import type { HotspotOut } from "@/lib/models/spatial";
import type { DbscanOut } from "@/lib/models/clustering";
import type { ForecastOut } from "@/lib/models/forecasting";
import type { ReidOut, Traits } from "@/lib/models/reid";
import { round, wilson } from "@/lib/models/stats";
import type { Animal, FieldData } from "./types";

/* Every figure in the research workspace. The screens, Kaju, the export API and the tests all call these functions, so
   one question has one answer. Models come from the model library and run unchanged; what is added here is only counting
   and the rules for when a figure may be given at all:

   - no sighting survey, no population estimate and no coverage. The cell stays empty, it is never filled with a guess;
   - a monthly return that did not arrive is unknown, not zero;
   - only a positive laboratory result is a confirmed case. */

export type Filter = { areas: string[] | null; from: string; to: string };
export const everything = (d: FieldData): Filter => ({ areas: null, from: d.from, to: d.asOf });
const within = (f: Filter) => (r: { area: string; date: string }) => (!f.areas || f.areas.includes(r.area)) && r.date >= f.from && r.date <= f.to;
export const applied = (d: FieldData, f: Filter) => { const ok = within(f); return { animals: d.animals.filter((a) => (!f.areas || f.areas.includes(a.area)) && a.first <= f.to && a.last >= f.from), vaccinations: d.vaccinations.filter(ok), sterilisations: d.sterilisations.filter(ok), bites: d.bites.filter(ok), cases: d.cases.filter(ok), surveys: d.surveys.filter(ok), returns: d.returns.filter((r) => (!f.areas || f.areas.includes(r.area)) && r.month >= f.from.slice(0, 7) && r.month <= f.to.slice(0, 7)) }; };

export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);

/* ── one row per area ──────────────────────────────────────────────── */
export type AreaRow = {
  code: string; name: string; km2: number;
  registered: number; vaccinations: number; vaccinatedLastYear: number; sterilised: number; bites: number;
  suspected: number; confirmed: number; negative: number;
  returnsDue: number; returnsIn: number;
  /** Null without a survey after the latest round. */
  survey: { date: string; seen: number; marked: number; km: number; hours: number; unstable: boolean } | null;
  /** Dogs marked in the latest round. */
  roundMarked: number;
  population: { estimate: number; lower: number; upper: number; known: number } | null;
  coverage: { share: number; lower: number; upper: number; chance: number; verdict: CoverageVerdict; toTarget: number | null } | null;
  /** Estimated dogs per km², from the population estimate. */
  density: { estimate: number; lower: number; upper: number } | null;
  /** Registered animals as a share of the estimate. */
  registerShare: number | null;
  /** Bites a year per 1,000 estimated dogs, over months whose return arrived. */
  biteRate: number | null;
};

export function areaRows(d: FieldData, f: Filter = everything(d), level = 0.95): AreaRow[] {
  const x = applied(d, f), latest = d.rounds[d.rounds.length - 1];
  const count = <T extends { area: string }>(rows: T[]) => { const m = new Map<string, number>(); for (const r of rows) m.set(r.area, (m.get(r.area) ?? 0) + 1); return m; };
  const reg = count(x.animals), vac = count(x.vaccinations), ster = count(x.sterilisations), bit = count(x.bites);
  const recent = count(d.vaccinations.filter((v) => daysBetween(v.date, d.asOf) <= 365));
  /* The estimate uses the round and its survey whatever dates are being looked at: they belong together. */
  const marks = count(d.vaccinations.filter((v) => v.round === latest.id));
  const popModel = getModel("population-mark-resight")!, covModel = getModel("vaccination-coverage")!;
  const areas = d.areas.filter((a) => !f.areas || f.areas.includes(a.code));
  return areas.map((a) => {
    const s = d.surveys.find((q) => q.area === a.code && q.round === latest.id) ?? null, M = marks.get(a.code) ?? 0;
    const pop = s && M ? runModel(popModel, { marked: M, seen: s.seen, markedSeen: s.marked, level }) : null;
    const p = pop?.ok ? (pop.output as PopulationOut) : null;
    const cov = s ? runModel(covModel, { areas: [{ area: a.code, seen: s.seen, marked: s.marked, population: p?.estimate }], target: d.target, level }) : null;
    const c = cov?.ok ? (cov.output as CoverageOut).rows[0] : null;
    const cases = x.cases.filter((q) => q.area === a.code), ret = x.returns.filter((q) => q.area === a.code), inn = ret.filter((q) => q.received).length;
    const n = (m: Map<string, number>) => m.get(a.code) ?? 0;
    return {
      code: a.code, name: a.name, km2: a.km2, registered: n(reg), vaccinations: n(vac), vaccinatedLastYear: n(recent), sterilised: n(ster), bites: n(bit),
      suspected: cases.filter((q) => q.status === "suspected").length, confirmed: cases.filter((q) => q.status === "confirmed").length, negative: cases.filter((q) => q.status === "negative").length,
      returnsDue: ret.length, returnsIn: inn,
      survey: s ? { date: s.date, seen: s.seen, marked: s.marked, km: s.km, hours: s.hours, unstable: s.marked < 7 || s.seen < 30 } : null,
      roundMarked: M,
      population: p ? { estimate: p.estimate, lower: p.lower, upper: p.upper, known: p.known } : null,
      coverage: c ? { share: c.coverage, lower: c.lower, upper: c.upper, chance: c.chance, verdict: c.verdict, toTarget: c.toTarget } : null,
      density: p ? { estimate: round(p.estimate / a.km2), lower: round(p.lower / a.km2), upper: round(p.upper / a.km2) } : null,
      registerShare: p ? round(n(reg) / p.estimate, 3) : null,
      biteRate: p && inn ? round(((n(bit) / inn) * 12 * 1000) / p.estimate, 1) : null,
    };
  });
}

/* ── the whole programme ───────────────────────────────────────────── */
export type Totals = { areas: number; /** Areas with a survey large enough to use. The estimates below cover these and no others. */ usable: number; surveyed: number; registered: number; vaccinations: number; sterilised: number; bites: number; suspected: number; confirmed: number; negative: number; returnsDue: number; returnsIn: number; estimate: number; estLower: number; estUpper: number; registeredInUsable: number;
  /** Area coverages averaged by the dogs estimated in each. Pooling every sighting instead would weigh an area by how hard it was
      surveyed, which says nothing about how many dogs live there. */
  coverage: { share: number; lower: number; upper: number; seen: number; marked: number } | null;
  /** Dogs still to vaccinate for each usable area to reach the target. */
  toTarget: number;
  /* A survey too small to use counts in none of these three. */
  reached: number; notReached: number; uncertain: number };
export function totals(rows: AreaRow[]): Totals {
  const sum = (g: (r: AreaRow) => number) => rows.reduce((s, r) => s + g(r), 0);
  const est = rows.filter((r) => r.population && !r.survey!.unstable);
  /* Areas were surveyed independently, so the variance of the total is the sum of the area variances. Each area's
     variance is read back from its interval half-widths, kept separate above and below because the intervals are skewed. */
  const E = est.reduce((s, r) => s + r.population!.estimate, 0), half = (g: (r: AreaRow) => number) => Math.sqrt(est.reduce((s, r) => s + g(r) ** 2, 0));
  const cov = (g: (c: NonNullable<AreaRow["coverage"]>) => number) => est.reduce((s, r) => s + r.population!.estimate * g(r.coverage!), 0) / E, share = cov((c) => c.share);
  const spread = (g: (c: NonNullable<AreaRow["coverage"]>) => number) => half((r) => (r.population!.estimate / E) * g(r.coverage!));
  const v = (k: CoverageVerdict) => rows.filter((r) => r.coverage?.verdict === k && !r.survey!.unstable).length;
  return { areas: rows.length, usable: est.length, surveyed: rows.filter((r) => r.survey).length, registered: sum((r) => r.registered), vaccinations: sum((r) => r.vaccinations), sterilised: sum((r) => r.sterilised), bites: sum((r) => r.bites), suspected: sum((r) => r.suspected), confirmed: sum((r) => r.confirmed), negative: sum((r) => r.negative), returnsDue: sum((r) => r.returnsDue), returnsIn: sum((r) => r.returnsIn),
    estimate: E, estLower: round(E - half((r) => r.population!.estimate - r.population!.lower)), estUpper: round(E + half((r) => r.population!.upper - r.population!.estimate)), registeredInUsable: est.reduce((s, r) => s + r.registered, 0),
    coverage: E ? { share: round(share, 3), lower: round(share - spread((c) => c.share - c.lower), 3), upper: round(share + spread((c) => c.upper - c.share), 3), seen: est.reduce((s, r) => s + r.survey!.seen, 0), marked: est.reduce((s, r) => s + r.survey!.marked, 0) } : null,
    toTarget: est.reduce((s, r) => s + (r.coverage!.toTarget ?? 0), 0), reached: v("reached"), notReached: v("not-reached"), uncertain: v("uncertain") };
}

/* ── what needs attention: written rules, each with its reason ─────── */
export type Attention = { area: string; name: string; rule: string; reason: string; tone: "bad" | "warn" | "plain" };
export function attention(rows: AreaRow[], d: Pick<FieldData, "rounds" | "target">): Attention[] {
  const out: Attention[] = [], round = d.rounds[d.rounds.length - 1].label;
  for (const r of rows) {
    const add = (tone: Attention["tone"], rule: string, reason: string) => out.push({ area: r.code, name: r.name, tone, rule, reason });
    if (!r.survey && !r.roundMarked) add("bad", "Not reached in the latest round", `No vaccinations recorded in ${round} and no sighting survey, so neither coverage nor population is known.`);
    else if (!r.survey) add("warn", "Vaccinated but not surveyed", `${r.roundMarked} dogs vaccinated in ${round}, with no sighting survey to say what share that is.`);
    else if (r.survey.unstable) add("warn", "Survey too small to use", `${r.survey.seen} dogs seen, ${r.survey.marked} of them marked. The interval is too wide to act on.`);
    else if (r.coverage!.verdict === "not-reached") add("bad", "Below the coverage target", `Coverage ${pct(r.coverage!.share)} (${pct(r.coverage!.lower)} to ${pct(r.coverage!.upper)}), below ${pct(d.target)} across the whole interval.`);
    if (r.returnsDue && r.returnsIn / r.returnsDue < 0.75) add("warn", "Bite returns missing", `${r.returnsDue - r.returnsIn} of ${r.returnsDue} monthly returns did not arrive. Recorded bites understate the area.`);
    if (r.suspected >= 3 && r.suspected > r.confirmed + r.negative) add("warn", "Suspected cases not tested", `${r.suspected} suspected with no laboratory result, against ${r.confirmed + r.negative} tested.`);
  }
  const w = { bad: 0, warn: 1, plain: 2 };
  return out.sort((a, b) => w[a.tone] - w[b.tone] || a.area.localeCompare(b.area));
}
export const pct = (v: number, dp = 0) => `${(v * 100).toFixed(dp)}%`;

/* ── how complete the records are ──────────────────────────────────── */
export type Complete = { label: string; have: number; of: number; why: string };
export function completeness(d: FieldData, f: Filter = everything(d)): Complete[] {
  const x = applied(d, f), a = x.animals, tested = x.cases.filter((c) => c.sampled).length;
  return [
    { label: "Areas with a usable sighting survey", have: areaRows(d, f).filter((r) => r.survey && !r.survey.unstable).length, of: f.areas?.length ?? d.areas.length, why: "Without one there is no denominator for coverage." },
    { label: "Vaccinations linked to a known animal", have: x.vaccinations.filter((v) => v.animal).length, of: x.vaccinations.length, why: "Unlinked records count doses, not animals, and hide repeat vaccination." },
    { label: "Animals with sex recorded", have: a.filter((q) => q.sex !== "unknown").length, of: a.length, why: "Needed for sterilisation coverage by sex." },
    { label: "Animals with ear notch recorded", have: a.filter((q) => q.notch !== null).length, of: a.length, why: "The strongest recorded trait for telling animals apart." },
    { label: "Monthly bite returns received", have: x.returns.filter((q) => q.received).length, of: x.returns.length, why: "A missing return is unknown, not zero." },
    { label: "Suspect animals tested", have: tested, of: x.cases.length, why: "An untested suspect can never be confirmed or ruled out." },
  ];
}

/* ── time ──────────────────────────────────────────────────────────── */
export type Month = { month: string; vaccinations: number; sterilised: number; bites: number; suspected: number; confirmed: number; negative: number; due: number; received: number };
export function monthly(d: FieldData, f: Filter = everything(d)): Month[] {
  const x = applied(d, f), out = new Map<string, Month>();
  for (let t = new Date(`${f.from.slice(0, 7)}-01T00:00:00Z`); t.toISOString().slice(0, 7) <= f.to.slice(0, 7); t.setUTCMonth(t.getUTCMonth() + 1)) { const month = t.toISOString().slice(0, 7); out.set(month, { month, vaccinations: 0, sterilised: 0, bites: 0, suspected: 0, confirmed: 0, negative: 0, due: 0, received: 0 }); }
  const at = (date: string) => out.get(date.slice(0, 7))!;
  x.vaccinations.forEach((v) => at(v.date).vaccinations++); x.sterilisations.forEach((v) => at(v.date).sterilised++); x.bites.forEach((v) => at(v.date).bites++); x.cases.forEach((v) => at(v.date)[v.status]++);
  x.returns.forEach((v) => { const m = at(`${v.month}-01`); m.due++; if (v.received) m.received++; });
  return [...out.values()];
}

/** Dogs identified at each vaccination: how recent the last dose is, and how many had more than one. */
export function recency(d: FieldData, f: Filter = everything(d)) {
  const x = applied(d, f), by = new Map<string, string[]>();
  for (const v of x.vaccinations) if (v.animal) by.set(v.animal, [...(by.get(v.animal) ?? []), v.date]);
  const ages = [...by.values()].map((ds) => daysBetween(ds[ds.length - 1], d.asOf)), linked = x.vaccinations.filter((v) => v.animal).length;
  return { identified: by.size, linked, unlinked: x.vaccinations.length - linked, repeat: [...by.values()].filter((v) => v.length > 1).length, registered: x.animals.length,
    bands: [{ label: "Under 6 months", n: ages.filter((v) => v <= 183).length }, { label: "6 to 12 months", n: ages.filter((v) => v > 183 && v <= 365).length }, { label: "Over 12 months", n: ages.filter((v) => v > 365).length }, { label: "No linked dose", n: x.animals.filter((a) => !by.has(a.id)).length }] };
}

/* ── space ─────────────────────────────────────────────────────────── */
/** Recorded bites per 1 km cell with Getis-Ord Gi* (the library model). Counts, not rates, and not corrected for returns
    that never arrived: a cell in an area that reports poorly can look quieter than it is. */
export function biteHotspots(d: FieldData, f: Filter = everything(d), fdr = true): HotspotOut {
  const g = Array.from({ length: d.grid.rows }, () => Array(d.grid.cols).fill(0) as number[]);
  for (const b of applied(d, { ...f, areas: null }).bites) g[Math.min(d.grid.rows - 1, Math.floor(b.y / 1000))][Math.min(d.grid.cols - 1, Math.floor(b.x / 1000))]++;
  const r = runModel(getModel("hotspot-getis-ord")!, { grid: g, level: 0.95, fdr });
  if (!r.ok) throw new Error(r.reason);
  return r.output as HotspotOut;
}
/** Groups of registered animals recorded close together (DBSCAN). Clusters of records, which also follow where teams work. */
export function animalClusters(d: FieldData, f: Filter = everything(d), eps = 160, minPoints = 9): { out: DbscanOut; animals: Animal[] } {
  const animals = applied(d, f).animals;
  if (animals.length < 3) return { animals, out: { labels: animals.map(() => -1), core: animals.map(() => false), clusters: [], noise: animals.length, eps, minPoints } };
  const r = runModel(getModel("dbscan")!, { points: animals.map((a) => ({ x: a.x, y: a.y })), eps, minPoints });
  if (!r.ok) throw new Error(r.reason);
  return { out: r.output as DbscanOut, animals };
}

/* ── the same animal registered twice? ─────────────────────────────── */
export type Pair = { a: Animal; b: Animal; score: number; distance: number; agrees: string[]; differs: string[] };
const traits = (a: Animal): Traits => ({ sex: a.sex, size: a.size, colours: a.colours, earNotch: a.notch, collar: a.collar, x: a.x, y: a.y });
/** Pairs the trait model scores as likely the same animal, among records within `reach` metres. Nothing is merged. */
export function duplicatePairs(d: FieldData, f: Filter = everything(d), reach = 250): Pair[] {
  const animals = applied(d, f).animals, model = getModel("reidentification-traits")!, out: Pair[] = [];
  const bin = new Map<string, Animal[]>(), key = (x: number, y: number) => `${Math.floor(x / reach)},${Math.floor(y / reach)}`;
  for (const a of animals) bin.set(key(a.x, a.y), [...(bin.get(key(a.x, a.y)) ?? []), a]);
  for (const a of animals) {
    const near: Animal[] = [];
    for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const b of bin.get(key(a.x + i * reach, a.y + j * reach)) ?? []) if (b.id > a.id && Math.hypot(a.x - b.x, a.y - b.y) <= reach) near.push(b);
    if (!near.length) continue;
    const r = runModel(model, { sighting: traits(a), candidates: near.map((b) => ({ ...traits(b), id: b.id, name: b.id, daysSince: Math.abs(daysBetween(b.last, a.last)) })) });
    if (!r.ok) continue;
    for (const m of (r.output as ReidOut).rows) if (m.band === "likely") out.push({ a, b: near.find((b) => b.id === m.id)!, score: m.score, distance: m.distance, agrees: m.agrees, differs: m.differs });
  }
  return out.sort((p, q) => q.score - p.score || p.a.id.localeCompare(q.a.id));
}

/* ── planning ──────────────────────────────────────────────────────── */
export type PlanInput = { teams: number; days: number; perTeamDay: number; target: number; population: "lower" | "estimate" | "upper" };
export type Strategy = { id: "complete" | "share" | "incidents"; name: string; rule: string; reaching: number; dogs: number; left: number; rows: { area: string; teamDays: number; before: number; after: number; reaches: boolean }[] };
export type PlanResult = { usable: AreaRow[]; excluded: AreaRow[]; plan: PlanOut; strategies: Strategy[] };
/** Only areas with a usable survey enter: a plan on an unknown population would be a guess. */
export function planFor(rows: AreaRow[], p: PlanInput): PlanResult | { error: string } {
  const usable = rows.filter((r) => r.population && r.coverage && !r.survey!.unstable), excluded = rows.filter((r) => !usable.includes(r));
  if (!usable.length) return { error: "None of these areas has a survey large enough to plan on." };
  const size = (r: AreaRow) => Math.max(1, Math.round(r.population![p.population]));
  /* The dogs vaccinated are counted, not estimated. If there are more dogs than estimated, the same count is a smaller share of
     them, so coverage moves with the assumed number instead of staying where the survey put it. */
  const now = (r: AreaRow) => Math.min(1, (r.coverage!.share * r.population!.estimate) / size(r));
  const r = runModel(getModel("intervention-planning")!, { areas: usable.map((a) => ({ area: a.code, population: size(a), coverage: now(a) })), teams: p.teams, days: p.days, perTeamDay: p.perTeamDay, target: p.target });
  if (!r.ok) return { error: r.reason };
  const plan = r.output as PlanOut, budget = p.teams * p.days;
  const spend = (days: Map<string, number>) => usable.map((a) => { const n = size(a), before = now(a), t = days.get(a.code) ?? 0, dogs = Math.min(t * p.perTeamDay, Math.round((1 - before) * n)); const after = Math.min(1, before + dogs / n); return { area: a.code, teamDays: t, dogs, before, after: round(after, 3), reaches: after >= p.target - 1e-9 }; });
  const total = usable.reduce((s, a) => s + size(a), 0);
  /* Largest remainders, so the shares add up to the budget exactly. */
  const quota = usable.map((a) => ({ a, q: (budget * size(a)) / total })), share = new Map(quota.map(({ a, q }) => [a.code, Math.floor(q)]));
  let rest = budget - [...share.values()].reduce((s, v) => s + v, 0);
  for (const { a } of [...quota].sort((x, y) => (y.q % 1) - (x.q % 1))) if (rest-- > 0) share.set(a.code, share.get(a.code)! + 1);
  /* Where bites are most frequent first, each brought to the target before moving on. */
  const led = new Map<string, number>(); let left = budget;
  for (const a of [...usable].sort((x, y) => (y.biteRate ?? 0) - (x.biteRate ?? 0))) { const need = Math.max(0, Math.ceil(((p.target - now(a)) * size(a)) / p.perTeamDay - 1e-9)), t = Math.min(need, left); led.set(a.code, t); left -= t; }
  const pack = (id: Strategy["id"], name: string, rule: string, rs: ReturnType<typeof spend>): Strategy => ({ id, name, rule, rows: rs, reaching: rs.filter((q) => q.reaches).length, dogs: rs.reduce((s, q) => s + q.dogs, 0), left: rs.reduce((s, q) => s + Math.round((1 - q.after) * size(usable.find((u) => u.code === q.area)!)), 0) });
  return { usable, excluded, plan, strategies: [
    pack("complete", "Complete the most areas", "Library model: cheapest areas to finish first, then the largest gaps.", plan.rows.map((q) => ({ area: q.area, teamDays: q.teamDays, dogs: q.dogs, before: q.before, after: q.after, reaches: q.reaches }))),
    pack("share", "Split by dog population", "Rule: team-days in proportion to estimated dogs.", spend(share)),
    pack("incidents", "Highest bite rate first", "Rule: bring each area to the target in order of bites per 1,000 dogs.", spend(led)),
  ] };
}
/** Areas reaching the target as days and the assumed population change: does the plan survive the uncertainty? */
export function sensitivity(rows: AreaRow[], p: PlanInput, days: number[]) {
  return (["lower", "estimate", "upper"] as const).map((population) => ({ population, cells: days.map((n) => { const r = planFor(rows, { ...p, days: n, population }); return { days: n, reaching: "error" in r ? 0 : r.strategies[0].reaching, of: "error" in r ? 0 : r.usable.length }; }) }));
}

/** Monthly bites forward. Each month is scaled up to a full set of returns, which assumes missing areas resemble the rest. */
export function biteForecast(d: FieldData, f: Filter = everything(d), horizon = 6) {
  const ms = monthly(d, f).filter((m) => m.received > 0), series = ms.map((m) => round((m.bites * m.due) / m.received, 1));
  const r = runModel(getModel("holt-winters")!, { series, horizon });
  return { months: ms.map((m) => m.month), series, result: r.ok ? (r.output as ForecastOut) : null, reason: r.ok ? null : r.reason };
}

/* ── how good are the estimates? ───────────────────────────────────── */
export function againstTruth(d: FieldData, rows: AreaRow[] = areaRows(d)) {
  const est = rows.filter((r) => r.population && r.coverage).map((r) => { const dogs = d.truth.dogs[r.code], cov = d.truth.vaccinated[r.code] / dogs; return { code: r.code, dogs, cov, unstable: r.survey!.unstable, pop: r.population!, coverage: r.coverage!, popIn: dogs >= r.population!.lower && dogs <= r.population!.upper, covIn: cov >= r.coverage!.lower && cov <= r.coverage!.upper }; });
  const usable = est.filter((e) => !e.unstable), mean = (g: (e: (typeof est)[number]) => number) => usable.reduce((s, e) => s + g(e), 0) / (usable.length || 1);
  const pairs = duplicatePairs(d), real = new Set(d.truth.duplicates.map((p) => [...p].sort().join())), hit = pairs.filter((p) => real.has([p.a.id, p.b.id].sort().join())).length;
  return { rows: est, popIn: est.filter((e) => e.popIn).length, covIn: est.filter((e) => e.covIn).length, popBias: mean((e) => e.pop.estimate / e.dogs - 1), covBias: mean((e) => e.coverage.share - e.cov), usable: usable.length, pairs: pairs.length, pairsRight: hit, pairsReal: real.size };
}
/** How many dogs a survey would have to see, at the coverage it found, for the whole interval to fall on one side of the
    target. Null when that is more dogs than the area is estimated to hold: no survey there can settle it. */
export function sightingsToSettle(r: AreaRow, target: number): number | null {
  if (!r.coverage || !r.survey || !r.population) return null;
  const p = r.survey.marked / r.survey.seen;
  for (let n = r.survey.seen; n <= r.population.estimate; n++) { const w = wilson(p * n, n); if (w.lower >= target || w.upper < target) return n; }
  return null;
}
/** Spearman rank correlation. */
export function spearman(xs: number[], ys: number[]) {
  const rank = (v: number[]) => { const o = v.map((x, i) => [x, i]).sort((a, b) => a[0] - b[0]); const out = Array(v.length).fill(0); for (let i = 0; i < o.length;) { let j = i; while (j < o.length && o[j][0] === o[i][0]) j++; for (let k = i; k < j; k++) out[o[k][1]] = (i + j - 1) / 2; i = j; } return out as number[]; };
  const a = rank(xs), b = rank(ys), m = (xs.length - 1) / 2; let sab = 0, sa = 0, sb = 0;
  a.forEach((v, i) => { sab += (v - m) * (b[i] - m); sa += (v - m) ** 2; sb += (b[i] - m) ** 2; });
  return sa && sb ? sab / Math.sqrt(sa * sb) : 0;
}
