/* The Model Library: statistics against known values, each model's
   behaviour, validation, the runner and the Kaju tool definitions.
     node --import tsx scripts/test-models.ts */
import assert from "node:assert/strict";
import { betaCdf, normInv, wilson, zFor } from "../src/lib/models/stats";
import { chapman, POPULATION } from "../src/lib/models/population";
import { coverage, COVERAGE } from "../src/lib/models/coverage";
import { plan, PLANNING } from "../src/lib/models/planning";
import { reidentify, REID } from "../src/lib/models/reid";
import { MODELS, evaluationsFor, getModel, kajuTool, runModel } from "../src/lib/models/registry";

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
