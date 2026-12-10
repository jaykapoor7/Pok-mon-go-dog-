"use client";

/* ════════════════════════════════════════════════════════════════════
   The data explorer.

   One framed instrument: pick a dataset, look at it as a map, a chart, a
   timeline or a table, narrow it, and watch a cohort take shape. Every
   view reads the same filter state. A visitor can also open a CSV of
   their own, which is parsed in the page and never leaves it.

   The three built-in datasets are invented and say so in the window bar
   at all times. Only the first is in the domain Junewell is deployed in;
   the other two are illustrations of where the same tools could go.
   Nothing here pretends to save or send anything: the cohort line says
   what the product would do with the selection, and links to a demo.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type DragEvent, type ReactNode } from "react";
import { ArrowRight, BarChart3, ChevronDown, Download, FileUp, LineChart, Map as MapIcon, RotateCcw, Table2, X } from "lucide-react";
import { SV_FONTS } from "../fonts";
import { DATASETS, NO_FILTERS, applyFilters, distinct, int, rangeLabel, toCsv, windows, type Dataset, type Filters } from "./data";
import { MAX_BYTES, MAX_ROWS, datasetFromCsv } from "./csv";
import { ChartView, MapView, TableView, TimelineView, type ByOption } from "./views";
import "./explorer.css";

type View = "map" | "chart" | "time" | "table";
const VIEWS: { id: View; label: string; icon: ReactNode }[] = [
  { id: "map", label: "Map", icon: <MapIcon size={15} aria-hidden /> },
  { id: "chart", label: "Chart", icon: <BarChart3 size={15} aria-hidden /> },
  { id: "time", label: "Timeline", icon: <LineChart size={15} aria-hidden /> },
  { id: "table", label: "Table", icon: <Table2 size={15} aria-hidden /> },
];

const TYPE_NAME: Record<string, string> = { id: "code", date: "date", number: "number", category: "category", area: "area", text: "text", lat: "latitude", lng: "longitude" };
const cap1 = (s: string) => s[0].toUpperCase() + s.slice(1);
/** Lower-case a category for a sentence, unless it reads as a code or a name. */
const soft = (v: string) => (/^[A-Z][a-z]/.test(v) && !/^(Ward|Block|Site|Cell)\b/.test(v) ? v[0].toLowerCase() + v.slice(1) : v);

function Pick({ label, value, onChange, options, on }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[]; on?: boolean }) {
  const id = useId();
  return (
    <label className="xp-pick" data-on={on || undefined}>
      <span className="xp-pick-l" id={id}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} aria-labelledby={id}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} aria-hidden />
    </label>
  );
}

export type ExplorerProps = {
  /** Dataset switcher, a Map and Chart toggle and the readout only, at a smaller height. For use inside another section. */
  compact?: boolean;
  /** Which demonstration dataset to open on. */
  initial?: "canine" | "livestock" | "coldchain";
  /** The region's accessible name. Give each explorer on a page its own. */
  label?: string;
  className?: string;
};

export function Explorer({ compact = false, initial = "canine", label, className = "" }: ExplorerProps) {
  const uid = useId();
  const root = useRef<HTMLElement | null>(null);
  const [dsId, setDsId] = useState<string>(initial);
  const [file, setFile] = useState<Dataset | null>(null);
  const [fileNote, setFileNote] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [view, setView] = useState<View>("map");
  const [narrow, setNarrow] = useState(false);
  const [drop, setDrop] = useState(false);
  const [said, setSaid] = useState("");
  const last = useRef<string | null>(null);
  const ds = (file && dsId === file.id ? file : DATASETS.find((d) => d.id === dsId)) ?? DATASETS[0];

  // the layout follows the instrument's width (CSS container query); the views need the same answer in script
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () => setNarrow(el.getBoundingClientRect().width < 820);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // the count is announced when it changes, not on first arrival
  const announce = useCallback((text: string) => { if (last.current !== null && last.current !== text) setSaid(text); last.current = text; }, []);

  const read = (f: File | undefined) => {
    if (!f) return;
    if (f.size > MAX_BYTES) { setFileNote({ tone: "warn", text: `That file is ${(f.size / 1048576).toFixed(1)} MB. The explorer reads up to 2 MB or ${int(MAX_ROWS)} rows. Try a smaller extract. Nothing was sent.` }); return; }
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
  const onFile = (e: ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; e.target.value = ""; read(f); };
  const onDrop = (e: DragEvent) => { e.preventDefault(); setDrop(false); read(e.dataTransfer.files?.[0]); };
  const sample = useCallback(() => {
    const url = URL.createObjectURL(new Blob([toCsv(DATASETS[0])], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "junewell-demo-canine-records.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }, []);

  const tabs = file ? [...DATASETS, file] : DATASETS;
  const dropProps = compact ? {} : {
    onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDrop(true); } },
    onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDrop(false); },
    onDrop,
  };

  return (
    <section ref={root} className={`xp ${SV_FONTS}${compact ? " is-compact" : ""} ${className}`} aria-label={label ?? (compact ? "Data explorer preview" : "Data explorer")} data-kind={ds.kind} {...dropProps}>
      <header className="xp-bar-top">
        <span className="xp-mark" aria-hidden><i /><i /><i /></span>
        <p className="xp-name"><span className="xp-name-k">Explorer</span><span className="xp-name-d">{ds.name}</span></p>
        <p className="xp-tags">
          {ds.kind === "demo" ? <span className="xp-tag is-demo">Demo data</span> : <span className="xp-tag is-file">Your file</span>}
          {ds.stage === "emerging" ? <span className="xp-tag is-quiet">Illustrative. Not a deployment.</span> : ds.stage === "file" ? <span className="xp-tag is-quiet">Read in your browser. Nothing is sent.</span> : null}
        </p>
      </header>
      <p className="xp-vh" aria-live="polite" aria-atomic="true">{said}</p>

      <div className="xp-body">
        <div className="xp-sets" role="group" aria-label="Datasets">
          <p className="xp-cap">Datasets</p>
          <ul>
            {tabs.map((d) => (
              <li key={d.id}>
                <button type="button" className="xp-set" aria-pressed={d.id === ds.id} onClick={() => setDsId(d.id)}>
                  <b>{d.kind === "file" ? d.name : d.short}</b>
                  {!compact && d.kind === "file" ? <span>{int(d.rows.length)} rows from your file</span> : null}
                  {!compact && d.stage === "emerging" ? <i>Emerging application</i> : !compact && d.stage === "deployed" ? <i className="is-live">Current deployment domain</i> : null}
                </button>
              </li>
            ))}
          </ul>
        </div>

        {!compact ? (
          <div className="xp-cols">
            <p className="xp-cap">Columns<span>{ds.fields.length}</span></p>
            <p className="xp-cols-about">{ds.kind === "file" ? "Types were inferred from the values. One row is one line of your file." : ds.about}</p>
            <ul>
              {ds.fields.slice(0, 12).map((f) => <li key={f.key}><span>{f.label}</span><i>{TYPE_NAME[f.type]}</i></li>)}
              {ds.fields.length > 12 ? <li className="is-more">and {ds.fields.length - 12} more</li> : null}
            </ul>
          </div>
        ) : null}

        <Session key={ds.id} ds={ds} view={view} setView={setView} compact={compact} narrow={narrow} uid={uid} announce={announce} />

        {!compact ? (
          <div className="xp-own">
            <p className="xp-cap">Your data</p>
            <input id={`${uid}-file`} className="xp-file" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values" onChange={onFile} aria-describedby={`${uid}-own`} />
            <label htmlFor={`${uid}-file`} className="xp-own-btn"><FileUp size={16} aria-hidden />Try your own CSV</label>
            <p className="xp-own-p" id={`${uid}-own`}>Read in your browser. Nothing is sent. Up to 2 MB or {int(MAX_ROWS)} rows. You can also drop a file here.</p>
            <button type="button" className="xp-textlink" onClick={sample}><Download size={14} aria-hidden />Download a sample CSV</button>
            <div aria-live="polite" className="xp-own-live">
              {fileNote ? <p className={`xp-own-note is-${fileNote.tone}`}>{fileNote.text}</p> : null}
            </div>
            {file ? <button type="button" className="xp-textlink is-quiet" onClick={() => { setFile(null); setFileNote(null); if (dsId === file.id) setDsId("canine"); }}><X size={14} aria-hidden />Remove your file</button> : null}
          </div>
        ) : null}
      </div>
      {drop ? <div className="xp-drop" aria-hidden><p><FileUp size={20} />Drop the CSV to read it in your browser</p></div> : null}
    </section>
  );
}

function Session({ ds, view: wanted, setView, compact, narrow, uid, announce }: { ds: Dataset; view: View; setView: (v: View) => void; compact: boolean; narrow: boolean; uid: string; announce: (t: string) => void }) {
  const [f, setF] = useState<Filters>(NO_FILTERS);
  const [mid, setMid] = useState(ds.defaultMeasure);
  const [byKey, setByKey] = useState<string | null>(null);
  const m = ds.measures.find((x) => x.id === mid) ?? ds.measures[0];
  const view: View = compact && (wanted === "time" || wanted === "table") ? "map" : wanted;

  const bys = useMemo<ByOption[]>(() => [
    ...(ds.areaField ? [{ key: "_a", label: cap1(ds.noun) }] : []),
    ...ds.filters.map((k) => ({ key: k, label: ds.fields.find((x) => x.key === k)?.label ?? k })),
    // free text groups only when values repeat; a column of unique names would draw a bar of 1 per row
    ...(ds.kind === "file" && !ds.filters.length ? ds.fields.filter((x) => x.type === "text" && distinct(ds.rows, x.key).length <= ds.rows.length * 0.6).slice(0, 2).map((x) => ({ key: x.key, label: x.label })) : []),
    ...(ds.groups ?? []),
  ], [ds]);
  const by = bys.find((b) => b.key === byKey) ?? bys[0] ?? null;

  const rows = useMemo(() => applyFilters(ds, f), [ds, f]);
  const rowsAnyArea = useMemo(() => applyFilters(ds, f, { area: true }), [ds, f]);
  const rowsAnyTime = useMemo(() => applyFilters(ds, f, { time: true }), [ds, f]);
  const options = useMemo(() => Object.fromEntries(ds.filters.map((k) => [k, distinct(ds.rows, k).sort((a, b) => a.localeCompare(b, "en", { numeric: true }))])), [ds]);
  const presets = useMemo(() => windows(ds), [ds]);

  const N = ds.rows.length, n = rows.length;
  const period = ds.months.length > 1 ? rangeLabel(ds.months[f.range?.[0] ?? 0], ds.months[f.range?.[1] ?? ds.months.length - 1]) : "all rows";
  const active = Object.values(f.cats).filter(Boolean).length + (f.range ? 1 : 0) + (f.area ? 1 : 0);
  const setCat = (k: string, v: string) => setF((p) => ({ ...p, cats: { ...p.cats, [k]: v } }));
  const setArea = (id: string | null) => setF((p) => ({ ...p, area: id }));
  const setRange = (r: [number, number] | null) => setF((p) => ({ ...p, range: r }));
  const win = f.range ? presets.find((w) => w.range[0] === f.range![0] && w.range[1] === f.range![1])?.id ?? "custom" : "";

  useEffect(() => { announce(`${int(n)} of ${int(N)} ${ds.records}`); }, [announce, n, N, ds.records]);

  const areaCount = useMemo(() => new Set(rows.map((r) => r._a).filter(Boolean)).size, [rows]);
  const cats = Object.values(f.cats).filter(Boolean).map(soft);
  const cohort = [
    compact ? `${int(n)} of ${int(N)} ${ds.records}` : `${int(n)} ${n === 1 ? ds.records.replace(/s$/, "") : ds.records}`,
    ds.areaField ? (f.area ?? `${areaCount} ${areaCount === 1 ? ds.noun : ds.nouns}`) : null,
    ds.months.length > 1 ? period : null,
    ...cats,
  ].filter(Boolean) as string[];

  return (
    <div className="xp-main">
      <div className="xp-tools">
        <div className="xp-seg" role="group" aria-label="View">
          {(compact ? VIEWS.slice(0, 2) : VIEWS).map((v) => <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)}>{v.icon}<span>{v.label}</span></button>)}
        </div>
        {!compact ? (
          <div className="xp-count-row">
            <p className="xp-count"><b>{int(n)}</b> of {int(N)} {ds.records}</p>
            <button type="button" className="xp-chip is-reset" disabled={!active} onClick={() => setF(NO_FILTERS)}><RotateCcw size={13} aria-hidden />Reset</button>
          </div>
        ) : null}
      </div>

      {!compact ? (
        <div className="xp-filters" role="group" aria-label="Measure and filters">
          <Pick label="Measure" value={m.id} onChange={setMid} options={ds.measures.map((x) => ({ value: x.id, label: x.label }))} />
          {ds.filters.length || ds.areas.length || presets.length ? <span className="xp-sep" aria-hidden /> : null}
          {ds.filters.map((k) => (
            <Pick key={k} label={ds.fields.find((x) => x.key === k)?.label ?? k} value={f.cats[k] ?? ""} on={!!f.cats[k]} onChange={(v) => setCat(k, v)} options={[{ value: "", label: "All" }, ...options[k].map((v) => ({ value: v, label: v }))]} />
          ))}
          {ds.areas.length ? (
            <Pick label={cap1(ds.noun)} value={f.area ?? ""} on={!!f.area} onChange={(v) => setArea(v || null)} options={[{ value: "", label: "All" }, ...ds.areas.map((a) => ({ value: a.id, label: a.id }))]} />
          ) : null}
          {presets.length ? (
            <Pick label="Months" value={win} on={!!f.range} onChange={(v) => setRange(v === "" ? null : v === "custom" ? f.range : presets.find((w) => w.id === v)?.range ?? null)}
              options={[{ value: "", label: "All" }, ...presets.map((w) => ({ value: w.id, label: w.label })), ...(win === "custom" ? [{ value: "custom", label: period }] : [])]} />
          ) : null}
        </div>
      ) : null}

      <div className="xp-stage">
        <div className="xp-view" key={view} data-view={view}>
          {view === "map" ? <MapView ds={ds} rows={rowsAnyArea} m={m} area={f.area} onArea={setArea} period={period} compact={compact} /> : null}
          {view === "chart" ? (
            <ChartView ds={ds} rows={by?.key === "_a" ? rowsAnyArea : rows} m={m} by={compact ? bys[0] ?? null : by} bys={bys} setBy={setByKey} period={period} compact={compact} narrow={narrow}
              selected={by?.key === "_a" || compact ? f.area : by ? f.cats[by.key] || null : null}
              onPick={(key) => { const b = compact ? bys[0] : by; if (!b) return; if (b.key === "_a") setArea(f.area === key ? null : key); else if (ds.filters.includes(b.key)) setCat(b.key, f.cats[b.key] === key ? "" : key); }} />
          ) : null}
          {view === "time" ? <TimelineView ds={ds} rows={rowsAnyTime} m={m} range={f.range} setRange={setRange} narrow={narrow} /> : null}
          {view === "table" ? <TableView ds={ds} rows={rows} total={N} tableId={`${uid}-t`} /> : null}
        </div>
      </div>

      <div className="xp-cohort">
        <p className="xp-cap">Cohort</p>
        <p className="xp-cohort-line">{cohort.map((c, i) => <span key={i}>{c}</span>)}</p>
        <p className="xp-honest">In the product, this selection becomes a saved cohort. <Link href="/demo">Request a demo<ArrowRight size={13} aria-hidden /></Link></p>
      </div>
    </div>
  );
}

export default Explorer;
