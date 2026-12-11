"use client";

/* ════════════════════════════════════════════════════════════════════
   The map and its layers. The map fills the screen; the layer list and
   the legend float over it. A layer's style controls open in place under
   its row, and every change is drawn at once and saved with the project.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, Eye, EyeOff, Layers, Map as MapIcon, Pin, Plus, Scan, Trash2, X } from "lucide-react";
import { coords } from "./data";
import { SWATCHES, newLayer, type Built } from "./layers";
import { MapView } from "./MapView";
import { LAYER_WORD, OP_WORD, isNumeric, type FilterOp, type Layer, type LayerKind, type Loaded } from "./model";
import { useBuilt } from "./Tiles";
import { Btn, Empty, Field, Menu, Name, Select } from "./ui";
import type { Studio } from "./useStudio";

const narrow = () => typeof window !== "undefined" && window.matchMedia("(max-width: 860px)").matches;
const KINDS: LayerKind[] = ["points", "heat", "grid"];
const SWATCH_NAME: Record<string, string> = { "#0756d6": "Blue", "#007c78": "Teal", "#b42318": "Red", "#82510a": "Ochre", "#5b3fb5": "Violet", "#11243f": "Ink" };

function LayerControls({ layer, ds, datasets, set }: { layer: Layer; ds: Loaded | undefined; datasets: Loaded[]; set: (fn: (l: Layer) => Layer) => void }) {
  const cols = ds?.meta.columns ?? [];
  const nums = cols.filter((c) => isNumeric(c.type));
  const measure = cols.filter((c) => c.type === "number");
  const fieldOpts = layer.kind === "points"
    ? [{ value: "", label: "One colour" }, ...cols.filter((c) => c.type !== "lat" && c.type !== "lon" && c.type !== "id").map((c) => ({ value: c.key, label: c.label }))]
    : [{ value: "", label: "Count of rows" }, ...measure.map((c) => ({ value: c.key, label: c.label }))];
  const measured = layer.kind !== "points" && measure.some((c) => c.key === layer.field);
  const f = layer.filter;
  return (
    <div className="st-ly-controls">
      <div className="st-seg is-full" role="group" aria-label="Layer type">
        {KINDS.map((k) => <button key={k} type="button" aria-pressed={layer.kind === k} onClick={() => set((l) => ({ ...l, kind: k, field: k === "points" ? l.field : measure.some((c) => c.key === l.field) ? l.field : null, size: k === "points" ? 5 : k === "heat" ? 22 : 0, opacity: k === "points" ? 0.85 : 0.75 }))}>{LAYER_WORD[k]}</button>)}
      </div>
      <Field label={layer.kind === "points" ? "Colour by" : "Measure"}>{(id) => <Select id={id} value={layer.field ?? ""} onChange={(v) => set((l) => ({ ...l, field: v || null }))} options={fieldOpts} />}</Field>
      {layer.kind === "grid" && measured ? <Field label="Summarise each cell as">{(id) => <Select id={id} value={layer.agg} onChange={(v) => set((l) => ({ ...l, agg: v as "sum" | "mean" }))} options={[{ value: "mean", label: "Mean" }, { value: "sum", label: "Sum" }]} />}</Field> : null}
      <div className="st-field">
        <span id={`sw-${layer.id}`}>Colour</span>
        <div className="st-swatches" role="group" aria-labelledby={`sw-${layer.id}`}>
          {SWATCHES.map((c) => <button key={c} type="button" style={{ background: c }} aria-label={SWATCH_NAME[c] ?? c} aria-pressed={layer.color === c} onClick={() => set((l) => ({ ...l, color: c }))} />)}
        </div>
      </div>
      <div className="st-sliders">
        {layer.kind === "grid"
          ? <Field label="Cell size">{(id) => <input id={id} type="range" min={-2} max={2} step={1} value={-layer.size} aria-valuetext={layer.size === 0 ? "Automatic" : layer.size > 0 ? `${layer.size} finer` : `${-layer.size} coarser`} onChange={(e) => set((l) => ({ ...l, size: -Number(e.target.value) }))} />}</Field>
          : <Field label={layer.kind === "points" ? "Point size" : "Radius"}>{(id) => <input id={id} type="range" min={layer.kind === "points" ? 2 : 8} max={layer.kind === "points" ? 14 : 48} step={1} value={layer.size} aria-valuetext={`${layer.size} pixels`} onChange={(e) => set((l) => ({ ...l, size: Number(e.target.value) }))} data-t="layer-size" />}</Field>}
        <Field label="Opacity">{(id) => <input id={id} type="range" min={0.15} max={1} step={0.05} value={layer.opacity} aria-valuetext={`${Math.round(layer.opacity * 100)}%`} onChange={(e) => set((l) => ({ ...l, opacity: Number(e.target.value) }))} />}</Field>
      </div>
      <fieldset className="st-ly-filter">
        <legend>Filter</legend>
        <Select label="Filter column" value={f?.column ?? ""} onChange={(v) => set((l) => ({ ...l, filter: v ? { column: v, op: l.filter?.op ?? "is", value: l.filter?.value ?? "" } : null }))} options={[{ value: "", label: "All rows" }, ...cols.map((c) => ({ value: c.key, label: c.label }))]} />
        {f ? (
          <>
            <Select label="Filter rule" value={f.op} onChange={(v) => set((l) => ({ ...l, filter: l.filter ? { ...l.filter, op: v as FilterOp } : null }))} options={(Object.keys(OP_WORD) as FilterOp[]).map((o) => ({ value: o, label: OP_WORD[o] }))} />
            <input className="st-input" aria-label="Filter value" value={f.value} placeholder="Value" onChange={(e) => set((l) => ({ ...l, filter: l.filter ? { ...l.filter, value: e.target.value } : null }))} data-t="layer-filter-value" />
          </>
        ) : null}
      </fieldset>
      <details className="st-ly-more">
        <summary>Data and coordinates</summary>
        <Field label="Dataset">{(id) => <Select id={id} value={layer.datasetId} onChange={(v) => { const d = datasets.find((x) => x.meta.id === v); const c = d ? coords(d.meta.columns) : null; if (d && c) set((l) => ({ ...l, datasetId: v, lat: c.lat, lon: c.lon, field: null, filter: null })); }} options={datasets.map((d) => ({ value: d.meta.id, label: d.meta.name, disabled: !coords(d.meta.columns) }))} />}</Field>
        <Field label="Latitude">{(id) => <Select id={id} value={layer.lat} onChange={(v) => set((l) => ({ ...l, lat: v }))} options={nums.map((c) => ({ value: c.key, label: c.label }))} />}</Field>
        <Field label="Longitude">{(id) => <Select id={id} value={layer.lon} onChange={(v) => set((l) => ({ ...l, lon: v }))} options={nums.map((c) => ({ value: c.key, label: c.label }))} />}</Field>
      </details>
    </div>
  );
}

function Legend({ built }: { built: Built[] }) {
  const shown = built.filter((b) => b.layer.visible && !b.problem);
  const [open, setOpen] = useState(() => !narrow());
  if (!shown.length) return null;
  return (
    <section className={`st-legend${open ? "" : " is-shut"}`} aria-label="Legend" data-t="legend">
      <button type="button" className="st-legend-h" aria-expanded={open} onClick={() => setOpen(!open)}><span>Legend</span><ChevronDown size={14} aria-hidden /></button>
      {open ? shown.map((b) => (
        <div key={b.layer.id} className="st-legend-l">
          <p className="st-legend-n">{b.layer.name}</p>
          <p className="st-legend-t">{b.legend.title}</p>
          {b.legend.gradient ? <div className="st-legend-g"><i style={{ background: `linear-gradient(90deg, ${b.legend.gradient.join(", ")})`, opacity: b.layer.opacity }} aria-hidden /><span>Fewer</span><span>More</span></div> : null}
          {b.legend.entries.length ? <ul>{b.legend.entries.map((e) => <li key={e.label}><i className={b.layer.kind === "grid" ? "is-cell" : ""} style={{ background: e.color }} aria-hidden />{e.label}</li>)}</ul> : null}
          {b.legend.note ? <p className="st-legend-note">{b.legend.note}</p> : null}
        </div>
      )) : null}
    </section>
  );
}

export function MapPanel({ studio, go }: { studio: Studio; go: (s: "datasets") => void }) {
  const { project, datasets, update } = studio;
  const layers = project?.map.layers ?? [];
  const built = useBuilt(layers, datasets);
  const [openId, setOpenId] = useState<string | null>(null);
  const [fit, setFit] = useState(0);
  const [sheet, setSheet] = useState(() => !narrow());
  const [said, setSaid] = useState<string | null>(null);
  useEffect(() => { if (!said) return; const t = setTimeout(() => setSaid(null), 4000); return () => clearTimeout(t); }, [said]);
  if (!project) return null;

  const mappable = datasets.filter((d) => coords(d.meta.columns));
  const setLayers = (fn: (l: Layer[]) => Layer[]) => update((p) => ({ ...p, map: { ...p.map, layers: fn(p.map.layers) } }));
  const setLayer = (id: string) => (fn: (l: Layer) => Layer) => setLayers((ls) => ls.map((l) => (l.id === id ? fn(l) : l)));
  const move = (i: number, by: number) => setLayers((ls) => { const j = i + by; if (j < 0 || j >= ls.length) return ls; const out = [...ls]; [out[i], out[j]] = [out[j], out[i]]; return out; });
  const add = (d: Loaded) => { const l = newLayer(d, "points", layers); if (!l) return; setLayers((ls) => [l, ...ls]); setOpenId(l.id); setSheet(true); if (!layers.length) setFit((n) => n + 1); };
  const addItems = datasets.map((d) => ({ label: d.meta.name, hint: coords(d.meta.columns) ? `${d.rows.length.toLocaleString("en-GB")} rows` : "No latitude and longitude columns", disabled: !coords(d.meta.columns), onPick: () => add(d) }));

  if (!mappable.length) {
    return (
      <div className="st-page st-center">
        <Empty mark={<MapIcon size={26} />} title={datasets.length ? "No dataset has coordinates yet" : "The map needs a dataset"} actions={<Btn tone="ink" onClick={() => go("datasets")}>Go to Datasets</Btn>}>
          {datasets.length ? "A layer is drawn from a dataset with a latitude column and a longitude column. Set those two column types in Datasets and the dataset can be added here." : "Add a CSV or a sample with latitude and longitude columns. Each dataset can be drawn as points, a heat surface or hexagonal bins."}
        </Empty>
      </div>
    );
  }

  return (
    <div className="st-mapwrap">
      <MapView built={built} basemap={project.map.basemap} view={project.map.view} fit={fit} label={`Map of ${project.name}`} pad={{ top: 72, right: 72, bottom: 72, left: 372 }}
        onView={(view) => update((p) => ({ ...p, map: { ...p.map, view } }))} />

      <section className={`st-float st-layers${sheet ? "" : " is-shut"}`} aria-label="Layers">
        <header>
          <button type="button" className="st-layers-h" aria-expanded={sheet} onClick={() => setSheet(!sheet)}><Layers size={15} aria-hidden /><span>Layers</span><em>{layers.length}</em><ChevronDown size={14} aria-hidden className="st-layers-chev" /></button>
          <Menu label="Add layer" icon={<Plus size={15} aria-hidden />} small tone="ink" align="right" items={addItems} t="add-layer" />
        </header>
        {sheet ? (
          layers.length ? (
            <ol className="st-ly-list" data-t="layers">
              {layers.map((l, i) => {
                const b = built.find((x) => x.layer.id === l.id);
                const ds = datasets.find((d) => d.meta.id === l.datasetId);
                const open = openId === l.id;
                return (
                  <li key={l.id} className={`st-ly${open ? " is-open" : ""}${l.visible ? "" : " is-hidden"}`}>
                    <div className="st-ly-row">
                      <button type="button" className="st-btn is-quiet is-icon is-sm" aria-label={l.visible ? `Hide ${l.name}` : `Show ${l.name}`} aria-pressed={!l.visible} onClick={() => setLayer(l.id)((x) => ({ ...x, visible: !x.visible }))}>{l.visible ? <Eye size={15} aria-hidden /> : <EyeOff size={15} aria-hidden />}</button>
                      <i className={`st-ly-dot is-${l.kind}${l.kind === "points" && l.field && b && b.legend.entries.length > 1 && !ds?.meta.columns.some((c) => c.key === l.field && isNumeric(c.type)) ? " is-many" : ""}`} style={{ background: l.color }} aria-hidden />
                      <div className="st-ly-name">
                        <Name value={l.name} label="Layer name" onSave={(name) => setLayer(l.id)((x) => ({ ...x, name }))} />
                        <span>{b?.problem ?? `${LAYER_WORD[l.kind]} · ${(b?.drawn ?? 0).toLocaleString("en-GB")} rows${b?.skipped ? ` · ${b.skipped.toLocaleString("en-GB")} without coordinates` : ""}`}</span>
                      </div>
                      <button type="button" className="st-btn is-quiet is-icon is-sm st-ly-toggle" aria-label={`Style ${l.name}`} aria-expanded={open} onClick={() => setOpenId(open ? null : l.id)} data-t="layer-style"><ChevronDown size={15} aria-hidden /></button>
                    </div>
                    <div className="st-ly-body" hidden={!open}>
                      {open ? (
                        <>
                          <LayerControls layer={l} ds={ds} datasets={datasets} set={setLayer(l.id)} />
                          <div className="st-ly-foot">
                            <Btn small tone="quiet" icon={<ArrowUp size={14} aria-hidden />} disabled={i === 0} onClick={() => move(i, -1)}>Up</Btn>
                            <Btn small tone="quiet" icon={<ArrowDown size={14} aria-hidden />} disabled={i === layers.length - 1} onClick={() => move(i, 1)}>Down</Btn>
                            <Btn small tone="quiet" icon={<Trash2 size={14} aria-hidden />} onClick={() => { setLayers((ls) => ls.filter((x) => x.id !== l.id)); setOpenId(null); }}>Remove</Btn>
                          </div>
                        </>
                      ) : null}
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : <p className="st-fine st-layers-none">No layers. Add one from a dataset; the first layer in the list is drawn on top.</p>
        ) : null}
      </section>

      <div className="st-float st-maptools" role="toolbar" aria-label="Map tools">
        <div className="st-seg" role="group" aria-label="Ground">
          <button type="button" aria-pressed={project.map.basemap === "plain"} onClick={() => update((p) => ({ ...p, map: { ...p.map, basemap: "plain" } }))}>Plain</button>
          <button type="button" aria-pressed={project.map.basemap === "streets"} onClick={() => update((p) => ({ ...p, map: { ...p.map, basemap: "streets" } }))}>Streets</button>
        </div>
        <Btn small icon={<Scan size={15} aria-hidden />} onClick={() => setFit((n) => n + 1)} title="Fit the map to the data" aria-label="Fit the map to the data" />
        <Btn small icon={<Pin size={15} aria-hidden />} onClick={() => setSaid(`Pinned the map to ${studio.pin("Map", { kind: "map", view: project.map.view }, undefined, true)}.`)} title="Pin the map to a dashboard" aria-label="Pin the map to a dashboard" data-t="pin-map" />
      </div>
      {said ? <p className="st-float st-toast" role="status">{said}<button type="button" className="st-btn is-quiet is-icon is-sm" aria-label="Dismiss" onClick={() => setSaid(null)}><X size={14} aria-hidden /></button></p> : null}

      <Legend built={built} />
    </div>
  );
}
