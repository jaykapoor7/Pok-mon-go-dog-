/* The research workspace: its figures, its estimators, the import steps and every suggested question.
     node --import tsx scripts/test-research.ts   (npm run test:research) */
import { latLngToCell } from "h3-js";
import { againstTruth, areaRows, attention, biteForecast, biteHotspots, completeness, duplicatePairs, monthly, planFor, recency, sensitivity, sightingsToSettle, spearman, totals } from "../src/research/analysis";
import { answerResearch } from "../src/research/answers";
import { areaTable } from "../src/research/export";
import { cleanRows, exampleCsv, guessMapping, ingest, parseCsv, toCsv } from "../src/research/ingest";
import checks from "../src/research/evaluation.json";
import { findings, planFindings } from "../src/research/findings";
import { ABSENT, GROUPS, LEVELS, METHODS } from "../src/research/methods";
import { DEFAULT_PLAN } from "../src/research/plan";
import { QUESTIONS } from "../src/research/questions";
import { simulate } from "../src/research/simulate";
import { STUDIES } from "../src/research/studies";

let passed = 0, failed = 0;
const ok = (c: unknown, name: string) => { if (c) passed++; else { failed++; console.error(`  ✗ ${name}`); } };
const is = (a: unknown, b: unknown, name: string) => ok(JSON.stringify(a) === JSON.stringify(b), `${name}: got ${JSON.stringify(a)}, expected ${JSON.stringify(b)}`);
const near = (a: number, b: number, name: string, by = 1e-9) => ok(Math.abs(a - b) <= by, `${name}: got ${a}, expected ${b}`);

const d = simulate(), rows = areaRows(d), t = totals(rows);
is(simulate(), d, "the simulation is the same every time");
is([t.areas, t.surveyed, t.registered, t.vaccinations, t.sterilised, t.bites], [20, 15, 1335, 3459, 370, 1261], "headline counts");
is([t.suspected, t.confirmed, t.negative, t.returnsIn, t.returnsDue], [46, 22, 19, 396, 460], "suspects and returns");
is([Math.round(t.estimate), Math.round(t.estLower), Math.round(t.estUpper)], [2563, 2452, 2750], "the programme estimate, over usable areas only");
{ const us = rows.filter((x) => x.survey && !x.survey.unstable), E = us.reduce((s, x) => s + x.population!.estimate, 0); is([t.usable, us.length], [11, 11], "usable areas");
  near(t.coverage!.share, us.reduce((s, x) => s + (x.population!.estimate * x.survey!.marked) / x.survey!.seen, 0) / E, "programme coverage weighs each area by its dogs", 1e-3);
  is([t.coverage!.lower, t.coverage!.upper], [0.474, 0.535], "and its interval combines the areas'"); }
is([t.reached, t.notReached, t.uncertain], [0, 4, 7], "areas against the target");

/* The published estimators, worked by hand on one area rather than read back from the code under test. */
const r = rows.find((x) => x.survey && !x.survey.unstable)!, s = r.survey!;
const doses = d.vaccinations.filter((v) => v.round === "R2" && v.area === r.code).length;
is(doses, r.roundMarked, "dogs marked in Round 2");
near(r.population!.estimate, ((doses + 1) * (s.seen + 1)) / (s.marked + 1) - 1, `Chapman by hand in ${r.code}`, 0.51);
const z = 1.959964, n = s.seen, p = s.marked / n, mid = (p + (z * z) / (2 * n)) / (1 + (z * z) / n), half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
near(r.coverage!.share, p, "coverage is marked over seen", 1e-3); near(r.coverage!.lower, mid - half, "Wilson low by hand", 1e-3); near(r.coverage!.upper, mid + half, "Wilson high by hand", 1e-3);
ok(rows.every((x) => !!x.survey === !!x.coverage && !!x.survey === !!x.population), "no survey, no coverage and no estimate");
ok(rows.every((x) => !x.population || (x.population.lower <= x.population.estimate && x.population.estimate <= x.population.upper)), "every interval contains its estimate");
is(monthly(d).reduce((a, m) => a + m.bites, 0), t.bites, "months add up to the bites");
is(rows.reduce((a, x) => a + x.bites, 0), t.bites, "areas add up to the bites");
near(spearman([1, 2, 3, 4], [2, 4, 6, 9]), 1, "rank correlation of an increasing pair"); near(spearman([1, 2, 3, 4], [9, 6, 4, 2]), -1, "and of a decreasing one");

const truth = againstTruth(d);
is([truth.rows.length, truth.popIn, truth.covIn, truth.pairs, truth.pairsRight, truth.pairsReal], [15, 12, 14, 119, 52, 55], "against the simulated truth");
ok(duplicatePairs(d).every((x) => x.a.id !== x.b.id), "no animal is its own duplicate");
is(biteHotspots(d).cells.filter((c) => c.band === "hot").length, 6, "hotspots");
const fc = biteForecast(d).result!; ok(fc.backtest!.mae > fc.backtest!.naiveMae!, "the forecast does not beat repeating the last month, and the tests notice if that changes");

/* Filters */
const whole = { from: d.from, to: d.asOf }, one = areaRows(d, { ...whole, areas: ["D04"] }); is(one.map((x) => x.code), ["D04"], "an area filter leaves one area");
const span = { from: "2026-03-01", to: "2026-05-31", areas: null }; ok(monthly(d, span).every((m) => m.month >= "2026-03" && m.month <= "2026-05"), "a date filter keeps to its months");
is(monthly(d, span).reduce((a, m) => a + m.bites, 0), d.bites.filter((b) => b.date >= span.from && b.date <= span.to).length, "and counts them all");
ok(attention(rows, d).every((a) => a.reason && a.rule), "every attention item gives its reason"); ok(completeness(d).every((c) => c.have <= c.of), "completeness never passes the whole");
const rec = recency(d); is(rec.linked + rec.unlinked, d.vaccinations.length, "linked and unlinked doses add up");

/* Plans */
const plan = planFor(rows, DEFAULT_PLAN); if ("error" in plan) ok(false, plan.error); else {
  is([plan.usable.length, plan.excluded.length], [11, 9], "nine areas are left out of the plan");
  const budget = DEFAULT_PLAN.teams * DEFAULT_PLAN.days;
  for (const x of plan.strategies) { ok(x.rows.reduce((a, q) => a + q.teamDays, 0) <= budget, `${x.name} keeps to ${budget} team-days`); ok(x.rows.every((q) => q.after >= q.before - 1e-9 && q.after <= 1 + 1e-9), `${x.name} never lowers coverage or passes 100%`); }
  const g = sensitivity(rows, DEFAULT_PLAN, [DEFAULT_PLAN.days]); is(g.find((x) => x.population === "estimate")!.cells[0].reaching, plan.strategies.find((x) => x.id === "complete")!.reaching, "the sensitivity grid agrees with the plan");
}
ok("error" in planFor(areaRows(d, { ...whole, areas: [rows.find((x) => !x.survey)!.code] }), DEFAULT_PLAN), "a plan without a usable survey is refused in words");

/* If there are more dogs than estimated, the doses already given cover a smaller share of them. */
{ const at = (population: "lower" | "estimate" | "upper") => { const p = planFor(rows, { ...DEFAULT_PLAN, population }); return "error" in p ? [] : p.plan.rows.map((x) => x.before); }, lo = at("lower"), mid = at("estimate"), up = at("upper");
  ok(mid.length === 11 && mid.every((v, i) => lo[i] >= v && v >= up[i]), "coverage before a plan falls as the assumed number of dogs rises"); }

/* The programme intervals do what they claim when their assumptions are true. The full run is scripts/research-evaluate.ts. */
{ let pop = 0, cov = 0; const N = 60; for (let seed = 1; seed <= N; seed++) { const e = simulate(seed, 0), rs = areaRows(e), q = totals(rs), us = rs.filter((x) => x.survey && !x.survey.unstable).map((x) => x.code), dogs = us.reduce((s, c) => s + e.truth.dogs[c], 0), share = us.reduce((s, c) => s + e.truth.vaccinated[c], 0) / dogs; pop += +(dogs >= q.estLower && dogs <= q.estUpper); cov += +(share >= q.coverage!.lower && share <= q.coverage!.upper); }
  ok(pop / N >= 0.88 && cov / N >= 0.88, `programme intervals hold the truth when dogs are equally easy to see: ${pop} and ${cov} of ${N}`); }
ok(checks.runs >= 300 && checks.none.populationHeld >= 90 && checks.none.coverageHeld >= 90, "the recorded evaluation is the full one");

/* Findings */
{ const x = { d, rows, filter: { ...whole, areas: null } }, all = (["overview", "population", "vaccination", "surveillance"] as const).map((k) => findings(k, x));
  is(all.map((l) => l.map((q) => q.id)), [["converging", "missed", "verdicts", "silence"], ["register", "low"], ["verdicts", "largest", "missed"], ["untested", "silence", "rates", "forecast"]], "what each section finds");
  { const by = new Map(all.flat().map((f) => [f.id, f.proof])), un = by.get("untested")!, big = by.get("largest")!, v = by.get("verdicts")!, sum = (p: typeof un) => (p.as === "parts" ? p.parts.reduce((s, q) => s + q.n, 0) : -1);
    ok(sum(un) === 87, "the drawn suspects add up to all of them"); ok(Math.abs(sum(big) - totals(rows).toTarget!) <= 2, "the drawn shortfall adds up to the figure"); ok(v.as === "tiles" && v.tiles.length === rows.length && v.tiles.filter((t) => t.tone === "unknown").length === 9, "every area has a tile, and an unknown one is drawn as unknown");
    ok(all.flat().every((f) => f.proof.as !== "bars" || f.proof.rows.every((r) => r.at >= 0 && r.at <= (f.proof as { max: number }).max)), "no bar leaves its track"); }
  const text = JSON.stringify([...all, planFindings(rows, DEFAULT_PLAN)]); ok(!/NaN|undefined|Infinity|null/.test(text), "no broken value in a finding"); ok([...all.flat(), ...planFindings(rows, DEFAULT_PLAN)].every((q) => q.say && q.why && q.sure && q.act), "every finding says why, how sure and what to do");
  ok(/D20/.test(all[0][0].say) && /38% to 57%/.test(all[0][0].why), "the leading area is D20"); ok(/Between 22 and 68 of 87/.test(all[3][0].say), "suspects are bounded, not extrapolated");
  const empty = { ...d, bites: [], cases: [], surveys: [], vaccinations: [] }; ok((["overview", "population", "vaccination", "surveillance"] as const).every((k) => !/NaN|undefined|Infinity/.test(JSON.stringify(findings(k, { d: empty, rows: areaRows(empty), filter: x.filter })))), "and nothing is made up from an empty dataset");
  const d5 = rows.find((q) => q.code === "D11")!; ok(sightingsToSettle(d5, d.target)! > d5.survey!.seen, "an open area needs more sightings, not fewer"); }

/* Import */
const cell = (lat: number, lng: number) => latLngToCell(lat, lng, 8), table = parseCsv(exampleCsv(d)), out = ingest(d, table, guessMapping(table.header), cell);
is(out.read, table.rows.length, "every row is read"); is(out.kept.length + out.repeats + out.held.length, out.read, "every row is kept, repeated or held");
ok(out.held.length > 0 && out.held.every((h) => h.reason), "held rows give a reason"); ok(out.clean.some((c) => c.changes.length), "changes are recorded");
ok(out.kept.every((c) => /^\d{4}-\d\d-\d\d$/.test(c.date) && c.lat >= -90 && c.lat <= 90 && c.lng >= -180 && c.lng <= 180), "clean rows have real dates and places");
is(parseCsv('a,b\r\n"x, y","he said ""no"""\r\n').rows, [["x, y", 'he said "no"']], "quoted commas and quotes");
is(guessMapping(["Date", "Sterilised", "Latitude", "Longitude"]).notch, undefined, "a sterilised column is not taken for an ear notch");
ok(!/(^|,|\n)"?[=+@]/.test(toCsv([{ a: "=HYPERLINK(1)", b: "+1", c: "@x" }])), "a cell that starts a formula is made harmless");
is(parseCsv(toCsv(cleanRows(out))).rows.length, out.kept.length, "the clean file reads back"); ok(areaTable(rows).every((x) => x.simulated === true), "every exported area says it is simulated");
ok(ingest(d, parseCsv("Date,Lat,Lng\nnot a date,11,76\n2026-01-01,999,76\n"), { date: 0, lat: 1, lng: 2 } as never, cell).held.length === 2, "a bad date and a bad place are held");

{ const cols = Object.keys(areaTable(rows)[0]).filter((c) => !["area", "simulated", "km2"].includes(c)); ok(cols.length > 15 && cols.every((c) => /^(recorded|estimated)_/.test(c) || c === "survey_usable"), `every exported column says whether it was recorded or estimated: ${cols.filter((c) => !/^(recorded|estimated)_/.test(c))}`); }

/* Methods and answers */
ok(METHODS.every((m) => m.verdict.found && m.verdict.use && m.verdict.level in LEVELS), "every method has a validation status"); ok(/No method here has been validated in the field/.test(JSON.stringify(answerResearch("Has any method been validated?", d))), "asked about validation, says none");
is(ABSENT[0].id, "transmission", "the missing transmission model comes first");
ok(METHODS.every((m) => m.assumes.length && m.limits.length && GROUPS.some((g) => g.id === m.group)), "every method states assumptions and limits"); is(STUDIES.length, 6, "six proposed studies");
for (const q of QUESTIONS) { const a = answerResearch(q, d), x = JSON.stringify(a ?? ""); ok(a && x.length > 120, `answers: ${q}`); ok(!/NaN|undefined|Infinity|\[object/.test(x), `no broken value in: ${q}`); }
ok(/no .*transmission model|transmission model.*(not|no|does)/i.test(JSON.stringify(answerResearch("Is there a transmission model?", d))), "asked about transmission, says there is none");
ok(/simulated|invented/i.test(JSON.stringify(answerResearch("Is this real Coimbatore data?", d))), "asked whether it is real, says it is not");
console.log(`${passed} passed, ${failed} failed`); process.exit(failed ? 1 : 0);
