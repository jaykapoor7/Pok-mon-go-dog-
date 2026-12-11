"use client";

/* The Model Studio's run panel: one model, its sample input in a form,
   a Run button and the result drawn as a figure. Grids, point lists and
   series are pasted or typed as text, one row or point per line.

   Every input is kept as the text a person typed, so a half-typed number
   can sit in the form while the model's own validate() says what is wrong
   with it, beside the field, as it is typed. Run parses the form and calls
   runModel(), the same function Kaju and Chakra use; an input with errors
   does not run, and the reason is shown in place of the answer. The first
   answer is the model's own sample input, run on the page, and says so.
   Models that do not run in TypeScript are described instead: what they
   need, where they run, and the reason runModel() gives for not running
   them here. */

import { Fragment, useId, useMemo, useState } from "react";
import { Play, Plus, RotateCcw, X } from "lucide-react";
import { getModel, runModel } from "@/lib/models/registry";
import { RUNTIME_WORD, type Field, type Issue, type ModelSpec, type RunResult } from "@/lib/models/types";
import type { PopulationOut } from "@/lib/models/population";
import type { CoverageOut } from "@/lib/models/coverage";
import type { PlanOut } from "@/lib/models/planning";
import type { ReidOut } from "@/lib/models/reid";
import type { DensityIn, DensityOut, HotspotOut } from "@/lib/models/spatial";
import type { AbundanceOut, MeanIn, MeanOut, ProportionOut } from "@/lib/models/estimation";
import type { DbscanIn, DbscanOut, KmeansIn, KmeansOut } from "@/lib/models/clustering";
import type { ForecastIn, ForecastOut } from "@/lib/models/forecasting";
import type { AllocOut, LocateIn, LocateOut } from "@/lib/models/optimisation";
import { CoverageRows, coverageSentence, PlanView, planSentence, PopulationLine, populationSentence, ReidList, reidSentence } from "./outputs";
import {
  AbundanceLine, abundanceSentence, AllocationRows, allocationSentence, DbscanView, dbscanSentence, DensityMap, densitySentence, FacilityMap, locateSentence,
  ForecastChart, forecastSentence, HotspotMap, hotspotSentence, KmeansView, kmeansSentence, MeanView, meanSentence, ProportionRows, proportionSentence,
} from "./charts";
import "./studio.css";

/* ── the form: every value is text until Run ────────────────────────── */
type Cell = string;
type Row = Record<string, Cell>;
type Draft = Record<string, Cell | Row | Row[]>;
/** A field as the form draws it. `one` marks a table field that holds a single record (the sighting). */
type FormField = Field & { one?: boolean; word?: string; tri?: boolean };
/** Field types that are typed or pasted as lines of text. */
const PASTED = new Set(["matrix", "points", "series"]);

/* The sighting and the records nearby carry a place, and the records an id, a name and the days since
   they were last seen; the spec does not list those columns, so the form adds them (see the report). */
const PLACE: Field[] = [
  { key: "x", label: "Place x", type: "number", unit: "m", help: "Metres east on the area's grid." },
  { key: "y", label: "Place y", type: "number", unit: "m", help: "Metres south on the area's grid." },
];

function formOf(spec: ModelSpec): FormField[] {
  if (spec.id !== "reidentification-traits") {
    return spec.inputs.map((f) => (f.type === "table" ? { ...f, word: (f.columns?.[0]?.label ?? "row").toLowerCase() } : f));
  }
  // An unrecorded trait is a third answer for the sighting and the records; elsewhere a yes or no field is off unless set.
  const traits = (spec.inputs.find((f) => f.key === "sighting")?.columns ?? []).map((c) => (c.type === "boolean" ? { ...c, tri: true } : c));
  return spec.inputs.map((f): FormField => {
    if (f.key === "sighting") return { ...f, one: true, columns: [...traits, ...PLACE] };
    if (f.key === "candidates") {
      return { ...f, word: "record", columns: [
        { key: "id", label: "Record", type: "text" },
        { key: "name", label: "Name", type: "text" },
        ...traits,
        ...PLACE.map((p) => ({ ...p, help: undefined })),
        { key: "daysSince", label: "Days since seen", type: "count" },
      ] };
    }
    return f;
  });
}

function cellOf(f: Field, v: unknown): Cell {
  if (v === null || v === undefined) return f.type === "choice" && f.optional ? (f.choices?.[0] ?? "") : "";
  if (f.type === "boolean") return v ? "yes" : "no";
  if (f.type === "list" && Array.isArray(v)) return v.join(", ");
  if (f.type === "series" && Array.isArray(v)) return v.join(", ");
  if (f.type === "matrix" && Array.isArray(v)) return (v as number[][]).map((r) => r.join(" ")).join("\n");
  if (f.type === "points" && Array.isArray(v)) return (v as { x: number; y: number; weight?: number }[]).map((p) => `${p.x}, ${p.y}${p.weight === undefined ? "" : `, ${p.weight}`}`).join("\n");
  return String(v);
}

/** Numbers from pasted text. Commas, semicolons, tabs and spaces all separate values; anything else is reported. */
function numbers(text: string): { values: number[]; bad: string | null } {
  const parts = text.split(/[\s,;]+/).filter(Boolean);
  const values = parts.map(Number);
  const at = values.findIndex((v) => !Number.isFinite(v));
  return { values, bad: at < 0 ? null : parts[at] };
}

let rowSeq = 0;
const rowOf = (cols: Field[], v: Record<string, unknown> | undefined): Row =>
  Object.fromEntries([["__k", `r${++rowSeq}`], ...cols.map((c) => [c.key, cellOf(c, v?.[c.key])])]);

function toDraft(form: FormField[], value: Record<string, unknown> | null): Draft {
  const d: Draft = {};
  for (const f of form) {
    const v = value?.[f.key];
    if (f.type === "table" && f.one) d[f.key] = rowOf(f.columns ?? [], v as Record<string, unknown>);
    else if (f.type === "table") d[f.key] = ((v as Record<string, unknown>[]) ?? []).map((r) => rowOf(f.columns ?? [], r));
    else d[f.key] = cellOf(f, v);
  }
  return d;
}

const NUMERIC = new Set(["count", "number", "proportion"]);
const stripKeys = (d: Draft) => JSON.stringify(d, (k, v) => (k === "__k" ? undefined : v));

/** The form's text turned into the model's input, with any number that is not a number named. */
function parse(form: FormField[], draft: Draft): { input: Record<string, unknown>; issues: Issue[] } {
  const issues: Issue[] = [];
  const valueOf = (f: Field, s: Cell, path: string, who: string): unknown => {
    const t = s.trim();
    if (NUMERIC.has(f.type)) {
      if (t === "") {
        if (!f.optional) issues.push({ field: path, message: `${who}${f.label}: enter a number.`, severity: "error" });
        return undefined;
      }
      const n = Number(t);
      if (!Number.isFinite(n)) { issues.push({ field: path, message: `${who}${f.label}: "${t}" is not a number.`, severity: "error" }); return NaN; }
      if (f.type === "count" && !(Number.isInteger(n) && n >= 0)) issues.push({ field: path, message: `${who}${f.label}: a whole number, zero or more.`, severity: "error" });
      if ((f.min !== undefined && n < f.min) || (f.max !== undefined && n > f.max)) issues.push({ field: path, message: `${who}${f.label}: between ${f.min ?? 0} and ${f.max ?? 1}.`, severity: "error" });
      return n;
    }
    if (f.type === "series") {
      const { values, bad } = numbers(t);
      if (bad) issues.push({ field: path, message: `${f.label}: "${bad.slice(0, 20)}" is not a number.`, severity: "error" });
      return values;
    }
    if (f.type === "matrix" || f.type === "points") {
      const lines = t.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      if (!lines.length && f.optional) return undefined;
      const rows = lines.map((l, n) => {
        const { values, bad } = numbers(l);
        if (bad) issues.push({ field: path, message: `${f.label}, line ${n + 1}: "${bad.slice(0, 20)}" is not a number.`, severity: "error" });
        else if (f.type === "points" && (values.length < 2 || values.length > 3)) issues.push({ field: path, message: `${f.label}, line ${n + 1}: expected x, y and an optional weight.`, severity: "error" });
        return values;
      });
      return f.type === "matrix" ? rows : rows.map(([x, y, weight]) => (weight === undefined ? { x, y } : { x, y, weight }));
    }
    if (f.type === "boolean") return t === "yes" ? true : t === "no" ? false : (f as FormField).tri ? null : undefined;
    if (f.type === "list") return t.split(",").map((x) => x.trim().toLowerCase()).filter(Boolean);
    return t;
  };
  const recordOf = (cols: Field[], r: Row, base: string, who: string) => {
    const o: Record<string, unknown> = {};
    for (const c of cols) { const v = valueOf(c, r[c.key] ?? "", `${base}.${c.key}`, who); if (v !== undefined) o[c.key] = v; }
    return o;
  };
  const input: Record<string, unknown> = {};
  for (const f of form) {
    const d = draft[f.key];
    if (f.type === "table" && f.one) input[f.key] = recordOf(f.columns ?? [], d as Row, f.key, "Sighting, ");
    else if (f.type === "table") input[f.key] = (d as Row[]).map((r, i) => recordOf(f.columns ?? [], r, `${f.key}.${i}`, `Row ${i + 1}, `));
    else { const v = valueOf(f, d as Cell, f.key, ""); if (v !== undefined) input[f.key] = v; }
  }
  return { input, issues };
}

/** The model's own issues first, then the form's; one per field, errors before warnings. */
function check(spec: ModelSpec, form: FormField[], draft: Draft) {
  const { input, issues: own } = parse(form, draft);
  let said: Issue[] = [];
  try { said = spec.validate(input); } catch { said = [{ field: "", message: "The model could not read these inputs.", severity: "error" }]; }
  const all = [...said, ...own].sort((a, b) => (a.severity === b.severity ? 0 : a.severity === "error" ? -1 : 1));
  const byField = new Map<string, Issue>();
  for (const i of all) if (!byField.has(i.field)) byField.set(i.field, i);
  return { input, issues: all, byField };
}

type Done = { result: RunResult<unknown>; input: unknown; key: string; mine: boolean };

function attempt(spec: ModelSpec, form: FormField[], draft: Draft, mine: boolean): Done {
  const { input, issues } = check(spec, form, draft);
  const errors = issues.filter((i) => i.severity === "error");
  const key = stripKeys(draft);
  if (errors.length) return { result: { ok: false, reason: errors[0].message, issues }, input, key, mine };
  try {
    return { result: runModel(spec, input), input, key, mine };
  } catch (e) {
    return { result: { ok: false, reason: `${spec.name} stopped on these inputs: ${e instanceof Error ? e.message : "an unknown error"}.`, issues: [] }, input, key, mine };
  }
}

/* ── the answer, drawn ──────────────────────────────────────────────── */
function Answer({ id, o, input }: { id: string; o: unknown; input: unknown }) {
  switch (id) {
    case "hotspot-getis-ord": return <HotspotMap o={o as HotspotOut} />;
    case "kernel-density": return <DensityMap o={o as DensityOut} points={(input as DensityIn).points} />;
    case "proportion-interval": return <ProportionRows o={o as ProportionOut} />;
    case "abundance-capture-recapture": return <AbundanceLine o={o as AbundanceOut} />;
    case "mean-interval": return <MeanView o={o as MeanOut} values={(input as MeanIn).values} />;
    case "dbscan": return <DbscanView o={o as DbscanOut} points={(input as DbscanIn).points} />;
    case "kmeans-silhouette": return <KmeansView o={o as KmeansOut} points={(input as KmeansIn).points} />;
    case "holt-winters": return <ForecastChart o={o as ForecastOut} series={(input as ForecastIn).series} />;
    case "budget-allocation": return <AllocationRows o={o as AllocOut} />;
    case "facility-location-p-median": return <FacilityMap o={o as LocateOut} demand={(input as LocateIn).demand} candidates={(input as LocateIn).candidates} />;
    case "population-mark-resight": return <PopulationLine o={o as PopulationOut} />;
    case "vaccination-coverage": return <CoverageRows o={o as CoverageOut} />;
    case "intervention-planning": return <PlanView o={o as PlanOut} />;
    case "reidentification-traits": return <ReidList o={o as ReidOut} />;
    default: return null;
  }
}
function sentence(id: string, o: unknown) {
  switch (id) {
    case "hotspot-getis-ord": return hotspotSentence(o as HotspotOut);
    case "kernel-density": return densitySentence(o as DensityOut);
    case "proportion-interval": return proportionSentence(o as ProportionOut);
    case "abundance-capture-recapture": return abundanceSentence(o as AbundanceOut);
    case "mean-interval": return meanSentence(o as MeanOut);
    case "dbscan": return dbscanSentence(o as DbscanOut);
    case "kmeans-silhouette": return kmeansSentence(o as KmeansOut);
    case "holt-winters": return forecastSentence(o as ForecastOut);
    case "budget-allocation": return allocationSentence(o as AllocOut);
    case "facility-location-p-median": return locateSentence(o as LocateOut);
    case "population-mark-resight": return populationSentence(o as PopulationOut);
    case "vaccination-coverage": return coverageSentence(o as CoverageOut);
    case "intervention-planning": return planSentence(o as PlanOut);
    case "reidentification-traits": return reidSentence(o as ReidOut);
    default: return "";
  }
}

/* ── one field ──────────────────────────────────────────────────────── */
function hint(f: Field) {
  if (f.help) return f.help;
  if (f.type === "proportion") return f.min !== undefined ? `A share between ${f.min} and ${f.max}, such as ${f.key === "level" ? "0.95" : "0.8"}.` : "A share between 0 and 1, such as 0.8.";
  if (f.type === "list") return "Separate with commas.";
  return undefined;
}
const PLACEHOLDER: Record<string, string> = { level: "0.95", radius: "250", resamples: "2000", seed: "1", cells: "40", bandwidth: "Scott's rule", horizon: "One season", period: "0" };
const placeholderOf = (f: Field) => PLACEHOLDER[f.key];

function Control({ id, f, value, set, label, issue, describedBy, inCell = false }: {
  id?: string; f: Field; value: Cell; set: (v: Cell) => void; label?: string; issue?: Issue; describedBy?: string; inCell?: boolean;
}) {
  const common = {
    id, "aria-label": label, "aria-invalid": issue?.severity === "error" ? true : undefined, "aria-describedby": describedBy,
    className: `std-c${issue ? ` is-${issue.severity}` : ""}${inCell ? " is-cell" : ""}`,
  };
  if (f.type === "choice") {
    return <select {...common} value={value} onChange={(e) => set(e.target.value)}>{(f.choices ?? []).map((c) => <option key={c} value={c}>{c}</option>)}</select>;
  }
  if (f.type === "boolean" && !(f as FormField).tri) {
    return (
      <select {...common} value={value === "yes" ? "yes" : "no"} onChange={(e) => set(e.target.value)}>
        <option value="no">Off</option><option value="yes">On</option>
      </select>
    );
  }
  if (PASTED.has(f.type)) {
    const lines = value.split("\n").length;
    return <textarea {...common} className={`${common.className} is-paste${f.type === "series" ? " is-wrap" : ""}`} rows={f.type === "series" ? 5 : Math.max(4, Math.min(10, lines))} spellCheck={false} autoComplete="off" value={value} onChange={(e) => set(e.target.value)} />;
  }
  if (f.type === "boolean") {
    return (
      <select {...common} value={value} onChange={(e) => set(e.target.value)}>
        <option value="">Not recorded</option><option value="yes">Yes</option><option value="no">No</option>
      </select>
    );
  }
  const numeric = NUMERIC.has(f.type);
  return (
    <input {...common} type="text" inputMode={numeric ? "decimal" : undefined} autoComplete="off" spellCheck={false}
      value={value} placeholder={placeholderOf(f)} onChange={(e) => set(e.target.value)} data-num={numeric ? "" : undefined} />
  );
}

function Scalar({ f, value, set, issue }: { f: Field; value: Cell; set: (v: Cell) => void; issue?: Issue }) {
  const id = useId();
  const h = hint(f);
  const ids = [h ? `${id}-h` : "", issue ? `${id}-i` : ""].filter(Boolean).join(" ") || undefined;
  return (
    <div className="std-f">
      <label className="std-l" htmlFor={id}>{f.label}{f.optional ? <small>Optional</small> : null}</label>
      <div className="std-in">
        <Control id={id} f={f} value={value} set={set} issue={issue} describedBy={ids} />
        {f.unit ? <span className="std-unit" aria-hidden>{f.unit}</span> : null}
      </div>
      {h ? <p className="std-help" id={`${id}-h`}>{h}</p> : null}
      {issue ? <p className={`std-issue is-${issue.severity}`} id={`${id}-i`}>{issue.message}</p> : null}
    </div>
  );
}

function Table({ f, rows, set, byField }: { f: FormField; rows: Row[]; set: (r: Row[]) => void; byField: Map<string, Issue> }) {
  const id = useId();
  const cols = f.columns ?? [];
  const nameOf = (r: Row, i: number) => r.area || r.name || r[cols[0]?.key ?? ""] || `row ${i + 1}`;
  const whole = byField.get(f.key);
  const edit = (i: number, k: string, v: Cell) => set(rows.map((r, j) => (j === i ? { ...r, [k]: v } : r)));
  const add = () => set([...rows, rowOf(cols, f.word === "record" ? { id: `A-${2000 + rows.length}`, name: "New record", sex: "unknown", size: "unknown" } : cols[0]?.type === "text" ? { [cols[0].key]: `${cols[0].label} ${rows.length + 1}` } : undefined)]);
  return (
    <fieldset className="std-table">
      <legend className="std-l">{f.label}</legend>
      {whole ? <p className={`std-issue is-${whole.severity}`} id={`${id}-w`}>{whole.message}</p> : null}
      <div className="std-scroll" role="region" aria-label={`${f.label}, an editable table`} tabIndex={0}>
        <table>
          <thead>
            <tr>
              {cols.map((c) => <th key={c.key} scope="col">{c.label}{c.unit && !c.label.toLowerCase().includes(c.unit) ? <small> {c.unit}</small> : null}{c.optional ? <small> optional</small> : null}</th>)}
              <th scope="col"><span className="sy-vh">Remove</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => {
              const said = cols.map((c) => byField.get(`${f.key}.${i}.${c.key}`)).filter(Boolean) as Issue[];
              const iid = `${id}-r${i}`;
              return (
                <Fragment key={r.__k}>
                  <tr className={said.length ? "has-issue" : undefined}>
                    {cols.map((c) => {
                      const issue = byField.get(`${f.key}.${i}.${c.key}`);
                      return (
                        <td key={c.key} data-k={c.key}>
                          <Control f={c} value={r[c.key] ?? ""} set={(v) => edit(i, c.key, v)} label={`${c.label}, ${nameOf(r, i)}`} issue={issue} describedBy={issue ? iid : undefined} inCell />
                        </td>
                      );
                    })}
                    <td className="std-x">
                      <button type="button" className="std-icon" onClick={() => set(rows.filter((_, j) => j !== i))} aria-label={`Remove ${nameOf(r, i)}`}><X size={15} aria-hidden /></button>
                    </td>
                  </tr>
                  {said.length ? (
                    <tr className="std-row-issue"><td colSpan={cols.length + 1} id={iid}>{said.map((s) => <span key={s.field} className={`std-issue is-${s.severity}`}>{s.message}</span>)}</td></tr>
                  ) : null}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      <button type="button" className="std-add" onClick={add}><Plus size={15} aria-hidden />Add {f.word ?? "row"}</button>
    </fieldset>
  );
}

function OneRow({ f, row, set, byField }: { f: FormField; row: Row; set: (r: Row) => void; byField: Map<string, Issue> }) {
  return (
    <fieldset className="std-record">
      <legend className="std-l">{f.label}</legend>
      <div className="std-grid">
        {(f.columns ?? []).map((c) => (
          <Scalar key={c.key} f={c} value={row[c.key] ?? ""} set={(v) => set({ ...row, [c.key]: v })} issue={byField.get(`${f.key}.${c.key}`)} />
        ))}
      </div>
    </fieldset>
  );
}

/* ── the panel ──────────────────────────────────────────────────────── */
export function Run({ id }: { id: string }) {
  const spec = getModel(id)!;
  return spec.run ? <Runnable spec={spec} /> : <Described spec={spec} />;
}

function Runnable({ spec }: { spec: ModelSpec }) {
  const form = useMemo(() => formOf(spec), [spec]);
  const sample = useMemo(() => toDraft(form, spec.example as Record<string, unknown>), [form, spec]);
  const sampleKey = useMemo(() => stripKeys(sample), [sample]);
  const [draft, setDraft] = useState<Draft>(sample);
  const [done, setDone] = useState<Done>(() => attempt(spec, form, sample, false));
  const [say, setSay] = useState("");
  const [runs, setRuns] = useState(0);

  const { byField } = useMemo(() => check(spec, form, draft), [spec, form, draft]);
  const key = stripKeys(draft);
  const isSample = key === sampleKey;
  const stale = key !== done.key;
  const errors = [...byField.values()].filter((i) => i.severity === "error").length;
  const set = (k: string, v: Draft[string]) => setDraft((d) => ({ ...d, [k]: v }));

  const run = () => {
    const next = attempt(spec, form, draft, true);
    setDone(next);
    setRuns((n) => n + 1);
    setSay(next.result.ok ? `${spec.name} ran. ${sentence(spec.id, next.result.output)}` : `${spec.name} did not run. ${next.result.reason}`);
  };
  const reset = () => { setDraft(toDraft(form, spec.example as Record<string, unknown>)); };

  const r = done.result;
  const pasted = form.filter((f) => PASTED.has(f.type));
  const scalars = form.filter((f) => f.type !== "table" && !PASTED.has(f.type));
  const tables = form.filter((f) => f.type === "table");

  return (
    <div className="std-app">
      <div className="std-bar">
        <span className="std-dots" aria-hidden><i /><i /><i /></span>
        <span className="std-bar-name"><b>Model Studio</b><span>{spec.name}</span></span>
        <span className="std-bar-tags">
          <span className="std-ver">v{spec.versions.at(-1)?.version}</span>
          {isSample ? <span className="sy-st is-demo">Sample data</span> : null}
        </span>
      </div>
      <div className="std-body">
        <form className="std-form" aria-label={`Inputs to ${spec.name}`} onSubmit={(e) => { e.preventDefault(); run(); }} noValidate>
          <div className="std-form-h">
            <h2 className="std-h">Inputs</h2>
            <p className="std-note">{pasted.length ? "Edit the values or paste your own, then run the model again." : "Edit any value, then run the model again."} Inputs are processed in this page and are not sent to a server.</p>
          </div>
          {tables.map((f) => f.one
            ? <OneRow key={f.key} f={f} row={draft[f.key] as Row} set={(v) => set(f.key, v)} byField={byField} />
            : <Table key={f.key} f={f} rows={draft[f.key] as Row[]} set={(v) => set(f.key, v)} byField={byField} />)}
          {pasted.map((f) => <div className="std-paste" key={f.key}><Scalar f={f} value={draft[f.key] as Cell} set={(v) => set(f.key, v)} issue={byField.get(f.key)} /></div>)}
          {scalars.length ? (
            <div className="std-grid">
              {scalars.map((f) => <Scalar key={f.key} f={f} value={draft[f.key] as Cell} set={(v) => set(f.key, v)} issue={byField.get(f.key)} />)}
            </div>
          ) : null}
          <div className="std-acts">
            <button type="submit" className="sy-btn is-ink std-go"><Play size={15} aria-hidden />Run</button>
            {isSample ? null : <button type="button" className="sy-btn is-line" onClick={reset}><RotateCcw size={15} aria-hidden />Back to sample data</button>}
            <span className="std-count" aria-hidden>{errors ? `${errors} ${errors === 1 ? "input needs" : "inputs need"} attention` : stale ? "Inputs changed" : ""}</span>
          </div>
        </form>

        <section className={`std-out${stale ? " is-stale" : ""}`} aria-labelledby={`std-out-${spec.id}`}>
          <div className="std-form-h">
            <h2 className="std-h" id={`std-out-${spec.id}`}>Result</h2>
            <p className="std-note">
              {r.ok ? <>Version {r.version}{done.mine ? `, computed in ${r.ms < 1 ? "under 1" : Math.round(r.ms)} ms` : ""} on {done.key === sampleKey ? "the sample data" : "the inputs entered"}.</> : "The model did not run on these inputs."}
              {stale ? <b className="std-stale"> The inputs have changed since; run again to update.</b> : null}
            </p>
          </div>
          {r.ok ? (
            <div className="std-answer" key={runs}>
              <Answer id={spec.id} o={r.output} input={done.input} />
              {r.warnings.length ? (
                <ul className="std-warn" aria-label="Warnings that travel with this result">
                  {r.warnings.map((w) => <li key={w.field + w.message}>{w.message}</li>)}
                </ul>
              ) : null}
            </div>
          ) : (
            <div className="std-fail" role="note">{r.reason}</div>
          )}
          <p className="sy-vh" aria-live="polite">{say}</p>
        </section>
      </div>
    </div>
  );
}

/** A model that does not run here: what it needs, where it runs, and why not here. */
function Described({ spec }: { spec: ModelSpec }) {
  let reason = "";
  try { const r = runModel(spec, spec.example); reason = r.ok ? "" : r.reason; } catch { reason = `${spec.name} cannot run here.`; }
  const rt = spec.runtime;
  const where = rt.kind === "service" ? `${rt.name}: ${rt.where}.` : rt.kind === "python" || rt.kind === "r" ? `${RUNTIME_WORD[rt.kind]}, through the model runner. Code: ${rt.entry}.` : rt.kind === "container" ? `A container, ${rt.image}.` : RUNTIME_WORD[rt.kind];
  return (
    <div className="std-app is-described">
      <div className="std-bar">
        <span className="std-dots" aria-hidden><i /><i /><i /></span>
        <span className="std-bar-name"><b>Model Studio</b><span>{spec.name}</span></span>
        <span className="std-bar-tags">
          {spec.versions.length ? <span className="std-ver">{spec.versions.at(-1)?.version}</span> : null}
        </span>
      </div>
      <div className="std-body">
        <div className="std-form">
          <div className="std-form-h"><h2 className="std-h">What it needs</h2></div>
          <ul className="std-needs">
            {spec.inputs.map((f) => <li key={f.key}><b>{f.label}</b><span>{f.help ?? (f.type === "count" ? "A whole number." : f.type === "text" ? "Text." : "")}</span></li>)}
          </ul>
          <div className="std-form-h"><h2 className="std-h">What it returns</h2></div>
          <ul className="std-needs">
            {spec.outputs.map((f) => <li key={f.key}><b>{f.label}</b></li>)}
          </ul>
        </div>
        <section className="std-out" aria-labelledby={`std-out-${spec.id}`}>
          <div className="std-form-h"><h2 className="std-h" id={`std-out-${spec.id}`}>Where it runs</h2></div>
          <p className="std-where">{where}</p>
          <div className="std-fail" role="note">{reason}</div>
        </section>
      </div>
    </div>
  );
}
