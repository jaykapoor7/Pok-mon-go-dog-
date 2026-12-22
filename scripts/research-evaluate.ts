/* Runs the whole research workspace on many simulated programmes and records how often each method is right, in
   src/research/evaluation.json. Seeded, so it reproduces exactly:
     node --import tsx scripts/research-evaluate.ts        (about a minute)
   One simulated programme can flatter or malign a method by luck; the demonstration dataset is one. The truth is known here
   because every programme is simulated. None of this is evidence about a real place. */
import { writeFileSync } from "node:fs";
import { againstTruth, areaRows, biteForecast, biteHotspots, planFor, totals } from "../src/research/analysis";
import { areaAt } from "../src/research/ingest";
import { DEFAULT_PLAN } from "../src/research/plan";
import { simulate } from "../src/research/simulate";

const RUNS = 300, SPREAD = [0, 0.35, 0.7];
const mean = (v: number[]) => v.reduce((a, b) => a + b, 0) / v.length, rms = (v: number[]) => Math.sqrt(mean(v.map((x) => x * x))), one = (v: number) => Math.round(v * 1000) / 10;

function estimators(approach: number, runs: number) {
  const area = { pop: [] as number[], cov: [] as number[] }, wrong: number[] = [], open: number[] = [], pop: number[] = [], popIn: number[] = [], cov: number[] = [], covIn: number[] = [], pooled: number[] = [], kept: number[] = [], spare: number[] = [];
  for (let seed = 1; seed <= runs; seed++) {
    const d = simulate(seed, approach), rows = areaRows(d), t = totals(rows), c = againstTruth(d, rows), usable = c.rows.filter((r) => !r.unstable);
    for (const r of usable) { area.pop.push(+r.popIn); area.cov.push(+r.covIn); const v = r.coverage.verdict; open.push(+(v === "uncertain")); if (v !== "uncertain") wrong.push(+((v === "reached") !== r.cov >= d.target)); }
    const dogs = usable.reduce((s, r) => s + r.dogs, 0), truth = usable.reduce((s, r) => s + r.cov * r.dogs, 0) / dogs;
    pop.push(t.estimate / dogs - 1); popIn.push(+(dogs >= t.estLower && dogs <= t.estUpper));
    cov.push(t.coverage!.share - truth); covIn.push(+(truth >= t.coverage!.lower && truth <= t.coverage!.upper)); const all = rows.filter((r) => r.survey), dogsAll = c.rows.reduce((s, r) => s + r.dogs, 0); pooled.push(all.reduce((s, r) => s + r.survey!.marked, 0) / all.reduce((s, r) => s + r.survey!.seen, 0) - c.rows.reduce((s, r) => s + r.cov * r.dogs, 0) / dogsAll);
    /* A plan's promise, checked against the true number of dogs and the true number vaccinated. */
    for (const [goal, out] of [[DEFAULT_PLAN.target, kept], [DEFAULT_PLAN.target + 0.05, spare]] as const) {
      const plan = planFor(rows, { ...DEFAULT_PLAN, target: goal }); if ("error" in plan) continue;
      for (const q of plan.plan.rows) if (q.reaches) { const n = d.truth.dogs[q.area]; out.push(+(Math.min(n, d.truth.vaccinated[q.area] + q.dogs) / n >= DEFAULT_PLAN.target)); }
    }
  }
  return { areaPopulationHeld: one(mean(area.pop)), areaCoverageHeld: one(mean(area.cov)), verdictsWrong: one(mean(wrong)), verdictsOpen: one(mean(open)), populationError: one(mean(pop)), populationHeld: one(mean(popIn)), coverageError: one(mean(cov)), coverageTypical: one(rms(cov)), coverageHeld: one(mean(covIn)), pooledTypical: one(rms(pooled)), planKept: one(mean(kept)), planSpareKept: one(mean(spare)) };
}
function others(runs: number) {
  const right: number[] = [], found: number[] = [], suggested: number[] = [], own: number[] = [], naive: number[] = [], beat: number[] = [], hot: number[] = [], raised: number[] = [], any: number[] = [];
  for (let seed = 1; seed <= runs; seed++) {
    const d = simulate(seed), c = againstTruth(d), b = biteForecast(d).result!.backtest!;
    right.push(c.pairsRight / c.pairs); found.push(c.pairsRight / c.pairsReal); suggested.push(c.pairs);
    own.push(b.mae); naive.push(b.naiveMae); beat.push(+(b.mae < b.naiveMae));
    /* The simulator doubles the bite rate in one corner. A hot square elsewhere holds more dogs, not a higher rate. */
    const busy = new Set(d.areas.filter((a) => a.lng > 76.97 && a.lat < 11.005).map((a) => a.code)), h = biteHotspots(d).cells.filter((x) => x.band === "hot");
    hot.push(h.length); any.push(+!!h.length); for (const x of h) raised.push(+busy.has(areaAt(d, (x.col + 0.5) * 1000, (x.row + 0.5) * 1000) ?? ""));
  }
  return { pairsRight: one(mean(right)), pairsFound: one(mean(found)), forecastError: Math.round(mean(own) * 10) / 10, naiveError: Math.round(mean(naive) * 10) / 10, forecastBeatsNaive: one(mean(beat)), hotSquares: Math.round(mean(hot) * 10) / 10, hotRaised: one(mean(raised)), hotAny: one(mean(any)) };
}
const [none, usual, double] = SPREAD.map((s) => estimators(s, RUNS)), out = { runs: RUNS, none, usual, double, ...others(RUNS) };
writeFileSync("src/research/evaluation.json", JSON.stringify(out, null, 2) + "\n");
console.log(out);
