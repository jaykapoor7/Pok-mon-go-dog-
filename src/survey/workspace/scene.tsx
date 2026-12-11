/* The canine sample, laid on the painted city.

   The sample's twenty wards are set out on the painting as round areas,
   in the same rows and columns the explorer's map uses, over the city's
   streets. Every shade, outline and dot below is computed from the
   sample's rows or from a model run on them, never typed in. The
   painting is illustrative: the wards are placed on it, not surveyed. */

import { DATASETS, NO_FILTERS, applyFilters, groupBy, type AreaDef } from "../explorer/data";
import { projector, ring, type Pt } from "../geo";
import { Cell, Dot, Ring, man, type Tone } from "../platform/pf-marks";
import { coverageSpec, deriveCoverage, planSpec, runCoverage, runPlan } from "./fit";
import { bind, defaultEntity } from "./schema";
import { PLAN_DEFAULT } from "./state";

export const WORLD = man("world");
const P = projector(WORLD);
const R = 11;
const ORIGIN: Pt = [26, -144];
const { rx: RX, ry: RY } = ring(WORLD, R * 0.94);

const RAW = DATASETS.find((d) => d.id === "canine") ?? DATASETS[0];
export const CANINE_E = defaultEntity(RAW);
export const CANINE = bind(RAW, CANINE_E);
const VAX = CANINE.measures.find((m) => m.id === "vax") ?? CANINE.measures[0];

/** Where a ward sits on the painting: the explorer's hex rows, on the city's ground. */
export const wardAt = (a: AreaDef): Pt => P(ORIGIN[0] + a.col * 2 * R + (a.row % 2 ? R : 0), ORIGIN[1] + a.row * R * Math.sqrt(3));

export type Lv = 1 | 2 | 3;
export const LEVELS: [string, Lv][] = [["60% and above", 3], ["50 to 59%", 2], ["Below 50%", 1]];
const levelOf = (v: number | null): Lv => (v == null ? 1 : v >= 60 ? 3 : v >= 50 ? 2 : 1);

/** The vaccinated share in each ward, from every row of the sample. */
export const WARDS = (() => {
  const g = new Map(groupBy(CANINE.rows, "_a", VAX, CANINE.areas.map((a) => a.id)).map((x) => [x.key, x]));
  return CANINE.areas.map((a) => ({ a, c: wardAt(a), v: g.get(a.id)?.v ?? null, n: g.get(a.id)?.n ?? 0 }));
})();
const ranked = WARDS.filter((w) => w.v != null).sort((p, q) => p.v! - q.v!);
export const LOWEST = ranked[0];
export const HIGHEST = ranked[ranked.length - 1];

/** The coverage model, run once on the sample; and the plan on its result. */
export const COVERAGE = (() => {
  const d = deriveCoverage(CANINE, CANINE_E, applyFilters(CANINE, NO_FILTERS, { area: true }));
  return d ? runCoverage(d) : null;
})();
export const PLAN = COVERAGE?.ok ? runPlan(COVERAGE.output, PLAN_DEFAULT) : null;
export const COVERAGE_NAME = `${coverageSpec().name} ${coverageSpec().versions.at(-1)?.version ?? ""}`.trim();
export const PLAN_NAME = `${planSpec().name} ${planSpec().versions.at(-1)?.version ?? ""}`.trim();

const VERDICT: Record<string, Tone> = { reached: "ok", uncertain: "mute", "not-reached": "flame" };

/* ── layers ──────────────────────────────────────────────────────────── */
export function WardCells({ quiet = false }: { quiet?: boolean }) {
  return <>{WARDS.map((w, k) => <Cell key={w.a.id} c={w.c} rx={RX} ry={RY} level={quiet ? 0 : levelOf(w.v)} i={k} />)}</>;
}
export function WardVerdicts() {
  if (!COVERAGE?.ok) return null;
  const by = new Map(COVERAGE.output.rows.map((r) => [r.area, r.verdict]));
  return <>{WARDS.map((w, k) => <Ring key={w.a.id} c={w.c} r={RX * 0.72} k={RY / RX} tone={VERDICT[by.get(w.a.id) ?? "uncertain"]} fill i={k} />)}</>;
}
export function WardPlan() {
  if (!PLAN?.ok) return null;
  const days = new Map(PLAN.output.rows.map((r) => [r.area, r.teamDays]));
  return <>{WARDS.filter((w) => (days.get(w.a.id) ?? 0) > 0).map((w, k) => <Dot key={w.a.id} c={w.c} r={16} tone="ink" n={days.get(w.a.id)} i={k} />)}</>;
}

/** The painted dogs, each an entity with an identifier. */
export function Animals() {
  return <>{WORLD.animals.filter((a) => a.kind === "dog").map((a, k) => <Ring key={a.id} c={a.base} r={30} tone="pf" i={k} />)}</>;
}
