"use client";

/* Dashboards: named pages of tiles, kept with the project. Editing and presenting are the same tiles; presenting
   hides the controls and the workspace around them. */

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, LayoutDashboard, Maximize2, Minimize2, Plus, Presentation, Trash2, X } from "lucide-react";
import { getModel } from "@/lib/models/registry";
import { aggLabel, column } from "./data";
import { AGG_WORD, MAX_TILES, TILE_WORD, freeName, uid, type Agg, type ChartSpec, type Dashboard, type Loaded, type Project, type Source, type Tile, type TileBody } from "./model";
import { ChartControls, TileBodyView, firstChart, parseSource, sourceOptions, sourceValue, useBuilt, useSource } from "./Tiles";
import { Btn, Confirm, Empty, Field, Menu, Name, Note, Select } from "./ui";
import type { Studio } from "./useStudio";

type Draft = { kind: "chart" | "table" | "figure" | "run" };

function Composer({ draft, project, datasets, onAdd, onCancel }: { draft: Draft; project: Project; datasets: Loaded[]; onAdd: (title: string, body: TileBody, wide?: boolean) => void; onCancel: () => void }) {
  const opts = sourceOptions(project);
  const [src, setSrc] = useState<Source | null>(() => parseSource(opts[0]?.value ?? ""));
  const s = useSource(src, project, datasets);
  const ds = s.state === "ready" ? s.ds : null;
  const [chart, setChart] = useState<Omit<ChartSpec, "source"> | null>(null);
  const [fig, setFig] = useState<{ agg: Agg; column: string | null }>({ agg: "count", column: null });
  const [runId, setRunId] = useState(project.runs.find((r) => r.ok)?.id ?? "");
  useEffect(() => { setChart(null); setFig({ agg: "count", column: null }); }, [src?.kind, src?.id]);
  const c = chart ?? (ds ? firstChart(ds) : null);
  const nums = ds?.meta.columns.filter((col) => col.type === "number") ?? [];
  const srcName = opts.find((o) => o.value === sourceValue(src))?.label.replace(/^Query: /, "") ?? "";

  if (draft.kind === "run") {
    const runs = project.runs.filter((r) => r.ok);
    return (
      <form className="st-composer" onSubmit={(e) => { e.preventDefault(); const r = runs.find((x) => x.id === runId); if (r) onAdd(r.modelName, { kind: "run", runId: r.id }, true); }}>
        <h3 className="st-h is-sm">Add a model result</h3>
        {runs.length ? <Field label="Run">{(id) => <Select id={id} value={runId} onChange={setRunId} options={runs.map((r) => ({ value: r.id, label: `${r.modelName}, ${new Date(r.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}` }))} />}</Field> : <p className="st-fine">This project has no model runs yet. Run a model from Models, then pin its result.</p>}
        <div className="st-acts"><Btn type="submit" tone="ink" small disabled={!runs.length}>Add tile</Btn><Btn small tone="quiet" onClick={onCancel}>Cancel</Btn></div>
      </form>
    );
  }
  const add = () => {
    if (!src || !ds) return;
    if (draft.kind === "chart" && c) onAdd(`${aggLabel(c.agg, column(ds, c.y))} by ${(column(ds, c.x)?.label ?? c.x).toLowerCase()}`, { kind: "chart", chart: { ...c, source: src } });
    if (draft.kind === "table") onAdd(srcName, { kind: "table", source: src }, true);
    if (draft.kind === "figure") onAdd(aggLabel(fig.agg, column(ds, fig.column)), { kind: "figure", figure: { from: "data", source: src, agg: fig.agg, column: fig.agg === "count" ? null : fig.column } });
  };
  return (
    <form className="st-composer" onSubmit={(e) => { e.preventDefault(); add(); }}>
      <h3 className="st-h is-sm">Add a {TILE_WORD[draft.kind].toLowerCase()}</h3>
      {opts.length ? (
        <>
          <div className="st-controls">
            <Field label="From">{(id) => <Select id={id} value={sourceValue(src)} onChange={(v) => setSrc(parseSource(v))} options={opts} />}</Field>
            {draft.kind === "figure" && ds ? (
              <>
                <Field label="Figure">{(id) => <Select id={id} value={fig.agg} onChange={(a) => setFig({ agg: a as Agg, column: a === "count" ? null : a === "distinct" ? ds.meta.columns[0]?.key ?? null : nums[0]?.key ?? null })} options={(["count", "distinct", "sum", "mean", "min", "max"] as Agg[]).map((a) => ({ value: a, label: AGG_WORD[a], disabled: a !== "count" && a !== "distinct" && !nums.length }))} />}</Field>
                {fig.agg !== "count" ? <Field label="Of column">{(id) => <Select id={id} value={fig.column ?? ""} onChange={(v) => setFig({ ...fig, column: v })} options={(fig.agg === "distinct" ? ds.meta.columns : nums).map((col) => ({ value: col.key, label: col.label }))} />}</Field> : null}
              </>
            ) : null}
          </div>
          {draft.kind === "chart" && ds && c ? <ChartControls ds={ds} value={c} onChange={setChart} /> : null}
          {s.state === "loading" ? <p className="st-fine" role="status">Running the query</p> : s.state === "missing" ? <Note tone="warn">{s.message}</Note> : null}
        </>
      ) : <p className="st-fine">Add a dataset first. Tiles are drawn from datasets and saved queries.</p>}
      <div className="st-acts"><Btn type="submit" tone="ink" small disabled={!ds}>Add tile</Btn><Btn small tone="quiet" onClick={onCancel}>Cancel</Btn></div>
    </form>
  );
}

export function DashboardsPanel({ studio, present, setPresent }: { studio: Studio; present: boolean; setPresent: (v: boolean) => void }) {
  const { project, datasets, update } = studio;
  const [current, setCurrent] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft | null>(null);
  const [asking, setAsking] = useState(false);
  const built = useBuilt(project?.map.layers ?? [], datasets);
  useEffect(() => { if (!present) return; const key = (e: KeyboardEvent) => { if (e.key === "Escape") setPresent(false); }; document.addEventListener("keydown", key); return () => document.removeEventListener("keydown", key); }, [present, setPresent]);
  if (!project) return null;
  const dash: Dashboard | undefined = project.dashboards.find((d) => d.id === current) ?? project.dashboards[0];

  const setDash = (fn: (d: Dashboard) => Dashboard) => { if (dash) update((p) => ({ ...p, dashboards: p.dashboards.map((d) => (d.id === dash.id ? fn(d) : d)) })); };
  const setTile = (id: string, fn: (t: Tile) => Tile) => setDash((d) => ({ ...d, tiles: d.tiles.map((t) => (t.id === id ? fn(t) : t)) }));
  const move = (i: number, by: number) => setDash((d) => { const j = i + by; if (j < 0 || j >= d.tiles.length) return d; const tiles = [...d.tiles]; [tiles[i], tiles[j]] = [tiles[j], tiles[i]]; return { ...d, tiles }; });
  const create = () => { const d: Dashboard = { id: uid("dash"), name: freeName("Dashboard 1", project.dashboards.map((x) => x.name)).replace(/^Dashboard 1 (\d+)$/, "Dashboard $1"), tiles: [] }; update((p) => ({ ...p, dashboards: [...p.dashboards, d] })); setCurrent(d.id); };
  const addTile = (title: string, body: TileBody, wide = false) => { setDash((d) => ({ ...d, tiles: [...d.tiles, { id: uid("tile"), title, wide, ...body } as Tile] })); setDraft(null); };

  if (!dash) {
    return (
      <div className="st-page st-center">
        <Empty mark={<LayoutDashboard size={26} />} title="No dashboards yet" actions={<Btn tone="ink" icon={<Plus size={15} aria-hidden />} onClick={create} data-t="new-dashboard">New dashboard</Btn>}>
          A dashboard is a page of tiles: the map, charts, tables, model results, figures and notes. Tiles are recomputed from the project&apos;s data each time they are drawn.
        </Empty>
      </div>
    );
  }

  const full = dash.tiles.length >= MAX_TILES;
  const tiles = (
    <div className="st-tiles" data-t="tiles">
      {dash.tiles.map((t, i) => (
        <article key={t.id} className={`st-tile is-${t.kind}${t.wide ? " is-wide" : ""}`} aria-label={`${TILE_WORD[t.kind]}: ${t.title}`}>
          <header>
            {present ? <h3>{t.title}</h3> : <Name as="h3" value={t.title} label="Tile title" onSave={(title) => setTile(t.id, (x) => ({ ...x, title }))} />}
            {present ? null : (
              <div className="st-tile-tools">
                <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={`Move ${t.title} earlier`} disabled={i === 0} onClick={() => move(i, -1)}><ArrowUp size={14} aria-hidden /></button>
                <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={`Move ${t.title} later`} disabled={i === dash.tiles.length - 1} onClick={() => move(i, 1)}><ArrowDown size={14} aria-hidden /></button>
                <button type="button" className="st-btn is-quiet is-icon is-sm st-tile-wide" aria-label={t.wide ? `Make ${t.title} half width` : `Make ${t.title} full width`} aria-pressed={t.wide} onClick={() => setTile(t.id, (x) => ({ ...x, wide: !x.wide }))}>{t.wide ? <Minimize2 size={14} aria-hidden /> : <Maximize2 size={14} aria-hidden />}</button>
                <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={`Remove ${t.title}`} onClick={() => setDash((d) => ({ ...d, tiles: d.tiles.filter((x) => x.id !== t.id) }))}><Trash2 size={14} aria-hidden /></button>
              </div>
            )}
          </header>
          {t.kind === "text" && !present
            ? <textarea className="st-input st-tile-edit" aria-label={`${t.title}, text`} rows={4} value={t.text} placeholder="Write a note for whoever reads this dashboard." onChange={(e) => setTile(t.id, (x) => (x.kind === "text" ? { ...x, text: e.target.value.slice(0, 2000) } : x))} />
            : <TileBodyView tile={t} project={project} datasets={datasets} built={built} />}
        </article>
      ))}
    </div>
  );

  if (present) {
    return (
      <div className="st-present" role="region" aria-label={`${dash.name}, presented`}>
        <header><div><p className="st-kicker">{project.name}</p><h2 className="st-title">{dash.name}</h2></div><Btn icon={<X size={15} aria-hidden />} onClick={() => setPresent(false)} data-t="exit-present">Exit</Btn></header>
        {dash.tiles.length ? tiles : <p className="st-fine">This dashboard has no tiles.</p>}
      </div>
    );
  }

  return (
    <div className="st-page st-dash">
      <header className="st-bar">
        <div className="st-bar-l">
          {project.dashboards.length > 1 ? <Select label="Dashboard" value={dash.id} onChange={setCurrent} options={project.dashboards.map((d) => ({ value: d.id, label: d.name }))} /> : null}
          <Name as="h2" className="st-title" value={dash.name} label="Dashboard name" onSave={(name) => setDash((d) => ({ ...d, name }))} />
        </div>
        <div className="st-acts">
          <Menu label="Add tile" icon={<Plus size={15} aria-hidden />} tone="ink" small align="right" t="add-tile" items={full ? [{ label: `A dashboard holds up to ${MAX_TILES} tiles`, onPick: () => {}, disabled: true }] : [
            { label: "Map", hint: "The project's map and its layers", onPick: () => addTile("Map", { kind: "map", view: project.map.view }, true) },
            { label: "Chart", hint: "Bars or a line from a dataset or query", onPick: () => setDraft({ kind: "chart" }) },
            { label: "Table", hint: "Rows of a dataset or query", onPick: () => setDraft({ kind: "table" }) },
            { label: "Figure", hint: "One number from a column", onPick: () => setDraft({ kind: "figure" }) },
            { label: "Model result", hint: "A run from the history", onPick: () => setDraft({ kind: "run" }) },
            { label: "Text", hint: "A note", onPick: () => addTile("Note", { kind: "text", text: "" }) },
          ]} />
          <Btn small icon={<Presentation size={15} aria-hidden />} onClick={() => setPresent(true)} disabled={!dash.tiles.length} data-t="present">Present</Btn>
          <Menu label="More dashboard actions" hideLabel icon={<LayoutDashboard size={15} aria-hidden />} small align="right" items={[{ label: "New dashboard", onPick: create }, { label: "Delete this dashboard", danger: true, onPick: () => setAsking(true) }]} />
        </div>
      </header>
      {asking ? <Confirm what={`Delete “${dash.name}” and its ${dash.tiles.length} ${dash.tiles.length === 1 ? "tile" : "tiles"}?`} onNo={() => setAsking(false)} onYes={() => { update((p) => ({ ...p, dashboards: p.dashboards.filter((d) => d.id !== dash.id) })); setAsking(false); setCurrent(null); }} /> : null}
      {draft ? <Composer key={draft.kind} draft={draft} project={project} datasets={datasets} onAdd={addTile} onCancel={() => setDraft(null)} /> : null}
      {dash.tiles.length ? tiles : draft ? null : (
        <Empty mark={<LayoutDashboard size={26} />} title="This dashboard is empty">Add a tile here, or pin a chart from SQL, a result from Models, or the map.</Empty>
      )}
      <p className="st-fine st-dash-share">Sharing a dashboard by link needs an account. To pass this one on, export the project file from Projects; it opens in any browser with every dataset and tile.</p>
    </div>
  );
}
