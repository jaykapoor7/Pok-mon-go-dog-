/* ════════════════════════════════════════════════════════════════════
   Which models this dataset can feed, and the inputs it gives them.

   Every model in the library declares its inputs. Here each is read
   against the columns in front of us: a model either runs, with the
   input derived from the rows and the derivation stated line by line,
   or it says which columns it would need. Nothing is filled in to make a
   model run. The one number the rows cannot give, how many animals live
   in each area, is the visitor's own estimate and is labelled as such.
   ════════════════════════════════════════════════════════════════════ */

import { MODELS, getModel, runModel } from "@/lib/models/registry";
import type { ModelSpec, RunResult } from "@/lib/models/types";
import type { CoverageIn, CoverageOut } from "@/lib/models/coverage";
import type { PlanIn, PlanOut } from "@/lib/models/planning";
import { distinct, int, type Dataset, type Row } from "../explorer/data";
import type { EntityDef, PlanParams } from "./state";

export const COVERAGE_ID = "vaccination-coverage";
export const PLAN_ID = "intervention-planning";
export const coverageSpec = () => getModel(COVERAGE_ID) as ModelSpec<CoverageIn, CoverageOut>;
export const planSpec = () => getModel(PLAN_ID) as ModelSpec<PlanIn, PlanOut>;
export const versionOf = (spec: Pick<ModelSpec, "versions">) => spec.versions.at(-1)?.version ?? "unversioned";

/* ── a column that says whether each animal was vaccinated ─────────────── */
const YES = /^(vaccinated|yes|y|true|1|marked|immuni[sz]ed|done)\b/i;
const NO = /^(not\b|un|no\b|n$|false$|0$|none\b)/i;
const ABOUT = /vacc|immuni|mark|jab|dose/i;

export type VaxColumn = { key: string; label: string; yes: string[]; no: string[] };

export function vaxColumn(ds: Dataset): VaxColumn | null {
  for (const f of ds.fields) {
    if (f.type !== "category" && f.type !== "text") continue;
    const vals = distinct(ds.rows, f.key);
    if (vals.length < 2 || vals.length > 8) continue;
    const yes = vals.filter((v) => YES.test(v.trim()) && !NO.test(v.trim()));
    const no = vals.filter((v) => NO.test(v.trim()));
    if (yes.length && no.length && (ABOUT.test(f.key) || ABOUT.test(f.label) || vals.some((v) => ABOUT.test(v)))) return { key: f.key, label: f.label, yes, no };
  }
  return null;
}

export type Derived = { input: CoverageIn; vc: VaxColumn; how: [string, string][]; seen: number; skipped: number };

/**
 * Animals seen and marked in each area. With an identifier chosen, an animal counts once per area,
 * and as marked if any of its rows says it was vaccinated.
 */
export function deriveCoverage(ds: Dataset, e: EntityDef, rows: Row[]): Derived | null {
  const vc = vaxColumn(ds);
  if (!vc || !ds.areaField || !ds.areas.length) return null;
  const seen = new Map<string, Set<string>>(), marked = new Map<string, Set<string>>();
  let skipped = 0;
  rows.forEach((r, i) => {
    const v = r[vc.key];
    if (!r._a || v == null || v === "") { skipped++; return; }
    const who = e.id && r[e.id] != null && r[e.id] !== "" ? String(r[e.id]) : `#${i}`;
    if (!seen.has(r._a)) { seen.set(r._a, new Set()); marked.set(r._a, new Set()); }
    seen.get(r._a)!.add(who);
    if (vc.yes.includes(String(v))) marked.get(r._a)!.add(who);
  });
  const areas = ds.areas.filter((a) => seen.get(a.id)?.size).map((a) => ({ area: a.id, seen: seen.get(a.id)!.size, marked: marked.get(a.id)!.size }));
  if (!areas.length) return null;
  const total = areas.reduce((s, a) => s + a.seen, 0);
  const one = e.name.toLowerCase();
  return {
    input: { areas }, vc, seen: total, skipped,
    how: [
      ["Areas", `${areas.length} ${areas.length === 1 ? ds.noun : ds.nouns}, from ${ds.fields.find((f) => f.key === ds.areaField)?.label ?? "the place column"}`],
      ["Seen", e.id ? `Each ${one} counted once in each ${ds.noun}, by ${ds.fields.find((f) => f.key === e.id)?.label ?? e.id}: ${int(total)} in all` : `Each row counted as one animal seen: ${int(total)} in all`],
      ["Marked", `${vc.label} is ${vc.yes.join(" or ")}`],
    ],
  };
}

export function runCoverage(d: Derived): RunResult<CoverageOut> {
  return runModel(coverageSpec(), d.input);
}

export function planInputs(cov: CoverageOut, p: PlanParams): PlanIn {
  return { teams: p.teams, days: p.days, perTeamDay: p.per, target: cov.target, areas: cov.rows.map((r) => ({ area: r.area, population: p.pop, coverage: r.coverage })) };
}
export function runPlan(cov: CoverageOut, p: PlanParams): RunResult<PlanOut> {
  return runModel(planSpec(), planInputs(cov, p));
}

/* ── what each model in the library makes of this dataset ──────────────── */

export type Fit = { spec: ModelSpec; state: "ready" | "needs" | "elsewhere" | "planned"; line: string };

const has = (ds: Dataset, re: RegExp) => ds.fields.find((f) => re.test(f.key) || re.test(f.label));

export function fits(ds: Dataset, e: EntityDef): Fit[] {
  const vc = vaxColumn(ds);
  const place = !!ds.areaField && ds.areas.length > 0;
  return MODELS.map((spec): Fit => {
    if (spec.stage === "planned") return { spec, state: "planned", line: "Described, not built yet." };
    if (!spec.run) return { spec, state: "elsewhere", line: "Runs inside signed-in workspaces, on an organisation's own photos." };
    switch (spec.id) {
      case COVERAGE_ID:
        if (vc && place) return { spec, state: "ready", line: `Runs on this dataset: ${e.name.toLowerCase()}s seen and marked in each ${ds.noun}, from ${vc.label} and ${ds.fields.find((f) => f.key === ds.areaField)?.label ?? "the place"}.` };
        return { spec, state: "needs", line: `Needs ${place ? "" : "a place column and "}a column saying whether each animal seen was vaccinated, such as Vaccinated or Not vaccinated.` };
      case PLAN_ID:
        if (vc && place) return { spec, state: "ready", line: `Runs on the coverage result, with your estimate of how many animals live in each ${ds.noun}.` };
        return { spec, state: "needs", line: "Needs coverage in each area first, so the same columns as Vaccination coverage." };
      case "population-mark-resight":
        return { spec, state: "needs", line: "Needs, for each area, how many animals carried a mark before a sighting survey, how many the survey saw, and how many of those were marked. No column here records a survey of marked animals." };
      case "reidentification-traits": {
        const want: [string, RegExp][] = [["sex", /^sex$|gender/i], ["size", /size/i], ["colours", /colou?r/i], ["ear notch", /notch|(^|[\s_-])ear([\s_-]|$)/i], ["location", /^(lat|latitude|x)$|^(lng|lon|longitude|y)$/i]];
        const got = want.filter(([, re]) => has(ds, re)).map(([w]) => w);
        const miss = want.filter(([w]) => !got.includes(w)).map(([w]) => w);
        return { spec, state: "needs", line: miss.length ? `Needs one row per animal with sex, size, colours, ear notch and location.${got.length ? ` This dataset has ${got.join(" and ")}; it lacks ${miss.join(", ")}.` : ""}` : "Compares one new sighting with the animals on record. Open it in the model library to try a sighting." };
      }
      default:
        return { spec, state: "needs", line: "Its inputs are not in this dataset's columns." };
    }
  });
}
