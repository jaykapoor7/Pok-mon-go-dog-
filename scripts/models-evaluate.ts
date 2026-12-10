/* Evaluates every runnable model in the Model Library by simulation and
   writes src/lib/models/evaluations.json. Seeded, so it reproduces exactly:
     node --import tsx scripts/models-evaluate.ts
   Every metric says what it was measured on. None of these are field
   results; they show the method behaves as stated when its assumptions hold. */
import { writeFileSync } from "node:fs";
import { binomial, rng } from "../src/lib/models/stats";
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

writeFileSync(new URL("../src/lib/models/evaluations.json", import.meta.url), JSON.stringify(out, null, 2) + "\n");
for (const [id, e] of Object.entries(out)) console.log(id, e.metrics.map((m) => `${m.name}: ${m.value}${m.unit ?? ""}`).join(" | "));
