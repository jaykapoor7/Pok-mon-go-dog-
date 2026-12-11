/* The Model Library: statistics against known values, each model's
   behaviour, validation, the runner and the Kaju tool definitions.
     node --import tsx scripts/test-models.ts */
import assert from "node:assert/strict";
import { betaCdf, betaInv, normCdf, normInv, tFor, wilson, zFor } from "../src/lib/models/stats";
import { hotspots, density, HOTSPOTS, DENSITY } from "../src/lib/models/spatial";
import { abundance, meanInterval, proportion, ABUNDANCE, MEAN, PROPORTION } from "../src/lib/models/estimation";
import { dbscan, kmeans, silhouette, DBSCAN, KMEANS } from "../src/lib/models/clustering";
import { backtest, forecast, FORECAST } from "../src/lib/models/forecasting";
import { allocate, locate, ALLOCATION, LOCATION } from "../src/lib/models/optimisation";
import { FAMILIES } from "../src/lib/models/types";
import { chapman, POPULATION } from "../src/lib/models/population";
import { coverage, COVERAGE } from "../src/lib/models/coverage";
import { plan, PLANNING } from "../src/lib/models/planning";
import { reidentify, REID } from "../src/lib/models/reid";
import { MODELS, evaluationsFor, getModel, kajuTool, modelsIn, presetsOf, runModel } from "../src/lib/models/registry";

let n = 0;
const test = (name: string, fn: () => void) => { fn(); n++; console.log("ok", name); };
const near = (a: number, b: number, tol: number, what: string) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} is not within ${tol} of ${b}`);

test("normal quantiles", () => { near(normInv(0.975), 1.959964, 1e-6, "z 97.5%"); near(zFor(0.9), 1.644854, 1e-6, "z 90%"); near(normInv(0.001), -3.090232, 1e-6, "z 0.1%"); });
test("Wilson interval at the edges", () => { near(wilson(0, 10).upper, 0.2775, 1e-4, "0/10 upper"); near(wilson(10, 10).lower, 0.7225, 1e-4, "10/10 lower"); near(wilson(5, 10).lower, 0.2366, 1e-4, "5/10 lower"); });
test("Beta CDF", () => { near(betaCdf(0.5, 2, 2), 0.5, 1e-9, "Beta(2,2)"); near(betaCdf(0.3, 1, 1), 0.3, 1e-9, "uniform"); near(betaCdf(0.2, 2, 5), 0.34464, 1e-5, "Beta(2,5)"); });

test("Chapman estimate and interval", () => {
  const e = chapman({ marked: 148, seen: 212, markedSeen: 61 });
  assert.equal(e.estimate, 511);
  assert.equal(e.known, 299);
  assert.ok(e.lower >= e.known && e.lower < e.estimate && e.upper > e.estimate);
  // Every dog marked and every marked dog seen again: the estimate is the dogs seen.
  assert.equal(chapman({ marked: 50, seen: 50, markedSeen: 50 }).estimate, 50);
});
test("population validation", () => {
  assert.equal(runModel(POPULATION, { marked: 10, seen: 5, markedSeen: 6 }).ok, false);
  const r = runModel(POPULATION, { marked: 40, seen: 30, markedSeen: 3 });
  assert.ok(r.ok && r.warnings.length === 1, "few resightings warn but still run");
});

test("coverage verdicts", () => {
  const o = coverage({ areas: [{ area: "high", seen: 400, marked: 360 }, { area: "low", seen: 400, marked: 160 }, { area: "edge", seen: 40, marked: 28 }] });
  assert.deepEqual(o.rows.map((r) => r.verdict), ["reached", "not-reached", "uncertain"]);
  assert.ok(o.rows[0].chance > 0.99 && o.rows[1].chance < 0.01);
  const t = coverage({ areas: [{ area: "a", seen: 100, marked: 50, population: 1000 }] });
  assert.equal(t.rows[0].toTarget, 200);
  assert.equal(runModel(COVERAGE, { areas: [{ area: "a", seen: 10, marked: 11 }] }).ok, false);
});

test("planning fits the days and beats splitting by population on its example", () => {
  const o = plan(PLANNING.example);
  assert.ok(o.used <= o.budget);
  assert.equal(o.rows.reduce((s, r) => s + r.teamDays, 0), o.used);
  assert.ok(o.reaching >= o.baseline.reaching);
  assert.ok(o.tasks.every((t) => t.teamDays > 0));
});
test("planning with too few days still reaches as many areas as possible", () => {
  const o = plan({ teams: 1, days: 2, perTeamDay: 50, areas: [
    { area: "big gap", population: 1000, coverage: 0.4 }, { area: "small gap 1", population: 200, coverage: 0.5 }, { area: "small gap 2", population: 200, coverage: 0.55 },
  ] });
  assert.deepEqual(o.rows.filter((r) => r.reaches).map((r) => r.area).sort(), ["small gap 1", "small gap 2"]);
});

test("re-identification ranks the matching record first and never merges", () => {
  const o = reidentify(REID.example);
  assert.equal(o.rows[0].id, "A-1042");
  assert.equal(o.rows[0].band, "likely");
  assert.ok(o.rows.find((r) => r.id === "A-1107")!.score < 0.3, "a different sex is a strong conflict");
  assert.ok(!("merged" in o));
});

test("normal CDF, t quantiles and Beta quantiles", () => {
  near(normCdf(1.959964), 0.975, 1e-8, "Phi(1.96)"); near(normCdf(-3), 0.0013498980, 1e-10, "Phi(-3)"); near(normCdf(0), 0.5, 1e-15, "Phi(0)");
  near(tFor(0.95, 10), 2.228139, 1e-5, "t 95% df 10"); near(tFor(0.99, 3), 5.840909, 1e-5, "t 99% df 3"); near(tFor(0.95, 1e6), 1.959966, 1e-4, "t tends to z");
  near(betaInv(0.5, 2, 2), 0.5, 1e-9, "Beta(2,2) median"); near(betaInv(0.025, 5, 5), 0.2120085, 1e-6, "Beta(5,5) 2.5%");
});

test("Getis-Ord Gi*: a hand-worked grid, a planted cluster and the correction", () => {
  // 3 by 3 grid with one high cell. Corner: w = 4, sum = 13, mean = 2, S = sqrt(8); Gi* = 5 / (sqrt(8) * sqrt(2.5)) = 1.118.
  const small = hotspots({ grid: [[1, 1, 1], [1, 10, 1], [1, 1, 1]] });
  near(small.cells[0].z, 1.118, 1e-3, "corner"); near(small.cells[1].z, 0.707, 1e-3, "edge"); assert.equal(small.cells[4].z, 0);
  // Rook corner: w = 3, sum = 3; Gi* = (3 - 6) / (sqrt(8) * sqrt(18 / 8)) = -0.707.
  near(hotspots({ grid: [[1, 1, 1], [1, 10, 1], [1, 1, 1]], neighbours: "rook" }).cells[0].z, -0.707, 1e-3, "rook corner");
  const o = hotspots(HOTSPOTS.example);
  const at = (r: number, c: number) => o.cells[r * o.cols + c];
  assert.equal(at(3, 7).band, "hot"); assert.ok(at(3, 7).z > 4); assert.equal(at(0, 0).band, "none"); assert.equal(at(7, 1).band, "cold");
  near(at(3, 7).p, 2 * (1 - normCdf(at(3, 7).z)), 1e-5, "p from z");
  const strict = hotspots({ ...HOTSPOTS.example, fdr: true });
  assert.ok(strict.threshold > o.threshold && strict.hot <= o.hot && strict.hot >= 6, "the correction raises the bar and keeps the planted cluster");
  assert.equal(hotspots({ grid: [[2, 2, 2], [2, 2, 2], [2, 2, 2]] }).hot, 0);
  assert.equal(runModel(HOTSPOTS, { grid: [[1, 2, 3], [1, 2]] }).ok, false);
});

test("kernel density: one point is its kernel, and the surface integrates to one", () => {
  // Three coincident points with h = 1: the peak is 1 / (2 pi h^2) = 0.15915.
  const one = density({ points: [{ x: 0, y: 0 }, { x: 0, y: 0 }, { x: 0, y: 0 }], bandwidth: 1, cells: 61 });
  near(one.peak.density, 1 / (2 * Math.PI), 1e-3, "peak"); near(one.mass, 0.98, 0.02, "mass within three bandwidths"); near(one.peak.x, 0, 0.06, "peak x");
  const o = density(DENSITY.example);
  assert.ok(o.chosen && o.bandwidth > 0); near(o.mass, 1, 0.03, "mass");
  assert.ok(Math.hypot(o.peak.x - 3, o.peak.y - 6.5) < 1, "the peak sits on the denser group");
  // Weight moves the peak to the heavier point.
  const w = density({ points: [{ x: 0, y: 0, weight: 1 }, { x: 10, y: 0, weight: 5 }, { x: 5, y: 5, weight: 0 }], bandwidth: 1 });
  near(w.peak.x, 10, 0.5, "weighted peak");
  assert.equal(runModel(DENSITY, { points: [{ x: 1, y: 1 }] }).ok, false);
});

test("proportion: Wilson and Beta intervals, target verdicts, and the coverage preset agrees", () => {
  const o = proportion({ groups: [{ group: "a", n: 10, k: 5 }, { group: "b", n: 400, k: 360, size: 1000 }], target: 0.7 });
  near(o.rows[0].lower, 0.237, 1e-3, "Wilson 5/10"); near(o.rows[0].betaLower, 0.234, 1e-3, "Beta(6,6) 2.5%"); near(o.rows[0].betaUpper, 0.766, 1e-3, "Beta(6,6) 97.5%");
  assert.equal(o.rows[1].verdict, "reached"); assert.equal(o.rows[1].toTarget, 0); assert.equal(o.rows[0].verdict, "uncertain");
  const none = proportion({ groups: [{ group: "a", n: 10, k: 5 }] });
  assert.equal(none.rows[0].chance, null); assert.equal(none.rows[0].verdict, null); assert.equal(none.target, null);
  const c = coverage(COVERAGE.example), g = proportion({ target: 0.7, groups: COVERAGE.example.areas.map((a) => ({ group: a.area, n: a.seen, k: a.marked, size: a.population })) });
  assert.deepEqual(c.rows.map((r) => [r.coverage, r.lower, r.upper, r.chance, r.verdict, r.toTarget]), g.rows.map((r) => [r.p, r.lower, r.upper, r.chance, r.verdict, r.toTarget]));
  assert.deepEqual(c.rows.map((r) => r.coverage), [0.806, 0.636, 0.722, 0.489], "coverage output is what it was before the refactor");
  assert.deepEqual(c.rows.map((r) => r.toTarget), [0, 34, 0, 125]);
  assert.equal(runModel(PROPORTION, { groups: [{ group: "a", n: 5, k: 6 }] }).ok, false);
});

test("abundance: Chapman by hand, and the population preset agrees", () => {
  // (21 * 31) / 6 - 1 = 107.5; variance 21 * 31 * 15 * 25 / (36 * 7) = 968.75, se 31.12; Lincoln-Petersen 20 * 30 / 5 = 120.
  const o = abundance({ marked: 20, caught: 30, recaptured: 5 });
  assert.equal(o.estimate, 108); assert.equal(o.lincolnPetersen, 120); assert.equal(o.known, 45); near(o.se, 31.1, 0.05, "se");
  assert.ok(o.lower >= o.known);
  assert.equal(abundance({ marked: 20, caught: 30, recaptured: 0 }).lincolnPetersen, null);
  const p = chapman(POPULATION.example), a = abundance({ marked: 148, caught: 212, recaptured: 61 });
  assert.deepEqual([p.estimate, p.lower, p.upper, p.se, p.known], [a.estimate, a.lower, a.upper, a.se, a.known]);
  assert.deepEqual([p.estimate, p.lower, p.upper, p.se, p.known], [511, 444, 609, 41.5, 299], "population output is what it was before the refactor");
  assert.equal(runModel(ABUNDANCE, { marked: 5, caught: 3, recaptured: 4 }).ok, false);
});

test("mean: t interval by hand, a reproducible bootstrap", () => {
  // 1..5: mean 3, sd 1.5811, se 0.7071, t(0.975, 4) = 2.7764, half-width 1.9632.
  const o = meanInterval({ values: [1, 2, 3, 4, 5] });
  assert.equal(o.mean, 3); assert.equal(o.median, 3); near(o.sd, 1.5811, 1e-4, "sd"); near(o.t.lower, 1.0368, 1e-3, "t lower"); near(o.t.upper, 4.9632, 1e-3, "t upper");
  assert.ok(o.bootstrap.lower >= 1 && o.bootstrap.upper <= 5 && o.bootstrap.lower < 3 && o.bootstrap.upper > 3);
  assert.deepEqual(meanInterval(MEAN.example).bootstrap, meanInterval(MEAN.example).bootstrap, "same seed, same interval");
  assert.notDeepEqual(meanInterval({ ...MEAN.example, seed: 2 }).bootstrap, meanInterval(MEAN.example).bootstrap);
  assert.equal(runModel(MEAN, { values: [4] }).ok, false);
});

test("DBSCAN: two groups and a noise point, border points, chains", () => {
  const pts = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 10, y: 10 }, { x: 10, y: 11 }, { x: 11, y: 10 }, { x: 11, y: 11 }, { x: 5, y: 5 }];
  const o = dbscan({ points: pts, eps: 1.5, minPoints: 3 });
  assert.deepEqual(o.labels, [0, 0, 0, 0, 1, 1, 1, 1, -1]); assert.equal(o.noise, 1); assert.deepEqual(o.clusters.map((c) => [c.size, c.cx, c.cy]), [[4, 0.5, 0.5], [4, 10.5, 10.5]]);
  // A chain within reach joins into one cluster; its ends are border points, not core.
  const chain = dbscan({ points: [0, 1, 2, 3, 4].map((x) => ({ x, y: 0 })), eps: 1, minPoints: 3 });
  assert.deepEqual(chain.labels, [0, 0, 0, 0, 0]); assert.deepEqual(chain.core, [false, true, true, true, false]);
  assert.equal(dbscan({ points: pts, eps: 0.5, minPoints: 3 }).noise, 9, "a radius too small leaves everything as noise");
  const ex = dbscan(DBSCAN.example); assert.equal(ex.clusters.length, 3); assert.ok(ex.noise > 0);
  assert.equal(runModel(DBSCAN, { points: pts, eps: 0, minPoints: 3 }).ok, false);
});

test("k-means: separates two squares, silhouette by hand, deterministic", () => {
  const pts = [{ x: 0, y: 0 }, { x: 0, y: 1 }, { x: 1, y: 0 }, { x: 1, y: 1 }, { x: 10, y: 10 }, { x: 10, y: 11 }, { x: 11, y: 10 }, { x: 11, y: 11 }];
  const o = kmeans({ points: pts, k: 2 });
  assert.equal(new Set(o.labels.slice(0, 4)).size, 1); assert.equal(new Set(o.labels.slice(4)).size, 1); assert.notEqual(o.labels[0], o.labels[4]);
  near(o.inertia, 4, 1e-9, "inertia: eight points each 0.5 squared distance from their centre"); assert.ok(o.silhouette > 0.9);
  // Two pairs on a line: a = 1, b = (10 + 11) / 2 for the outer points and (9 + 10) / 2 for the inner; mean of (b - a) / b.
  near(silhouette([{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 10, y: 0 }, { x: 11, y: 0 }], [0, 0, 1, 1], 2), ((9.5 / 10.5) + (8.5 / 9.5)) / 2, 1e-12, "silhouette");
  const ex = kmeans(KMEANS.example);
  assert.equal(ex.scan.reduce((a, b) => (b.silhouette > a.silhouette ? b : a)).k, 3, "the scan prefers the three groups the sample was drawn from");
  assert.deepEqual(kmeans(KMEANS.example).labels, ex.labels);
  assert.equal(runModel(KMEANS, { points: pts, k: 9 }).ok, false);
});

test("Holt and Holt-Winters: a straight line, a pure season, intervals and the backtest", () => {
  const line = forecast({ series: Array.from({ length: 12 }, (_, t) => 5 + 2 * t), horizon: 3 });
  assert.equal(line.method, "holt"); assert.deepEqual(line.forecast.map((f) => f.mean), [29, 31, 33]); assert.equal(line.sigma, 0); assert.equal(line.backtest!.mae, 0);
  const S = [10, -5, 0, -5];
  const season = forecast({ series: Array.from({ length: 24 }, (_, t) => 100 + t + S[t % 4]), period: 4, horizon: 4 });
  assert.equal(season.method, "holt-winters-additive");
  season.forecast.forEach((f, h) => near(f.mean, 100 + 24 + h + S[h % 4], 1e-6, `seasonal step ${h + 1}`));
  near(season.backtest!.mae, 0, 1e-6, "backtest on an exact series");
  const o = forecast(FORECAST.example);
  assert.equal(o.forecast.length, 12); assert.equal(o.fitted.length, 48);
  for (let h = 1; h < 12; h++) assert.ok(o.forecast[h].upper - o.forecast[h].lower >= o.forecast[h - 1].upper - o.forecast[h - 1].lower - 1e-9, "intervals widen with the horizon");
  near(o.forecast[0].upper - o.forecast[0].mean, zFor(0.95) * o.sigma, 1e-2, "one step ahead the half-width is z times sigma");
  assert.ok(o.backtest && o.backtest.origins > 5 && o.backtest.mae < o.backtest.naiveMae && o.backtest.mape! > 0 && o.backtest.mape! < 0.1);
  assert.deepEqual(backtest(FORECAST.example.series, 12, 12), o.backtest);
  assert.equal(forecast({ series: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], horizon: 2 }).backtest!.mape, null, "no percentage error on a series with a zero");
  assert.equal(runModel(FORECAST, { series: [1, 2, 3, 4, 5, 6, 7, 8], period: 12 }).ok, false);
});

test("budgeted allocation: fits the budget, and the intervention plan preset agrees", () => {
  const o = allocate(ALLOCATION.example);
  assert.ok(o.used <= o.budget); assert.equal(o.rows.reduce((s, r) => s + r.effort, 0), o.used); assert.ok(o.reaching >= o.baseline.reaching);
  const few = allocate({ budget: 2, perEffort: 50, target: 0.7, units: [{ unit: "big", size: 1000, current: 0.4 }, { unit: "s1", size: 200, current: 0.5 }, { unit: "s2", size: 200, current: 0.55 }] });
  assert.deepEqual(few.rows.filter((r) => r.reaches).map((r) => r.unit).sort(), ["s1", "s2"]);
  const p = plan(PLANNING.example);
  assert.deepEqual(p.rows.map((r) => [r.area, r.teamDays, r.dogs, r.after]), [["Ward 12", 0, 0, 0.76], ["Ward 14", 1, 45, 0.727], ["Ward 15", 0, 0, 0.72], ["Ward 18", 3, 135, 0.719], ["Ward 21", 5, 225, 0.701], ["Ward 22", 1, 45, 0.705]], "plan output is what it was before the refactor");
  assert.deepEqual([p.budget, p.used, p.dogs, p.reaching, p.baseline.reaching, p.baseline.dogs], [12, 10, 450, 6, 4, 405]);
  assert.equal(p.tasks[0].title, "Vaccinate 225 dogs in Ward 21");
  assert.equal(runModel(ALLOCATION, { ...ALLOCATION.example, budget: 0 }).ok, false);
});

test("facility location: obvious answers, weights, candidates, and never worse than greedy", () => {
  const two = locate({ p: 2, demand: [{ x: 0, y: 0 }, { x: 1, y: 0 }, { x: 0, y: 1 }, { x: 10, y: 10 }, { x: 11, y: 10 }, { x: 10, y: 11 }] });
  assert.deepEqual(two.chosen.map((c) => `${c.x},${c.y}`).sort(), ["0,0", "10,10"]); near(two.meanDistance, 4 / 6, 1e-3, "mean distance"); assert.deepEqual(two.chosen.map((c) => c.served), [3, 3]);
  // One site on a line: the weighted median, which is the heavy end.
  const heavy = locate({ p: 1, demand: [{ x: 0, y: 0, weight: 10 }, { x: 5, y: 0, weight: 1 }, { x: 10, y: 0, weight: 1 }] });
  assert.equal(heavy.chosen[0].x, 0); near(heavy.totalWeightedDistance, 15, 1e-9, "total");
  const cand = locate({ p: 1, demand: [{ x: 0, y: 0 }, { x: 2, y: 0 }], candidates: [{ id: "left", x: -5, y: 0 }, { id: "mid", x: 1, y: 0 }] });
  assert.equal(cand.chosen[0].id, "mid");
  const ex = locate(LOCATION.example);
  assert.equal(ex.chosen.length, 3); assert.ok(ex.meanDistance <= ex.steps[2].meanDistance + 1e-9); assert.equal(ex.assignment.length, LOCATION.example.demand.length);
  assert.equal(runModel(LOCATION, { demand: LOCATION.example.demand, p: 40 }).ok, false);
});

test("families: every model is filed under one, and presets name a general model that exists", () => {
  for (const m of MODELS) assert.ok(m.family && FAMILIES.includes(m.family), `${m.id} has a family`);
  for (const f of FAMILIES) assert.ok(modelsIn(f).length, `${f} has a model`);
  for (const m of MODELS.filter((x) => x.basedOn)) { const base = getModel(m.basedOn!); assert.ok(base?.run && base.family === m.family && !base.basedOn, `${m.id} is based on a general model in its own family`); assert.ok(presetsOf(base!.id).includes(m)); }
  assert.deepEqual(["population-mark-resight", "vaccination-coverage", "intervention-planning", "reidentification-traits"].map((id) => getModel(id)?.connects.kaju), ["estimate_population", "estimate_vaccination_coverage", "plan_vaccination_round", "find_matching_animals"], "the animal-health models keep their ids and tool names");
  for (const m of MODELS.filter((x) => !x.appliedIn)) assert.doesNotMatch(JSON.stringify([m.name, m.question, m.summary, m.inputs, m.outputs, m.assumptions, m.limits, m.example]), /\bdogs?\b|vaccin|rabies|ward\b/i, `${m.id} is worded without a domain`);
});

test("registry: unique ids, examples run, honest refusals", () => {
  assert.equal(new Set(MODELS.map((m) => m.id)).size, MODELS.length);
  for (const m of MODELS) {
    assert.ok(m.assumptions.length && m.limits.length, `${m.id} states assumptions and limits`);
    if (m.run) { const r = runModel(m, m.example); assert.ok(r.ok, `${m.id} runs its example`); assert.ok(evaluationsFor(m.id)?.metrics.length, `${m.id} has evaluations`); }
    else { const r = runModel(m, m.example); assert.equal(r.ok, false); assert.match(!r.ok ? r.reason : "", /cannot run here/); }
  }
  assert.equal(getModel("nope"), null);
});

test("every model is a read-only Kaju tool with a JSON schema", () => {
  const names = new Set<string>();
  for (const m of MODELS) {
    const t = kajuTool(m);
    assert.equal(t.level, 0);
    assert.match(t.name, /^[a-z_]+$/);
    assert.ok(!names.has(t.name)); names.add(t.name);
    assert.equal((t.input_schema as { type: string }).type, "object");
  }
});

console.log(`\n${n} model tests passed`);
