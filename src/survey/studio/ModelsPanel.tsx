"use client";

/* ════════════════════════════════════════════════════════════════════
   Models. The list is the Model Library's registry, read as it stands:
   a model added to the registry appears here with a form built from its
   spec. Each input is typed in, or taken from a dataset: a single value
   as an aggregate of a column, a table as rows with columns mapped to
   the model's fields. Every run is kept with its inputs.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useState } from "react";
import { History, Pin, Play, Plus, Trash2 } from "lucide-react";
import { MODELS, getModel, runModel } from "@/lib/models/registry";
import { KIND_WORD, type Field as MField, type ModelSpec } from "@/lib/models/types";
import { aggregate, fmtNum, objects } from "./data";
import { AGG_WORD, isNumeric, now, uid, type Agg, type Loaded, type ModelRun } from "./model";
import { ResultView } from "./ResultView";
import { Btn, Empty, Note, Select, ago } from "./ui";
import type { Studio } from "./useStudio";

const NUMERIC: MField["type"][] = ["count", "number", "proportion"];
const numeric = (f: MField) => NUMERIC.includes(f.type);
const isRecord = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);

type Scalar = { mode: "value"; text: string } | { mode: "data"; datasetId: string; column: string; agg: Agg };
type Table =
  | { mode: "rows"; rows: Record<string, string>[]; extra: Record<string, unknown>[] }
  | { mode: "data"; datasetId: string; map: Record<string, string> }
  | { mode: "json"; text: string };
/** A series, a matrix or a list of points: typed as text, or read from a dataset's columns. */
type Shaped = { mode: "text"; text: string } | { mode: "cols"; datasetId: string; cols: Record<string, string> };
type Bind = Scalar | Table | Shaped;
const SHAPED: MField["type"][] = ["series", "matrix", "points"];
const shaped = (f: MField) => SHAPED.includes(f.type);
const numsOf = (line: string) => line.split(/[\s,;]+/).filter(Boolean).map(Number);

function shapedText(f: MField, v: unknown): string {
  if (!Array.isArray(v)) return "";
  if (f.type === "series") return v.join(", ");
  if (f.type === "matrix") return v.map((r) => (Array.isArray(r) ? r.join(" ") : String(r))).join("\n");
  return v.map((p) => (isRecord(p) ? [p.x, p.y, ...(p.weight == null ? [] : [p.weight])].join(", ") : "")).join("\n");
}
/** Typed text as the field's shape, or a message saying which line cannot be read. */
function parseShaped(f: MField, text: string): { ok: true; value: unknown } | { ok: false; message: string } {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean);
  if (f.type === "series") {
    const v = numsOf(text.replace(/\n/g, " "));
    return v.some(Number.isNaN) ? { ok: false, message: `${f.label} holds something that is not a number.` } : { ok: true, value: v };
  }
  const rows = lines.map(numsOf);
  const bad = rows.findIndex((r) => r.some(Number.isNaN) || (f.type === "points" && r.length < 2));
  if (bad >= 0) return { ok: false, message: `${f.label}, line ${bad + 1}: ${f.type === "points" ? "write x, y and an optional weight" : "every value must be a number"}.` };
  return { ok: true, value: f.type === "matrix" ? rows : rows.map(([x, y, weight]) => (weight === undefined ? { x, y } : { x, y, weight })) };
}
type Form = Record<string, Bind>;

const asText = (v: unknown): string => (v == null ? "" : Array.isArray(v) ? v.join(", ") : String(v));

/** The form a model opens with: its own example, so the first run shows the model working. */
function startForm(spec: ModelSpec): Form {
  const ex = isRecord(spec.example) ? spec.example : {};
  const form: Form = {};
  for (const f of spec.inputs) {
    const v = ex[f.key];
    if (shaped(f)) { form[f.key] = { mode: "text", text: shapedText(f, v) }; continue; }
    if (f.type !== "table") { form[f.key] = { mode: "value", text: asText(v) }; continue; }
    const list = Array.isArray(v) ? v : isRecord(v) ? [v] : [];
    if (!f.columns) { form[f.key] = { mode: "json", text: v === undefined ? "[]" : JSON.stringify(v, null, 1) }; continue; }
    const keys = new Set(f.columns.map((c) => c.key));
    form[f.key] = {
      mode: "rows",
      rows: list.map((r) => Object.fromEntries(f.columns!.map((c) => [c.key, asText(isRecord(r) ? r[c.key] : undefined)]))),
      extra: list.map((r) => (isRecord(r) ? Object.fromEntries(Object.entries(r).filter(([k]) => !keys.has(k))) : {})),
    };
  }
  return form;
}

/** A typed value as the field's type. Undefined means nothing was given. */
function coerce(f: MField, text: string): unknown {
  const t = text.trim();
  if (f.type === "boolean") return t === "" ? null : /^(true|yes|1)$/i.test(t);
  if (t === "") return undefined;
  if (numeric(f)) { const n = Number(t.replace(/,/g, "")); return Number.isFinite(n) ? n : NaN; }
  if (f.type === "list") return t.split(",").map((s) => s.trim()).filter(Boolean);
  return t;
}

type Resolved = { ok: true; input: Record<string, unknown>; sources: string[] } | { ok: false; message: string };

function resolve(spec: ModelSpec, form: Form, datasets: Loaded[]): Resolved {
  const input: Record<string, unknown> = {};
  const sources: string[] = [];
  const ex = isRecord(spec.example) ? spec.example : {};
  const byId = (id: string) => datasets.find((d) => d.meta.id === id);
  for (const f of spec.inputs) {
    const b = form[f.key];
    if (!b) continue;
    if (b.mode === "text") {
      if (!b.text.trim()) { if (!f.optional) return { ok: false, message: `Enter ${f.label.toLowerCase()}.` }; continue; }
      const r = parseShaped(f, b.text);
      if (!r.ok) return r;
      input[f.key] = r.value;
    } else if (b.mode === "cols") {
      const ds = byId(b.datasetId);
      if (!ds) return { ok: false, message: `Choose a dataset for ${f.label.toLowerCase()}.` };
      const objs = objects(ds);
      const n = (o: Record<string, unknown>, k: string) => (typeof o[k] === "number" ? (o[k] as number) : null);
      if (f.type === "series") {
        if (!b.cols.value) return { ok: false, message: `${f.label}: choose a number column.` };
        input[f.key] = objs.map((o) => n(o, b.cols.value)).filter((v): v is number => v != null);
      } else if (f.type === "points") {
        if (!b.cols.x || !b.cols.y) return { ok: false, message: `${f.label}: choose the x and y columns.` };
        input[f.key] = objs.map((o) => ({ x: n(o, b.cols.x), y: n(o, b.cols.y), ...(b.cols.weight ? { weight: n(o, b.cols.weight) ?? 0 } : null) })).filter((p) => p.x != null && p.y != null);
      } else {
        const keys = ds.meta.columns.filter((c) => c.type === "number").map((c) => c.key);
        if (!keys.length) return { ok: false, message: `${f.label}: ${ds.meta.name} has no number columns.` };
        input[f.key] = objs.map((o) => keys.map((k) => n(o, k) ?? 0));
      }
      sources.push(`${f.label}: ${(input[f.key] as unknown[]).length} rows of ${ds.meta.name}`);
    } else if (b.mode === "value") {
      const v = coerce(f, b.text);
      if (typeof v === "number" && Number.isNaN(v)) return { ok: false, message: `${f.label} needs a number.` };
      if (v === undefined) { if (!f.optional) return { ok: false, message: `Enter ${f.label.toLowerCase()}.` }; continue; }
      input[f.key] = v;
    } else if (b.mode === "data" && f.type !== "table") {
      const ds = byId(b.datasetId);
      if (!ds) return { ok: false, message: `Choose a dataset for ${f.label.toLowerCase()}.` };
      const s = b as Extract<Scalar, { mode: "data" }>;
      const v = aggregate(ds, s.column || null, s.agg);
      if (v == null) return { ok: false, message: `${f.label}: that column of ${ds.meta.name} has no numbers.` };
      input[f.key] = f.type === "count" ? Math.round(v) : v;
      sources.push(`${f.label}: ${AGG_WORD[s.agg].toLowerCase()}${s.agg === "count" ? "" : ` of ${s.column}`} in ${ds.meta.name}`);
    } else if (b.mode === "rows") {
      const single = isRecord(ex[f.key]);
      const rows: Record<string, unknown>[] = [];
      for (let i = 0; i < b.rows.length; i++) {
        const o: Record<string, unknown> = { ...b.extra[i] };
        for (const c of f.columns ?? []) {
          const v = coerce(c, b.rows[i][c.key] ?? "");
          if (typeof v === "number" && Number.isNaN(v)) return { ok: false, message: `${f.label}, row ${i + 1}: ${c.label} needs a number.` };
          if (v === undefined) { if (!c.optional) return { ok: false, message: `${f.label}, row ${i + 1}: enter ${c.label.toLowerCase()}.` }; continue; }
          o[c.key] = v;
        }
        rows.push(o);
      }
      if (!rows.length && !f.optional) return { ok: false, message: `${f.label} needs at least one row.` };
      input[f.key] = single ? rows[0] : rows;
    } else if (b.mode === "json") {
      try { input[f.key] = JSON.parse(b.text); } catch { return { ok: false, message: `${f.label} is not valid JSON.` }; }
    } else if (b.mode === "data") {
      const t = b as Extract<Table, { mode: "data" }>;
      const ds = byId(t.datasetId);
      if (!ds) return { ok: false, message: `Choose a dataset for ${f.label.toLowerCase()}.` };
      const objs = objects(ds);
      if (!f.columns) { input[f.key] = objs; sources.push(`${f.label}: ${objs.length} rows of ${ds.meta.name}`); continue; }
      for (const c of f.columns) if (!c.optional && !t.map[c.key]) return { ok: false, message: `${f.label}: choose the column that holds ${c.label.toLowerCase()}.` };
      const rows = objs.map((o) => {
        const r: Record<string, unknown> = {};
        for (const c of f.columns!) {
          const k = t.map[c.key];
          if (!k) continue;
          const v = o[k];
          if (v == null) { if (c.type === "boolean") r[c.key] = null; continue; }
          r[c.key] = numeric(c) ? (typeof v === "number" ? (c.type === "count" ? Math.round(v) : v) : Number(v)) : c.type === "list" ? String(v).split(/[,;]/).map((s) => s.trim()).filter(Boolean) : c.type === "boolean" ? /^(true|yes|1)$/i.test(String(v)) : String(v);
        }
        return r;
      });
      input[f.key] = isRecord(ex[f.key]) ? rows[0] : rows;
      sources.push(`${f.label}: ${rows.length} ${rows.length === 1 ? "row" : "rows"} of ${ds.meta.name}`);
    }
  }
  return { ok: true, input, sources };
}

/** The dataset column most likely to hold a model field: the same name first, then the same label. */
function guess(c: MField, ds: Loaded): string {
  const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
  const fits = ds.meta.columns.filter((col) => !numeric(c) || isNumeric(col.type));
  return (fits.find((col) => norm(col.key) === norm(c.key)) ?? fits.find((col) => norm(col.label) === norm(c.label)) ?? fits.find((col) => norm(col.key).includes(norm(c.key)) || norm(c.key).includes(norm(col.key))))?.key ?? "";
}

const hintOf = (f: MField) => [f.type === "proportion" ? `A share from ${f.min ?? 0} to ${f.max ?? 1}` : f.unit ? `In ${f.unit}` : "", f.type === "list" ? "Separate values with commas" : "", f.optional ? "Optional" : "", f.help ?? ""].filter(Boolean).join(". ");

function Input({ f, value, onChange, id, label }: { f: MField; value: string; onChange: (v: string) => void; id?: string; label?: string }) {
  if (f.type === "choice" && f.choices) return <Select id={id} label={label} value={value} onChange={onChange} options={[...(f.optional || !f.choices.includes(value) ? [{ value: "", label: "Not set" }] : []), ...f.choices.map((c) => ({ value: c, label: c }))]} />;
  if (f.type === "boolean") return <Select id={id} label={label} value={/^(true|yes|1)$/i.test(value) ? "true" : value === "" ? "" : "false"} onChange={onChange} options={[{ value: "", label: "Not known" }, { value: "true", label: "Yes" }, { value: "false", label: "No" }]} />;
  return <input id={id} aria-label={label} className="st-input" value={value} inputMode={numeric(f) ? "decimal" : undefined} type={f.type === "date" ? "date" : "text"} onChange={(e) => onChange(e.target.value)} />;
}

function ScalarField({ f, bind, set, datasets }: { f: MField; bind: Scalar; set: (b: Bind) => void; datasets: Loaded[] }) {
  const id = `mf-${f.key}`;
  const canData = numeric(f) && datasets.length > 0;
  const ds = bind.mode === "data" ? datasets.find((d) => d.meta.id === bind.datasetId) : undefined;
  const nums = ds ? ds.meta.columns.filter((c) => isNumeric(c.type)) : [];
  const value = ds && bind.mode === "data" ? aggregate(ds, bind.column || null, bind.agg) : null;
  return (
    <div className="st-mf">
      <label htmlFor={id}>{f.label}</label>
      <div className="st-mf-row">
        {bind.mode === "value" ? <Input f={f} id={id} value={bind.text} onChange={(text) => set({ mode: "value", text })} /> : (
          <>
            <Select id={id} value={bind.agg} onChange={(agg) => set({ ...bind, agg: agg as Agg, column: agg === "count" ? "" : bind.column || nums[0]?.key || "" })} options={(["count", "distinct", "sum", "mean", "min", "max"] as Agg[]).map((a) => ({ value: a, label: AGG_WORD[a], disabled: a !== "count" && a !== "distinct" && !nums.length }))} />
            {bind.agg !== "count" ? <Select label={`Column for ${f.label}`} value={bind.column} onChange={(column) => set({ ...bind, column })} options={(bind.agg === "distinct" ? ds?.meta.columns ?? [] : nums).map((c) => ({ value: c.key, label: c.label }))} /> : null}
          </>
        )}
        {canData ? <Select label={`Where ${f.label} comes from`} value={bind.mode === "value" ? "" : bind.datasetId} onChange={(v) => set(v ? { mode: "data", datasetId: v, column: "", agg: "count" } : { mode: "value", text: "" })} options={[{ value: "", label: "Typed" }, ...datasets.map((d) => ({ value: d.meta.id, label: `From ${d.meta.name}` }))]} /> : null}
      </div>
      <p>{bind.mode === "data" ? `Gives ${value == null ? "no value" : fmtNum(f.type === "count" ? Math.round(value) : value)}. ` : ""}{hintOf(f)}</p>
    </div>
  );
}

function ShapedField({ f, bind, set, datasets }: { f: MField; bind: Shaped; set: (b: Bind) => void; datasets: Loaded[] }) {
  const id = `mf-${f.key}`;
  const usable = datasets.filter((d) => d.meta.columns.some((c) => isNumeric(c.type)));
  const ds = bind.mode === "cols" ? datasets.find((d) => d.meta.id === bind.datasetId) : undefined;
  const nums = ds?.meta.columns.filter((c) => isNumeric(c.type)) ?? [];
  const pick = (v: string) => {
    const d = datasets.find((x) => x.meta.id === v);
    if (!d) { set({ mode: "text", text: "" }); return; }
    const ns = d.meta.columns.filter((c) => isNumeric(c.type));
    const lon = ns.find((c) => c.type === "lon"), lat = ns.find((c) => c.type === "lat");
    set({ mode: "cols", datasetId: v, cols: f.type === "series" ? { value: ns.find((c) => c.type === "number")?.key ?? "" } : f.type === "points" ? { x: (lon ?? ns[0])?.key ?? "", y: (lat ?? ns[1])?.key ?? "", weight: "" } : {} });
  };
  const parts = f.type === "series" ? [["value", "Values", false]] as const : f.type === "points" ? [["x", "x", false], ["y", "y", false], ["weight", "Weight", true]] as const : [];
  const lines = bind.mode === "text" ? bind.text.split("\n").length : 0;
  return (
    <div className="st-mf">
      <label htmlFor={id}>{f.label}</label>
      {usable.length ? <div className="st-mf-row"><Select label={`Where ${f.label} comes from`} value={bind.mode === "cols" ? bind.datasetId : ""} onChange={pick} options={[{ value: "", label: "Typed" }, ...usable.map((d) => ({ value: d.meta.id, label: `From ${d.meta.name}` }))]} />{ds ? <span className="st-mf-n">{ds.rows.length.toLocaleString("en-GB")} rows{f.type === "matrix" ? `, ${nums.filter((c) => c.type === "number").length} number columns as the grid` : ""}</span> : null}</div> : null}
      {bind.mode === "text"
        ? <textarea id={id} className="st-input is-code" rows={Math.min(8, Math.max(3, lines))} spellCheck={false} value={bind.text} onChange={(e) => set({ mode: "text", text: e.target.value })} />
        : parts.length ? (
          <div className="st-mf-map">
            {parts.map(([k, word, optional], i) => (
              <label key={k}><span>{word}{optional ? " (optional)" : ""}</span>
                <Select id={i === 0 ? id : undefined} label={`Column for ${word}`} value={bind.cols[k] ?? ""} onChange={(v) => set({ ...bind, cols: { ...bind.cols, [k]: v } })} options={[...(optional ? [{ value: "", label: "Not used" }] : []), ...nums.map((c) => ({ value: c.key, label: c.label }))]} />
              </label>
            ))}
          </div>
        ) : <span id={id} className="sy-vh">{f.label} is read from the dataset</span>}
      <p>{hintOf(f)}</p>
    </div>
  );
}

function TableField({ f, bind, set, datasets, single }: { f: MField; bind: Table; set: (b: Bind) => void; datasets: Loaded[]; single: boolean }) {
  const cols = f.columns ?? [];
  const pick = (v: string) => {
    if (v === "") { set(cols.length ? { mode: "rows", rows: [Object.fromEntries(cols.map((c) => [c.key, ""]))], extra: [{}] } : { mode: "json", text: "[]" }); return; }
    const ds = datasets.find((d) => d.meta.id === v);
    if (ds) set({ mode: "data", datasetId: v, map: Object.fromEntries(cols.map((c) => [c.key, guess(c, ds)])) });
  };
  const ds = bind.mode === "data" ? datasets.find((d) => d.meta.id === bind.datasetId) : undefined;
  return (
    <fieldset className="st-mf is-table">
      <legend>{f.label}</legend>
      <div className="st-mf-row">
        <Select label={`Where ${f.label} comes from`} value={bind.mode === "data" ? bind.datasetId : ""} onChange={pick} options={[{ value: "", label: cols.length ? "Typed rows" : "Typed as JSON" }, ...datasets.map((d) => ({ value: d.meta.id, label: `From ${d.meta.name}` }))]} />
        {bind.mode === "data" && ds ? <span className="st-mf-n">{single ? "The first row is used" : `${ds.rows.length.toLocaleString("en-GB")} rows`}</span> : null}
      </div>
      {bind.mode === "data" && ds && cols.length ? (
        <div className="st-mf-map">
          {cols.map((c) => (
            <label key={c.key}><span>{c.label}{c.optional ? " (optional)" : ""}</span>
              <Select label={`Column for ${c.label}`} value={bind.map[c.key] ?? ""} onChange={(v) => set({ ...bind, map: { ...bind.map, [c.key]: v } })} options={[{ value: "", label: "Not mapped" }, ...ds.meta.columns.filter((col) => !numeric(c) || isNumeric(col.type)).map((col) => ({ value: col.key, label: col.label }))]} />
            </label>
          ))}
        </div>
      ) : null}
      {bind.mode === "rows" ? (
        <div className="st-mf-grid" tabIndex={0} role="region" aria-label={`${f.label}, rows`}>
          <table>
            <thead><tr>{cols.map((c) => <th key={c.key} scope="col">{c.label}{c.unit ? <em>{c.unit}</em> : null}</th>)}{single ? null : <td />}</tr></thead>
            <tbody>
              {bind.rows.map((r, i) => (
                <tr key={i}>
                  {cols.map((c) => <td key={c.key}><Input f={c} label={`${c.label}, row ${i + 1}`} value={r[c.key] ?? ""} onChange={(v) => set({ ...bind, rows: bind.rows.map((x, k) => (k === i ? { ...x, [c.key]: v } : x)) })} /></td>)}
                  {single ? null : <td><button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={`Remove row ${i + 1}`} onClick={() => set({ ...bind, rows: bind.rows.filter((_, k) => k !== i), extra: bind.extra.filter((_, k) => k !== i) })}><Trash2 size={14} aria-hidden /></button></td>}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      {bind.mode === "rows" && !single ? <div><Btn small tone="quiet" icon={<Plus size={14} aria-hidden />} onClick={() => set({ ...bind, rows: [...bind.rows, Object.fromEntries(cols.map((c) => [c.key, ""]))], extra: [...bind.extra, {}] })}>Add a row</Btn></div> : null}
      {bind.mode === "json" ? <textarea className="st-input is-code" rows={6} aria-label={`${f.label}, as JSON`} value={bind.text} spellCheck={false} onChange={(e) => set({ mode: "json", text: e.target.value })} /> : null}
      {f.help ? <p>{f.help}</p> : null}
    </fieldset>
  );
}

export function ModelsPanel({ studio }: { studio: Studio }) {
  const { project, datasets } = studio;
  const [id, setId] = useState(() => MODELS.find((m) => m.run)?.id ?? MODELS[0]?.id ?? "");
  const spec = getModel(id);
  const [forms, setForms] = useState<Record<string, Form>>({});
  const [error, setError] = useState<string | null>(null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [pinned, setPinned] = useState<string | null>(null);
  const form = useMemo(() => (spec ? forms[spec.id] ?? startForm(spec) : {}), [forms, spec]);
  useEffect(() => { setError(null); setPinned(null); }, [id]);
  if (!project) return null;
  if (!spec) return <div className="st-page"><Empty title="The model library is empty">No model is registered in this build.</Empty></div>;

  const setBind = (key: string, b: Bind) => setForms((all) => ({ ...all, [spec.id]: { ...form, [key]: b } }));
  const blocked = spec.run ? null : (() => { try { const r = runModel(spec, spec.example); return r.ok ? null : r.reason; } catch { return `${spec.name} cannot run here.`; } })();
  const runs = project.runs;
  const shown = runs.find((r) => r.id === viewing) ?? null;
  const shownSpec = shown ? getModel(shown.modelId) : null;

  const run = () => {
    setPinned(null);
    const res = resolve(spec, form, datasets);
    if (!res.ok) { setError(res.message); return; }
    setError(null);
    const base = { id: uid("run"), modelId: spec.id, modelName: spec.name, inputs: res.input, sources: res.sources, at: now() };
    let record: ModelRun;
    try {
      const out = runModel(spec, res.input);
      record = out.ok
        ? { ...base, version: out.version, ok: true, output: out.output, warnings: out.warnings.map((w) => w.message), ms: Math.round(out.ms * 100) / 100 }
        : { ...base, version: spec.versions.at(-1)?.version ?? "unversioned", ok: false, reason: out.reason, warnings: out.issues.filter((i) => i.severity === "warning").map((w) => w.message), ms: 0 };
    } catch (e) {
      record = { ...base, version: spec.versions.at(-1)?.version ?? "unversioned", ok: false, reason: `The model stopped on this input: ${e instanceof Error ? e.message : "unknown error"}.`, warnings: [], ms: 0 };
    }
    studio.addRun(record);
    setViewing(record.id);
  };

  const pinRun = (r: ModelRun) => setPinned(`Pinned to ${studio.pin(r.modelName, { kind: "run", runId: r.id }, undefined, true)}.`);
  const pinFigure = (r: ModelRun) => (path: string, label: string) => setPinned(`Pinned ${label.toLowerCase()} to ${studio.pin(label, { kind: "figure", figure: { from: "run", runId: r.id, path, label } })}.`);

  return (
    <div className="st-page st-models">
      <aside className="st-side" aria-label="Model library">
        <h2 className="st-h">Models</h2>
        <div className="st-models-pick"><Select label="Model" value={id} onChange={(v) => { setId(v); setViewing(null); }} options={MODELS.map((m) => ({ value: m.id, label: m.run ? m.name : `${m.name} (not runnable here)` }))} /></div>
        <ul className="st-list st-models-list">
          {MODELS.map((m) => (
            <li key={m.id}>
              <button type="button" aria-current={m.id === id ? "true" : undefined} onClick={() => { setId(m.id); setViewing(null); }}>
                <b>{m.name}</b><span>{KIND_WORD[m.kind]}{m.run ? "" : " · not runnable here"}</span>
              </button>
            </li>
          ))}
        </ul>
        {runs.length ? (
          <>
            <h3 className="st-h is-sm"><History size={14} aria-hidden />Run history</h3>
            <ul className="st-list is-runs">
              {runs.slice(0, 30).map((r) => (
                <li key={r.id}><button type="button" aria-current={r.id === viewing ? "true" : undefined} onClick={() => { setViewing(r.id); if (getModel(r.modelId)) setId(r.modelId); }}><b>{r.modelName}</b><span>{r.ok ? "Ran" : "Did not run"} · v{r.version} · {ago(r.at)}</span></button></li>
              ))}
            </ul>
          </>
        ) : null}
      </aside>

      <div className="st-main">
        <header className="st-model-head">
          <p className="st-kicker">{KIND_WORD[spec.kind]} · {spec.method.name}</p>
          <h2 className="st-title">{spec.question}</h2>
          <p className="st-lead">{spec.summary}</p>
        </header>

        {blocked ? <Note tone="info">{blocked}</Note> : (
          <form className="st-model-form" onSubmit={(e) => { e.preventDefault(); run(); }}>
            <h3 className="st-h is-sm">Inputs</h3>
            {spec.inputs.map((f) => {
              const b = form[f.key];
              if (!b) return null;
              if (shaped(f)) return <ShapedField key={f.key} f={f} bind={b as Shaped} set={(x) => setBind(f.key, x)} datasets={datasets} />;
              return f.type === "table"
                ? <TableField key={f.key} f={f} bind={b as Table} set={(x) => setBind(f.key, x)} datasets={datasets} single={isRecord((spec.example as Record<string, unknown> | null)?.[f.key])} />
                : <ScalarField key={f.key} f={f} bind={b as Scalar} set={(x) => setBind(f.key, x)} datasets={datasets} />;
            })}
            {error ? <Note tone="warn">{error}</Note> : null}
            <div className="st-acts">
              <Btn type="submit" tone="ink" icon={<Play size={15} aria-hidden />} data-t="run-model">Run model</Btn>
              <Btn tone="quiet" onClick={() => { setForms((all) => { const { [spec.id]: _drop, ...rest } = all; return rest; }); setError(null); }}>Reset to the example</Btn>
            </div>
            <p className="st-fine">The form opens with the model&apos;s own example input. Version {spec.versions.at(-1)?.version ?? "unversioned"}, contributed by {spec.contributor.name}.</p>
          </form>
        )}

        {shown ? (
          <section className="st-run" aria-label="Run result" data-t="run-result">
            <header>
              <div><h3 className="st-h">{shown.modelName}</h3><p className="st-fine">Version {shown.version} · {new Date(shown.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}{shown.ok ? ` · ${shown.ms < 1 ? "under 1" : Math.round(shown.ms)} ms` : ""}</p></div>
              {shown.ok ? <Btn small icon={<Pin size={14} aria-hidden />} onClick={() => pinRun(shown)} data-t="pin-run">Pin to dashboard</Btn> : null}
            </header>
            {pinned ? <Note tone="ok">{pinned}</Note> : null}
            {shown.ok ? <ResultView output={shown.output} spec={shownSpec} onPin={pinFigure(shown)} /> : <Note tone="warn">{shown.reason}</Note>}
            {shown.warnings.map((w) => <Note key={w} tone="info">{w}</Note>)}
            {shown.sources.length ? <p className="st-fine">Inputs from data: {shown.sources.join("; ")}.</p> : null}
          </section>
        ) : null}

        <details className="st-more">
          <summary>Assumptions and limits</summary>
          <div className="st-more-in">
            <div><h4>Assumes</h4><ul>{spec.assumptions.map((a) => <li key={a}>{a}</li>)}</ul></div>
            <div><h4>Limits</h4><ul>{spec.limits.map((a) => <li key={a}>{a}</li>)}</ul></div>
          </div>
        </details>
      </div>
    </div>
  );
}
