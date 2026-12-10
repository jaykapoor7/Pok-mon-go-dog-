"use client";

/* ════════════════════════════════════════════════════════════════════
   The data explorer.

   One framed instrument: pick a dataset, look at it as a map, a chart, a
   timeline or a table, narrow it, and watch a cohort take shape. Every
   view reads the same filter state. A visitor can also open a CSV of
   their own, which is parsed in the page and never leaves it.

   The three built-in datasets are demonstrations and are labelled so in
   the window bar at all times. "Save cohort" and "Ask Kaju" are shown as
   the product has them but do nothing here, and the line beside them
   says so.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useCallback, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ArrowRight, BarChart3, ChevronDown, Download, FileUp, LineChart, Map as MapIcon, RotateCcw, Table2, X } from "lucide-react";
import { DATASETS, NO_FILTERS, applyFilters, distinct, int, rangeLabel, toCsv, type Dataset, type Filters } from "./data";
import { MAX_BYTES, datasetFromCsv } from "./csv";
import { ChartView, MapView, TableView, TimelineView, type ByOption } from "./views";
import "./explorer.css";

type View = "map" | "chart" | "time" | "table";
const VIEWS: { id: View; label: string; icon: ReactNode }[] = [
  { id: "map", label: "Map", icon: <MapIcon size={15} aria-hidden /> },
  { id: "chart", label: "Chart", icon: <BarChart3 size={15} aria-hidden /> },
  { id: "time", label: "Timeline", icon: <LineChart size={15} aria-hidden /> },
  { id: "table", label: "Table", icon: <Table2 size={15} aria-hidden /> },
];

const STAGE_LINE: Record<Dataset["stage"], string> = {
  deployed: "The domain Junewell is deployed in today.",
  emerging: "Illustrative. Not a deployment.",
  file: "Read in your browser. Nothing is sent.",
};

function Pick({ label, value, onChange, options, on }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; on?: boolean }) {
  return (
    <label className="xp-pick" data-on={on || undefined}>
      <span className="xp-pick-l">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden />
    </label>
  );
}

export type ExplorerProps = {
  /** Dataset switcher, Map and Chart, and the readout only, at a smaller height. */
  compact?: boolean;
  /** Which demonstration dataset to open on. */
  initial?: "canine" | "livestock" | "coldchain";
  className?: string;
};

export function Explorer({ compact = false, initial = "canine", className = "" }: ExplorerProps) {
  const uid = useId();
  const [dsId, setDsId] = useState<string>(initial);
  const [file, setFile] = useState<Dataset | null>(null);
  const [fileNote, setFileNote] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [view, setView] = useState<View>("map");
  const input = useRef<HTMLInputElement | null>(null);
  const ds = (file && dsId === file.id ? file : DATASETS.find((d) => d.id === dsId)) ?? DATASETS[0];

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (!f) return;
    if (f.size > MAX_BYTES) { setFileNote({ tone: "warn", text: `That file is ${(f.size / 1048576).toFixed(1)} MB. This explorer reads up to 2 MB, or 5,000 rows. Try a smaller extract.` }); return; }
    const reader = new FileReader();
    reader.onerror = () => setFileNote({ tone: "warn", text: "We could not read that file. Nothing was sent anywhere." });
    reader.onload = () => {
      const res = datasetFromCsv(String(reader.result ?? ""), f.name.slice(0, 60));
      if (!res.ok) { setFileNote({ tone: "warn", text: res.message }); return; }
      setFile(res.dataset); setDsId(res.dataset.id); setFileNote({ tone: "ok", text: res.note });
      setView((v) => (v === "map" && !res.dataset.areas.length ? "table" : v));
    };
    reader.readAsText(f);
  };
  const sample = useCallback(() => {
    const url = URL.createObjectURL(new Blob([toCsv(DATASETS[0])], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "junewell-sample-demo-data.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const tabs = file ? [...DATASETS, file] : DATASETS;
  return (
    <section className={`xp${compact ? " is-compact" : ""} ${className}`} aria-label="Data explorer" data-kind={ds.kind}>
      <header className="xp-bar-top">
        <span className="xp-mark" aria-hidden><i /><i /><i /></span>
        <p className="xp-name"><span className="xp-name-k">Explorer</span><span className="xp-name-d">{ds.name}</span></p>
        <p className="xp-tags">
          {ds.kind === "demo" ? <span className="xp-tag is-demo">Demo data</span> : <span className="xp-tag is-file">Your file</span>}
          {ds.stage !== "deployed" ? <span className="xp-tag is-quiet">{STAGE_LINE[ds.stage]}</span> : null}
        </p>
      </header>

      <div className="xp-body">
        <nav className="xp-sets" aria-label="Datasets">
          <p className="xp-cap">Datasets</p>
          <ul>
            {tabs.map((d) => (
              <li key={d.id}>
                <button type="button" className="xp-set" aria-pressed={d.id === ds.id} onClick={() => setDsId(d.id)}>
                  <b>{d.kind === "file" ? d.name : d.short}</b>
                  {!compact ? <span>{d.kind === "file" ? `${int(d.rows.length)} rows, from your file` : d.name}</span> : null}
                  {!compact && d.stage === "emerging" ? <i>Emerging application</i> : !compact && d.stage === "deployed" ? <i className="is-live">First deployment domain</i> : null}
                </button>
              </li>
            ))}
          </ul>
        </nav>

        <Session key={ds.id} ds={ds} view={view} setView={setView} compact={compact} uid={uid} />

        {!compact ? (
          <div className="xp-own">
            <p className="xp-cap">Your data</p>
            <input ref={input} id={`${uid}-file`} className="xp-vh" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain" onChange={onFile} aria-describedby={`${uid}-own`} />
            <label htmlFor={`${uid}-file`} className="xp-own-btn"><FileUp size={16} aria-hidden />Try your own CSV</label>
            <p className="xp-own-p" id={`${uid}-own`}>Read in your browser. Nothing is sent. Up to 2 MB or 5,000 rows.</p>
            <button type="button" className="xp-textlink" onClick={sample}><Download size={14} aria-hidden />Download a sample CSV</button>
            <div aria-live="polite">
              {fileNote ? <p className={`xp-own-note is-${fileNote.tone}`}>{fileNote.text}</p> : null}
            </div>
            {file ? <button type="button" className="xp-textlink" onClick={() => { setFile(null); setFileNote(null); if (dsId === file.id) setDsId("canine"); }}><X size={14} aria-hidden />Remove your file</button> : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

function Session({ ds, view: wanted, setView, compact, uid }: { ds: Dataset; view: View; setView: (v: View) => void; compact: boolean; uid: string }) {
  const [f, setF] = useState<Filters>(NO_FILTERS);
  const [mid, setMid] = useState(ds.defaultMeasure);
  const [byKey, setByKey] = useState<string | null>(null);
  const m = ds.measures.find((x) => x.id === mid) ?? ds.measures[0];
  const view: View = compact && (wanted === "time" || wanted === "table") ? "map" : wanted;

  const bys = useMemo<ByOption[]>(() => [
    ...(ds.areaField ? [{ key: "_a", label: ds.noun[0].toUpperCase() + ds.noun.slice(1) }] : []),
    ...ds.filters.map((k) => ({ key: k, label: ds.fields.find((x) => x.key === k)?.label ?? k })),
  ], [ds]);
  const by = bys.find((b) => b.key === byKey) ?? bys[0] ?? null;

  const rows = useMemo(() => applyFilters(ds, f), [ds, f]);
  const rowsAnyArea = useMemo(() => applyFilters(ds, f, { area: true }), [ds, f]);
  const rowsAnyTime = useMemo(() => applyFilters(ds, f, { time: true }), [ds, f]);
  const options = useMemo(() => Object.fromEntries(ds.filters.map((k) => [k, distinct(ds.rows, k).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))])), [ds]);

  const N = ds.rows.length, n = rows.length;
  const period = ds.months.length ? rangeLabel(ds.months[f.range?.[0] ?? 0], ds.months[f.range?.[1] ?? ds.months.length - 1]) : "all rows";
  const active = Object.values(f.cats).filter(Boolean).length + (f.range ? 1 : 0) + (f.area ? 1 : 0);
  const setCat = (k: string, v: string) => setF((p) => ({ ...p, cats: { ...p.cats, [k]: v } }));
  const setArea = (id: string | null) => setF((p) => ({ ...p, area: id }));

  const areaCount = useMemo(() => new Set(rows.map((r) => r._a).filter(Boolean)).size, [rows]);
  const cohort = [
    `${int(n)} ${n === 1 ? ds.records.replace(/s$/, "") : ds.records}`,
    ds.areaField ? (f.area ?? `${areaCount} ${areaCount === 1 ? ds.noun : ds.nouns}`) : null,
    ds.months.length ? period : null,
    Object.values(f.cats).filter(Boolean).map((v) => v[0].toLowerCase() + v.slice(1)).join(", ") || (ds.filters.length ? "no category filter" : null),
  ].filter(Boolean) as string[];

  return (
    <div className="xp-main">
      <p className="xp-vh" aria-live="polite" aria-atomic="true">{`${int(n)} of ${int(N)} ${ds.records}`}</p>

      <div className="xp-tools">
        <div className="xp-seg" role="group" aria-label="View">
          {(compact ? VIEWS.slice(0, 2) : VIEWS).map((v) => <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)}>{v.icon}<span>{v.label}</span></button>)}
        </div>
        <p className="xp-count"><b>{int(n)}</b> of {int(N)} {ds.records}</p>
      </div>

      {!compact ? (
        <div className="xp-filters" role="group" aria-label="Measure and filters">
          <Pick label="Measure" value={m.id} onChange={setMid} options={ds.measures.map((x) => ({ value: x.id, label: x.label }))} />
          <span className="xp-sep" aria-hidden />
          {ds.filters.map((k) => (
            <Pick key={k} label={ds.fields.find((x) => x.key === k)?.label ?? k} value={f.cats[k] ?? ""} on={!!f.cats[k]} onChange={(v) => setCat(k, v)} options={[{ value: "", label: "All" }, ...options[k].map((v) => ({ value: v, label: v }))]} />
          ))}
          {f.area ? <button type="button" className="xp-chip is-on" onClick={() => setArea(null)} aria-label={`Clear area: ${f.area}`}>{f.area}<X size={13} aria-hidden /></button> : null}
          {f.range ? <button type="button" className="xp-chip is-on" onClick={() => setF((p) => ({ ...p, range: null }))} aria-label={`Clear time window: ${period}`}>{period}<X size={13} aria-hidden /></button> : null}
          <button type="button" className="xp-chip is-reset" disabled={!active} onClick={() => setF(NO_FILTERS)}><RotateCcw size={13} aria-hidden />Reset</button>
        </div>
      ) : null}

      <div className="xp-stage">
        <div className="xp-view" key={view} data-view={view}>
          {view === "map" ? <MapView ds={ds} rows={rowsAnyArea} m={m} area={f.area} onArea={setArea} period={period} compact={compact} /> : null}
          {view === "chart" ? (
            <ChartView ds={ds} rows={by?.key === "_a" ? rowsAnyArea : rows} m={m} by={by} bys={bys} setBy={setByKey} period={period} limit={compact ? 9 : 24}
              selected={by?.key === "_a" ? f.area : by ? f.cats[by.key] || null : null}
              onPick={(key) => { if (!by) return; if (by.key === "_a") setArea(f.area === key ? null : key); else setCat(by.key, f.cats[by.key] === key ? "" : key); }} />
          ) : null}
          {view === "time" ? <TimelineView ds={ds} rows={rowsAnyTime} m={m} range={f.range} setRange={(r) => setF((p) => ({ ...p, range: r }))} /> : null}
          {view === "table" ? <TableView ds={ds} rows={rows} total={N} tableId={`${uid}-t`} /> : null}
        </div>
      </div>

      <div className="xp-cohort">
        <div className="xp-cohort-read">
          <p className="xp-cap">Cohort</p>
          <p className="xp-cohort-line">{cohort.map((c, i) => <span key={i}>{c}</span>)}</p>
        </div>
        {!compact ? (
          <div className="xp-cohort-acts">
            <button type="button" className="xp-ghost" disabled aria-describedby={`${uid}-honest`}>Save cohort</button>
            <button type="button" className="xp-ghost" disabled aria-describedby={`${uid}-honest`}>Ask Kaju</button>
          </div>
        ) : null}
        <p className="xp-honest" id={`${uid}-honest`}>In the product, this selection becomes a saved cohort. <Link href="/demo">Ask for a demo<ArrowRight size={13} aria-hidden /></Link></p>
      </div>
    </div>
  );
}

export default Explorer;
