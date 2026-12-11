"use client";

/* ════════════════════════════════════════════════════════════════════
   What a dashboard tile shows. A tile holds a recipe, so each one is
   computed here from the project's datasets when it is drawn: the map's
   layers, a chart's groups, a query's rows, a figure. Model results are
   read from the run that produced them.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useMemo, useRef, useState } from "react";
import { getModel } from "@/lib/models/registry";
import { Chart } from "./Chart";
import { DataTable } from "./DataTable";
import { aggLabel, aggregate, column, fmtNum, fromObjects } from "./data";
import { build, type Built } from "./layers";
import { MapView } from "./MapView";
import { AGG_WORD, type Agg, type ChartSpec, type Layer, type Loaded, type Project, type Source, type Tile } from "./model";
import { ResultView, atPath, fieldDict, sayValue } from "./ResultView";
import { runSql } from "./sql";
import { Field, Select } from "./ui";

/** The project's layers, built. A layer is rebuilt only when it or its dataset changes. */
export function useBuilt(layers: Layer[], datasets: Loaded[]): Built[] {
  const [built, setBuilt] = useState<Built[]>([]);
  const cache = useRef(new Map<string, { layer: Layer; ds: Loaded | undefined; built: Built }>());
  useEffect(() => {
    let gone = false;
    void (async () => {
      const out: Built[] = [];
      const next = new Map<string, { layer: Layer; ds: Loaded | undefined; built: Built }>();
      for (const layer of layers) {
        const ds = datasets.find((d) => d.meta.id === layer.datasetId);
        const hit = cache.current.get(layer.id);
        const entry = hit && hit.layer === layer && hit.ds === ds ? hit : { layer, ds, built: await build(layer, ds).catch(() => ({ layer, features: [], legend: { title: layer.name, entries: [] }, drawn: 0, skipped: 0, bounds: null, problem: "This layer could not be drawn." } as Built)) };
        next.set(layer.id, entry);
        out.push(entry.built);
      }
      if (gone) return;
      cache.current = next;
      setBuilt(out);
    })();
    return () => { gone = true; };
  }, [layers, datasets]);
  return built;
}

export type Sourced = { state: "ready"; ds: Loaded } | { state: "loading" } | { state: "missing"; message: string };

/** A dataset, or a saved query's result as a dataset. The query runs again whenever the datasets change. */
export function useSource(source: Source | null, project: Project, datasets: Loaded[]): Sourced {
  const query = source?.kind === "query" ? project.queries.find((q) => q.id === source.id) : undefined;
  const direct = source?.kind === "dataset" ? datasets.find((d) => d.meta.id === source.id) : undefined;
  const [res, setRes] = useState<{ key: string; out: Sourced } | null>(null);
  const key = query ? `${query.id}\n${query.sql}` : "";
  useEffect(() => {
    if (!query) return;
    let gone = false;
    void runSql(query.sql, datasets).then((r) => {
      if (gone) return;
      setRes({ key, out: r.ok ? { state: "ready", ds: fromObjects(query.name, { kind: "sql", sql: query.sql }, r.rows) } : { state: "missing", message: r.message } });
    });
    return () => { gone = true; };
  }, [key, datasets]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!source) return { state: "missing", message: "Choose a source." };
  if (source.kind === "dataset") return direct ? { state: "ready", ds: direct } : { state: "missing", message: "The dataset this used was deleted." };
  if (!query) return { state: "missing", message: "The saved query this used was deleted." };
  return res && res.key === key ? res.out : { state: "loading" };
}

export const sourceOptions = (project: Project) => [
  ...project.datasets.map((d) => ({ value: `dataset:${d.id}`, label: d.name })),
  ...project.queries.map((q) => ({ value: `query:${q.id}`, label: `Query: ${q.name}` })),
];
export const sourceValue = (s: Source | null) => (s ? `${s.kind}:${s.id}` : "");
export const parseSource = (v: string): Source | null => { const i = v.indexOf(":"); const kind = v.slice(0, i), id = v.slice(i + 1); return (kind === "dataset" || kind === "query") && id ? { kind, id } : null; };

const AGGS: Agg[] = ["count", "distinct", "sum", "mean", "min", "max"];

/** The controls that define a chart over one dataset. */
export function ChartControls({ ds, value, onChange }: { ds: Loaded; value: Omit<ChartSpec, "source">; onChange: (v: Omit<ChartSpec, "source">) => void }) {
  const cols = ds.meta.columns;
  const nums = cols.filter((c) => c.type === "number");
  const needsNum = value.agg !== "count" && value.agg !== "distinct";
  return (
    <div className="st-controls">
      <Field label="Chart">{(id) => <Select id={id} value={value.kind} onChange={(v) => onChange({ ...value, kind: v as "bar" | "line" })} options={[{ value: "bar", label: "Bars" }, { value: "line", label: "Line" }]} />}</Field>
      <Field label="Group by">{(id) => <Select id={id} value={value.x} onChange={(x) => onChange({ ...value, x })} options={cols.map((c) => ({ value: c.key, label: c.label }))} />}</Field>
      <Field label="Measure">{(id) => <Select id={id} value={value.agg} onChange={(a) => { const agg = a as Agg; onChange({ ...value, agg, y: agg === "count" ? null : agg === "distinct" ? value.y ?? cols[0]?.key ?? null : nums.some((c) => c.key === value.y) ? value.y : nums[0]?.key ?? null }); }} options={AGGS.map((a) => ({ value: a, label: AGG_WORD[a], disabled: a !== "count" && a !== "distinct" && !nums.length }))} />}</Field>
      {value.agg !== "count" ? <Field label="Of column">{(id) => <Select id={id} value={value.y ?? ""} onChange={(y) => onChange({ ...value, y })} options={(needsNum ? nums : cols).map((c) => ({ value: c.key, label: c.label }))} />}</Field> : null}
    </div>
  );
}

/** A sensible first chart for a dataset: rows counted by its first category, or a number by its first column. */
export function firstChart(ds: Loaded): Omit<ChartSpec, "source"> {
  const cols = ds.meta.columns;
  const x = cols.find((c) => c.type === "category") ?? cols.find((c) => c.type === "date") ?? cols.find((c) => c.type === "text" || c.type === "id") ?? cols[0];
  const y = cols.find((c) => c.type === "number" && c.key !== x?.key);
  const small = ds.rows.length <= 40 && y;
  return { kind: x?.type === "date" ? "line" : "bar", x: x?.key ?? "", y: small ? y.key : null, agg: small ? "sum" : "count" };
}

function Waiting({ s }: { s: Sourced }) {
  return <p className="st-tile-note" role="status">{s.state === "loading" ? "Running the query" : s.state === "missing" ? s.message : ""}</p>;
}

function SourceBody({ source, project, datasets, children }: { source: Source; project: Project; datasets: Loaded[]; children: (ds: Loaded) => React.ReactNode }) {
  const s = useSource(source, project, datasets);
  return s.state === "ready" ? <>{children(s.ds)}</> : <Waiting s={s} />;
}

function Figure({ value, label, sub }: { value: string; label: string; sub?: string }) {
  return <div className="st-figure"><b>{value}</b><span>{label}</span>{sub ? <em>{sub}</em> : null}</div>;
}

export function TileBodyView({ tile, project, datasets, built }: { tile: Tile; project: Project; datasets: Loaded[]; built: Built[] }) {
  const legends = useMemo(() => built.filter((b) => b.layer.visible && b.features.length), [built]);
  switch (tile.kind) {
    case "map":
      return (
        <div className="st-tile-map">
          <MapView built={built} basemap={project.map.basemap} view={tile.view ?? project.map.view} label={tile.title} interactive={false} />
          {legends.length ? <ul className="st-tile-key">{legends.map((b) => <li key={b.layer.id}><i style={{ background: b.layer.color }} aria-hidden /><b>{b.layer.name}</b><span>{b.legend.title}</span></li>)}</ul> : <p className="st-tile-note">The map has no layers yet.</p>}
        </div>
      );
    case "chart":
      return <SourceBody source={tile.chart.source} project={project} datasets={datasets}>{(ds) => <Chart ds={ds} x={tile.chart.x} y={tile.chart.y} agg={tile.chart.agg} kind={tile.chart.kind} />}</SourceBody>;
    case "table":
      return <SourceBody source={tile.source} project={project} datasets={datasets}>{(ds) => <DataTable columns={ds.meta.columns} rows={ds.rows} label={tile.title} pageSize={8} tools={false} />}</SourceBody>;
    case "run": {
      const run = project.runs.find((r) => r.id === tile.runId);
      if (!run) return <p className="st-tile-note">The run this showed is no longer in the history.</p>;
      return <div className="st-tile-run">{run.ok ? <ResultView output={run.output} spec={getModel(run.modelId)} /> : <p className="st-tile-note">{run.reason}</p>}<p className="st-fine">{run.modelName}, version {run.version}, run {new Date(run.at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}.</p></div>;
    }
    case "figure": {
      const f = tile.figure;
      if (f.from === "run") {
        const run = project.runs.find((r) => r.id === f.runId);
        if (!run || !run.ok) return <p className="st-tile-note">The run this figure came from is no longer in the history.</p>;
        const key = f.path.split(".").pop() ?? "";
        return <Figure value={sayValue(atPath(run.output, f.path), fieldDict(getModel(run.modelId)).get(key))} label={f.label} sub={`${run.modelName}, version ${run.version}`} />;
      }
      return <SourceBody source={f.source} project={project} datasets={datasets}>{(ds) => { const v = aggregate(ds, f.column, f.agg); return <Figure value={v == null ? "–" : fmtNum(v)} label={aggLabel(f.agg, column(ds, f.column))} sub={ds.meta.name} />; }}</SourceBody>;
    }
    case "text":
      return <div className="st-tile-text">{tile.text.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}</div>;
  }
}
