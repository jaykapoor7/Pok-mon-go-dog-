"use client";

/* ════════════════════════════════════════════════════════════════════
   The workspace: one project, from a file to a shared dashboard.

   Seven steps, each doing its work for real in this page: name a
   project and open data (a labelled sample, or a CSV read here); say
   what one row is and which columns hold its id, place, time and kind;
   explore it with the explorer's own map, chart, timeline and table;
   run the models its columns can feed; ask Kaju, whose rules and steps
   are shown; keep results on a dashboard; and share a link that holds
   the settings, never the data. Nothing is uploaded or saved anywhere.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ChangeEvent, type ReactNode } from "react";
import { ArrowRight, ArrowUp, BarChart3, Check, ChevronDown, ChevronLeft, ChevronRight, Copy, Download, FileUp, LineChart, Link2, Map as MapIcon, MoveDown, MoveUp, Pin as PinIcon, RotateCcw, Sparkles, Table2, X } from "lucide-react";
import { SV_FONTS } from "../fonts";
import { DATASETS, NO_FILTERS, applyFilters, distinct, int, rangeLabel, toCsv, windows, type Dataset, type Filters } from "../explorer/data";
import { MAX_BYTES, MAX_ROWS, datasetFromCsv } from "../explorer/csv";
import { ChartView, MapView, TableView, TimelineView, type ByOption } from "../explorer/views";
import { STAGE_WORD, KIND_WORD } from "@/lib/models/types";
import { TYPE_WORD, bind, catOptions, clean, dateOptions, entityStats, fitEntity, idOptions, placeOptions, profile } from "./schema";
import { COVERAGE_ID, PLAN_ID, deriveCoverage, fits, runCoverage, runPlan, versionOf } from "./fit";
import { CAN_ANSWER, ask, suggestions, type KRun } from "./kaju";
import { MiniCoverage, MiniPlan, VerdictKey } from "./minis";
import { PinBody, filterLine } from "./pins";
import { MAX_PINS, PIN_KIND, PLAN_DEFAULT, STEPS, decode, encode, pinId, samePin, title, type EntityDef, type Pin, type PinSpec, type PlanParams, type Shared, type StepId, type View } from "./state";
import "../explorer/explorer.css";
import "./workspace.css";

const cap1 = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s);
const pct = (v: number) => `${Math.round(v * 100)}%`;
const reduced = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const plural = (w: string) => (/[^aeiou]y$/i.test(w) ? `${w.slice(0, -1)}ies` : /s$/i.test(w) ? w : `${w}s`);

const VIEW_META: { id: View; label: string; icon: ReactNode }[] = [
  { id: "map", label: "Map", icon: <MapIcon size={15} aria-hidden /> },
  { id: "chart", label: "Chart", icon: <BarChart3 size={15} aria-hidden /> },
  { id: "time", label: "Timeline", icon: <LineChart size={15} aria-hidden /> },
  { id: "table", label: "Table", icon: <Table2 size={15} aria-hidden /> },
];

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

function Field({ label, hint, children }: { label: string; hint?: ReactNode; children: (id: string, hintId?: string) => ReactNode }) {
  const id = useId();
  return (
    <div className="ws-field">
      <label htmlFor={id}>{label}</label>
      {children(id, hint ? `${id}-h` : undefined)}
      {hint ? <p className="ws-hint" id={`${id}-h`}>{hint}</p> : null}
    </div>
  );
}

function Select({ id, value, onChange, options, none, describedBy }: { id: string; value: string | null; onChange: (v: string | null) => void; options: { key: string; label: string }[]; none?: string; describedBy?: string }) {
  return (
    <span className="ws-select">
      <select id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value || null)} aria-describedby={describedBy}>
        {none ? <option value="">{none}</option> : null}
        {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </select>
      <ChevronDown size={15} aria-hidden />
    </span>
  );
}

type Runs = { cov: boolean; plan: boolean };

export function Workspace({ label = "Workspace demo" }: { label?: string }) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const root = useRef<HTMLElement | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [step, setStep] = useState<StepId>("project");
  const [name, setName] = useState("Untitled project");
  const [dsId, setDsId] = useState<string>("canine");
  const [file, setFile] = useState<Dataset | null>(null);
  const [fileNote, setFileNote] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [pending, setPending] = useState<Shared | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ents, setEnts] = useState<Record<string, Partial<EntityDef>>>({});
  const [fRaw, setF] = useState<Filters>(NO_FILTERS);
  const [mid, setMid] = useState<string | null>(null);
  const [view, setView] = useState<View>("map");
  const [byKey, setByKey] = useState<string | null>(null);
  const [pins, setPins] = useState<Pin[]>([]);
  const [plan, setPlan] = useState<PlanParams>(PLAN_DEFAULT);
  const [runs, setRuns] = useState<Runs>({ cov: false, plan: false });
  const [said, setSaid] = useState("");
  const [asked, setAsked] = useState(0);
  const [link, setLink] = useState<string | null>(null);

  const announce = useCallback((t: string) => { setSaid(""); requestAnimationFrame(() => setSaid(t)); }, []);

  /* ── the dataset, as the entity definition reads it ── */
  const base: Dataset = (dsId === "file" && file) || DATASETS.find((d) => d.id === dsId) || DATASETS[0];
  const key = base.kind === "file" ? "file" : base.id;
  const e = useMemo(() => fitEntity(base, ents[key]), [base, ents, key]);
  const ds = useMemo(() => bind(base, e), [base, e]);
  const f = useMemo(() => clean(fRaw, ds), [fRaw, ds]);
  const m = ds.measures.find((x) => x.id === mid) ?? ds.measures.find((x) => x.id === ds.defaultMeasure) ?? ds.measures[0];
  const rows = useMemo(() => applyFilters(ds, f), [ds, f]);
  const stats = useMemo(() => entityStats(ds.rows, e.id), [ds, e.id]);
  const modelFits = useMemo(() => fits(ds, e), [ds, e]);
  const one = e.name.toLowerCase(), many = plural(one);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const read = () => setNarrow(el.getBoundingClientRect().width < 820);
    read();
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  /* ── moving between steps ── */
  const go = useCallback((s: StepId, focus = false) => {
    setStep(s);
    if (focus) requestAnimationFrame(() => {
      (document.getElementById(`${uid}-h`) as HTMLElement | null)?.focus({ preventScroll: true });
      const top = root.current?.getBoundingClientRect().top ?? 0;
      if (top < 0) root.current?.scrollIntoView({ block: "start", behavior: reduced() ? "auto" : "smooth" });
    });
  }, [uid]);
  const idx = STEPS.findIndex((s) => s.id === step);
  const next = STEPS[idx + 1], prev = STEPS[idx - 1];
  const Next = ({ children }: { children?: ReactNode }) => next ? (
    <div className="ws-next"><button type="button" className="ws-btn is-ink" onClick={() => go(next.id, true)}>{children ?? <>Next: {next.label}</>}<ArrowRight size={16} aria-hidden /></button></div>
  ) : null;

  /* ── data ── */
  const resetForData = () => { setF(NO_FILTERS); setMid(null); setByKey(null); setRuns({ cov: false, plan: false }); setLink(null); };
  const chooseDs = (id: string) => {
    if (id === dsId) return;
    resetForData();
    if (pins.length) { setPins([]); announce("Dataset changed. The dashboard was cleared."); }
    setDsId(id);
    const next = id === "file" ? file : DATASETS.find((d) => d.id === id);
    if (next && !next.areas.length) setView((v) => (v === "map" ? "table" : v));
  };
  const readFile = (fl: File | undefined) => {
    if (!fl) return;
    if (fl.size > MAX_BYTES) { setFileNote({ tone: "warn", text: `That file is ${(fl.size / 1048576).toFixed(1)} MB. The workspace reads up to 2 MB or ${int(MAX_ROWS)} rows. Nothing was sent.` }); return; }
    const reader = new FileReader();
    reader.onerror = () => setFileNote({ tone: "warn", text: "We could not read that file. Nothing was sent anywhere." });
    reader.onload = () => {
      const res = datasetFromCsv(String(reader.result ?? ""), fl.name.slice(0, 60));
      if (!res.ok) { setFileNote({ tone: "warn", text: res.message }); return; }
      resetForData();
      setFile(res.dataset); setDsId("file"); setFileNote({ tone: "ok", text: `${res.note} Read in your browser. Nothing was sent.` });
      if (!res.dataset.areas.length) setView((v) => (v === "map" ? "table" : v));
      if (pending) {
        setEnts((p) => ({ ...p, file: pending.e }));
        setF(pending.f); setMid(pending.m); setView(pending.v); setPlan(pending.p); setPins(pending.pins);
        setPending(null);
        setNotice("The shared view was restored on your file. Pins that need a column your file lacks say so.");
      } else if (pins.length) { setPins([]); }
      setEnts((p) => (pending ? p : { ...p, file: {} }));
    };
    reader.readAsText(fl);
  };
  const onFile = (ev: ChangeEvent<HTMLInputElement>) => { const fl = ev.target.files?.[0]; ev.target.value = ""; readFile(fl); };
  const sampleCsv = () => {
    const url = URL.createObjectURL(new Blob([toCsv(DATASETS[0])], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = "junewell-sample-canine-register.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const setE = (patch: Partial<EntityDef>) => setEnts((p) => ({ ...p, [key]: { ...e, ...patch } }));

  /* ── pins ── */
  const isPinned = (spec: PinSpec) => pins.some((p) => samePin(p, spec));
  const pin = (spec: PinSpec) => {
    if (isPinned(spec)) return;
    if (pins.length >= MAX_PINS) { announce(`The dashboard holds ${MAX_PINS} items. Remove one first.`); return; }
    setPins((p) => [...p, { ...spec, id: pinId() } as Pin]);
    announce(`Pinned to the dashboard: ${spec.t}. ${pins.length + 1} ${pins.length ? "items" : "item"}.`);
  };
  const PinBtn = ({ spec, label: lab = "Pin to dashboard" }: { spec: PinSpec; label?: string }) => {
    const on = isPinned(spec);
    return (
      <button type="button" className="ws-btn is-line" aria-pressed={on} onClick={() => (on ? undefined : pin(spec))} disabled={on}>
        {on ? <Check size={15} aria-hidden /> : <PinIcon size={15} aria-hidden />}{on ? "Pinned" : lab}
      </button>
    );
  };

  /* ── a shared link: read on arrival, and whenever the hash changes ── */
  useEffect(() => {
    const apply = () => {
      const s = decode(window.location.hash);
      if (!s) return;
      setName(s.name);
      setRuns({ cov: false, plan: false });
      if (s.d === "file") {
        setPending(s); setDsId("canine"); setPins([]); setStep("project");
        setNotice("This link was made from an uploaded file, and uploaded data never leaves the browser it was opened in. Open the same file to restore the view. Until then the canine sample is shown.");
        return;
      }
      setPending(null);
      setDsId(s.d);
      setEnts((p) => ({ ...p, [s.d]: s.e }));
      setF(s.f); setMid(s.m); setView(s.v); setPins(s.pins); setPlan(s.p); setByKey(null);
      if (s.pins.some((p) => p.k === "coverage")) setRuns((r) => ({ ...r, cov: true }));
      if (s.pins.some((p) => p.k === "plan")) setRuns({ cov: true, plan: true });
      setStep(s.pins.length ? "dashboard" : "explore");
      setNotice(`Opened from a shared link: ${title(DATASETS.find((d) => d.id === s.d) ?? DATASETS[0])}, its filters and ${s.pins.length} ${s.pins.length === 1 ? "pin" : "pins"}. Rebuilt in your browser from the sample's seed.`);
    };
    apply();
    window.addEventListener("hashchange", apply);
    return () => window.removeEventListener("hashchange", apply);
  }, []);

  /* the count of rows in view is announced when it changes */
  const lastCount = useRef<string | null>(null);
  useEffect(() => {
    if (step !== "explore") return;
    const t = `${int(rows.length)} of ${int(ds.rows.length)} ${ds.records}`;
    if (lastCount.current !== null && lastCount.current !== t) announce(t);
    lastCount.current = t;
  }, [rows.length, ds.rows.length, ds.records, step, announce]);

  const status: Record<StepId, string> = {
    project: title(base),
    entities: `${int(stats.entities)} ${stats.entities === 1 ? one : many}`,
    explore: `${int(rows.length)} of ${int(ds.rows.length)} ${ds.records}`,
    models: `${modelFits.filter((x) => x.state === "ready").length} of ${modelFits.length} can run`,
    kaju: asked ? `${asked} ${asked === 1 ? "question" : "questions"} asked` : "Questions in plain words",
    dashboard: pins.length ? `${pins.length} pinned` : "Nothing pinned yet",
    share: link ? "Link copied" : "Link and CSV",
  };

  const ctx = { uid, ds, base, e, f, m, rows, narrow, setF, setMid, view, setView, byKey, setByKey, pin, PinBtn, isPinned, Next, go, announce, stats, one, many, modelFits, plan, setPlan, runs, setRuns };

  return (
    <section ref={root} className={`xp ws ${SV_FONTS}`} aria-label={label} data-kind={base.kind}>
      <header className="xp-bar-top ws-bar">
        <span className="xp-mark" aria-hidden><i /><i /><i /></span>
        <p className="xp-name"><span className="xp-name-k">Workspace</span><span className="xp-name-d">{name || "Untitled project"}</span></p>
        <p className="xp-tags">
          {base.kind === "demo" ? <span className="xp-tag is-demo">Sample data</span> : <span className="xp-tag is-file">Your file</span>}
          <span className="xp-tag is-quiet">{base.kind === "file" ? "Read in your browser. Nothing leaves it." : "Runs in your browser. Nothing is saved."}</span>
        </p>
      </header>
      <p className="xp-vh" aria-live="polite" aria-atomic="true">{said}</p>
      {notice ? (
        <div className="ws-notice" role="status">
          <Link2 size={16} aria-hidden /><p>{notice}</p>
          <button type="button" className="ws-x" onClick={() => setNotice(null)} aria-label="Dismiss this note"><X size={16} aria-hidden /></button>
        </div>
      ) : null}

      <div className="ws-body">
        <nav className="ws-rail" aria-label="Workspace steps">
          <ol>
            {STEPS.map((s, i) => (
              <li key={s.id}>
                <button type="button" className="ws-step" aria-current={s.id === step ? "step" : undefined} onClick={() => go(s.id)}>
                  <i aria-hidden>{i + 1}</i>
                  <b>{s.label}</b>
                  <span>{status[s.id]}</span>
                </button>
              </li>
            ))}
          </ol>
          <p className="ws-rail-note">Each step works on the same rows. Change one and the others follow.</p>
        </nav>

        <div className="ws-stepper" role="group" aria-label="Workspace steps">
          <button type="button" className="ws-stepper-b" onClick={() => prev && go(prev.id)} disabled={!prev} aria-label={prev ? `Previous step: ${prev.label}` : "No previous step"}><ChevronLeft size={18} aria-hidden /></button>
          <label className="ws-stepper-s">
            <span className="xp-vh">Step</span>
            <select value={step} onChange={(ev) => go(ev.target.value as StepId)}>
              {STEPS.map((s, i) => <option key={s.id} value={s.id}>{`${i + 1} of ${STEPS.length} · ${s.label}`}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden />
          </label>
          <button type="button" className="ws-stepper-b" onClick={() => next && go(next.id)} disabled={!next} aria-label={next ? `Next step: ${next.label}` : "No next step"}><ChevronRight size={18} aria-hidden /></button>
          <span className="ws-stepper-p" aria-hidden>{STEPS.map((s, i) => <i key={s.id} data-on={i <= idx || undefined} />)}</span>
        </div>

        <div className={`ws-panel is-${step}`} role="region" aria-labelledby={`${uid}-h`}>
          {step === "project" ? (
            <div className="ws-pad">
              <h3 className="ws-h" id={`${uid}-h`} tabIndex={-1}>Start a project</h3>
              <p className="ws-lead">Name it, then choose the data it starts from. Any field works; nothing here assumes animals.</p>
              <Field label="Project name">{(id) => <input id={id} className="ws-input" value={name} maxLength={80} onChange={(ev) => setName(ev.target.value)} onBlur={() => { if (!name.trim()) setName("Untitled project"); }} />}</Field>
              <fieldset className="ws-sets">
                <legend>Starting data</legend>
                {[...DATASETS, ...(file ? [file] : [])].map((d) => {
                  const id = d.kind === "file" ? "file" : d.id;
                  return (
                    <label key={id} className="ws-set" data-on={dsId === id || undefined}>
                      <input type="radio" name={`${uid}-ds`} value={id} checked={dsId === id} onChange={() => chooseDs(id)} />
                      <span className="ws-set-t"><b>{title(d)}</b><span>{d.kind === "file" ? "Your file, read in this page" : d.about}</span></span>
                      <span className="ws-set-m"><span>{int(d.rows.length)} rows · {d.fields.length} columns</span>{d.kind === "file" ? <em className="is-file">Your file</em> : d.stage === "deployed" ? <em className="is-live">Current deployment domain</em> : <em>Illustrative. Not a deployment.</em>}</span>
                    </label>
                  );
                })}
              </fieldset>
              {pins.length ? <p className="ws-hint">Changing the data clears the dashboard.</p> : null}
              <div className="ws-own">
                <input id={`${uid}-file`} className="xp-vh ws-file" type="file" accept=".csv,.tsv,.txt,text/csv,text/plain,text/tab-separated-values" onChange={onFile} aria-describedby={`${uid}-own`} />
                <label htmlFor={`${uid}-file`} className="ws-btn is-line"><FileUp size={16} aria-hidden />Open a CSV</label>
                <p className="ws-hint" id={`${uid}-own`}>Read in your browser. Nothing is sent or saved. Up to 2 MB or {int(MAX_ROWS)} rows.</p>
                <button type="button" className="xp-textlink" onClick={sampleCsv}><Download size={14} aria-hidden />Download a sample CSV</button>
                {file ? <button type="button" className="xp-textlink is-quiet" onClick={() => { setFile(null); setFileNote(null); if (dsId === "file") chooseDs("canine"); }}><X size={14} aria-hidden />Remove your file</button> : null}
              </div>
              <div aria-live="polite">{fileNote ? <p className={`ws-note is-${fileNote.tone}`}>{fileNote.text}</p> : null}</div>
              <Next>Next: define entities</Next>
            </div>
          ) : null}

          {step === "entities" ? <Entities {...ctx} setE={setE} /> : null}
          {step === "explore" ? <Explore {...ctx} /> : null}
          {step === "models" ? <Models {...ctx} /> : null}
          {step === "kaju" ? <Kaju {...ctx} onAsk={() => setAsked((n) => n + 1)} /> : null}
          {step === "dashboard" ? <Dashboard {...ctx} pins={pins} setPins={setPins} name={name} /> : null}
          {step === "share" ? <Share {...ctx} name={name} pins={pins} link={link} setLink={setLink} /> : null}
        </div>
      </div>
    </section>
  );
}

type Ctx = {
  uid: string; ds: Dataset; base: Dataset; e: EntityDef; f: Filters; m: Dataset["measures"][number]; rows: Dataset["rows"]; narrow: boolean;
  setF: (u: Filters | ((p: Filters) => Filters)) => void; setMid: (id: string | null) => void; view: View; setView: (v: View) => void;
  byKey: string | null; setByKey: (k: string | null) => void;
  pin: (s: PinSpec) => void; PinBtn: (p: { spec: PinSpec; label?: string }) => ReactNode; isPinned: (s: PinSpec) => boolean;
  Next: (p: { children?: ReactNode }) => ReactNode; go: (s: StepId, focus?: boolean) => void; announce: (t: string) => void;
  stats: ReturnType<typeof entityStats>; one: string; many: string; modelFits: ReturnType<typeof fits>;
  plan: PlanParams; setPlan: (p: PlanParams) => void; runs: Runs; setRuns: (u: Runs | ((r: Runs) => Runs)) => void;
};

function Head({ uid, children, lead }: { uid: string; children: ReactNode; lead?: ReactNode }) {
  return (
    <>
      <h3 className="ws-h" id={`${uid}-h`} tabIndex={-1}>{children}</h3>
      {lead ? <p className="ws-lead">{lead}</p> : null}
    </>
  );
}

/* ── 2. Entities ──────────────────────────────────────────────────────── */
function Entities({ uid, base, ds, e, stats, one, many, Next, setE }: Ctx & { setE: (p: Partial<EntityDef>) => void }) {
  const cols = useMemo(() => profile(base), [base]);
  const role = (k: string) => [k === e.id && "Id", k === e.place && "Place", k === e.date && "Date", k === e.cat && "Category"].filter(Boolean) as string[];
  const ids = idOptions(base), places = placeOptions(base), dates = dateOptions(base), cats = catOptions(base);
  const repeated = stats.dupIds > 0;
  return (
    <div className="ws-pad">
      <Head uid={uid} lead="Say what one row describes, and which columns hold its identifier, place, time and kind. The map, the models and Kaju all read this.">Define the entity</Head>
      <div className="ws-ent">
        <div className="ws-ent-form">
          <Field label="Each row is about one" hint="For example Animal, Herd, Facility, Patient or Sample.">{(id, h) => <input id={id} className="ws-input" value={e.name} maxLength={40} aria-describedby={h} onChange={(ev) => setE({ name: ev.target.value })} onBlur={() => { if (!e.name.trim()) setE({ name: "Record" }); }} />}</Field>
          <Field label="Identifier column">{(id) => <Select id={id} value={e.id} onChange={(v) => setE({ id: v })} options={ids} none="No identifier" />}</Field>
          <Field label="Place column" hint={ds.mapNote ?? (e.place ? "Drawn on the map." : "Without a place there is no map.")}>{(id, h) => <Select id={id} value={e.place} onChange={(v) => setE({ place: v })} options={places} none="No place" describedBy={h} />}</Field>
          <Field label="Date column">{(id) => <Select id={id} value={e.date} onChange={(v) => setE({ date: v })} options={dates} none="No date" />}</Field>
          <Field label="Category column">{(id) => <Select id={id} value={e.cat} onChange={(v) => setE({ cat: v })} options={cats} none="No category" />}</Field>
        </div>
        <div className="ws-ent-stats" aria-live="polite">
          <p className="xp-cap">Identity check</p>
          <dl className="ws-stats">
            <div><dt>{cap1(many)}</dt><dd>{int(stats.entities)}</dd></div>
            <div data-warn={stats.missing > 0 || undefined}><dt>Rows without an id</dt><dd>{int(stats.missing)}</dd></div>
            <div data-warn={repeated || undefined}><dt>Duplicate ids</dt><dd>{int(stats.dupIds)}</dd></div>
          </dl>
          <p className="ws-hint">
            {!e.id ? `With no identifier, each of the ${int(stats.rows)} rows is its own ${one}.`
              : repeated ? <>{int(stats.dupIds)} {stats.dupIds === 1 ? "id appears" : "ids appear"} on more than one row ({int(stats.dupRows)} rows), compared exactly as written: {stats.top.map((t) => `${t.id} (${t.n})`).join(", ")}{stats.dupIds > stats.top.length ? ", and more" : ""}. If one row is one event about a {one}, that is expected. If one row is one {one}, these are duplicates to resolve. Nothing is merged.</>
              : `Every row has its own id, compared exactly as written. Sangam checks imports the same way and never merges on its own.`}
          </p>
        </div>
      </div>
      <div className="ws-schema" role="region" aria-labelledby={`${uid}-schema`} tabIndex={0}>
        <table>
          <caption id={`${uid}-schema`}>Columns read from {int(base.rows.length)} rows. {base.kind === "file" ? "Types were read from your file's values." : "Types were read from the values."}</caption>
          <thead><tr><th scope="col">Column</th><th scope="col">Type</th><th scope="col">Sample values</th><th scope="col" data-num>Empty</th></tr></thead>
          <tbody>
            {cols.map((c) => (
              <tr key={c.key} data-role={role(c.key).length ? "" : undefined}>
                <th scope="row"><b>{c.label}</b>{role(c.key).map((r) => <em key={r}>{r}</em>)}</th>
                <td><span className="ws-type">{TYPE_WORD[c.type]}{c.unit ? `, ${c.unit}` : ""}</span></td>
                <td className="ws-samples">{c.samples.join(", ") || "–"}</td>
                <td data-num>{c.empty === 0 ? "0%" : c.empty < 0.01 ? "<1%" : `${Math.round(c.empty * 100)}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Next>Next: explore</Next>
    </div>
  );
}

/* ── 3. Explore: the explorer's own views ─────────────────────────────── */
function Explore({ uid, ds, f, m, rows, narrow, setF, setMid, view: wanted, setView, byKey, setByKey, PinBtn, Next }: Ctx) {
  const view: View = !ds.areas.length && wanted === "map" ? "table" : wanted;
  const bys = useMemo<ByOption[]>(() => [
    ...(ds.areaField && ds.areas.length ? [{ key: "_a", label: cap1(ds.noun) }] : []),
    ...ds.filters.map((k) => ({ key: k, label: ds.fields.find((x) => x.key === k)?.label ?? k })),
    ...(ds.kind === "file" && !ds.filters.length ? ds.fields.filter((x) => x.type === "text" && distinct(ds.rows, x.key).length <= ds.rows.length * 0.6).slice(0, 2).map((x) => ({ key: x.key, label: x.label })) : []),
    ...(ds.groups ?? []),
  ], [ds]);
  const by = bys.find((b) => b.key === byKey) ?? bys[0] ?? null;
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
  const subject = m.kind === "count" ? cap1(ds.records) : m.label;
  const spec: PinSpec = view === "map" ? { k: "map", m: m.id, f, t: `${subject} by ${ds.noun}` }
    : view === "chart" && by ? { k: "chart", m: m.id, by: by.key, f, t: `${subject} by ${by.label.toLowerCase()}` }
    : view === "time" ? { k: "time", m: m.id, f, t: `${subject} by month` }
    : { k: "rows", f, t: `${cap1(ds.records)}, filtered` };
  return (
    <div className="ws-explore">
      <h3 className="ws-h xp-vh" id={`${uid}-h`} tabIndex={-1}>Explore</h3>
      <div className="xp-tools">
        <div className="xp-seg" role="group" aria-label="View">
          {VIEW_META.map((v) => <button key={v.id} type="button" aria-pressed={view === v.id} onClick={() => setView(v.id)} disabled={v.id === "map" && !ds.areas.length}>{v.icon}<span>{v.label}</span></button>)}
        </div>
        <div className="xp-count-row">
          <p className="xp-count"><b>{int(n)}</b> of {int(N)} {ds.records}</p>
          <button type="button" className="xp-chip is-reset" disabled={!active} onClick={() => setF(NO_FILTERS)}><RotateCcw size={13} aria-hidden />Reset</button>
        </div>
      </div>
      <div className="xp-filters" role="group" aria-label="Measure and filters">
        <Pick label="Measure" value={m.id} onChange={setMid} options={ds.measures.map((x) => ({ value: x.id, label: x.label }))} />
        {ds.filters.length || ds.areas.length || presets.length ? <span className="xp-sep" aria-hidden /> : null}
        {ds.filters.map((k) => (
          <Pick key={k} label={ds.fields.find((x) => x.key === k)?.label ?? k} value={f.cats[k] ?? ""} on={!!f.cats[k]} onChange={(v) => setCat(k, v)} options={[{ value: "", label: "All" }, ...options[k].map((v) => ({ value: v, label: v }))]} />
        ))}
        {ds.areas.length ? <Pick label={cap1(ds.noun)} value={f.area ?? ""} on={!!f.area} onChange={(v) => setArea(v || null)} options={[{ value: "", label: "All" }, ...ds.areas.map((a) => ({ value: a.id, label: a.id }))]} /> : null}
        {presets.length ? (
          <Pick label="Months" value={win} on={!!f.range} onChange={(v) => setRange(v === "" ? null : v === "custom" ? f.range : presets.find((w) => w.id === v)?.range ?? null)}
            options={[{ value: "", label: "All" }, ...presets.map((w) => ({ value: w.id, label: w.label })), ...(win === "custom" ? [{ value: "custom", label: period }] : [])]} />
        ) : null}
      </div>
      <div className="xp-stage">
        <div className="xp-view" key={`${view}-${ds.id}-${ds.areaField}-${ds.dateField}`} data-view={view}>
          {view === "map" ? <MapView ds={ds} rows={rowsAnyArea} m={m} area={f.area} onArea={setArea} period={period} /> : null}
          {view === "chart" ? (
            <ChartView ds={ds} rows={by?.key === "_a" ? rowsAnyArea : rows} m={m} by={by} bys={bys} setBy={setByKey} period={period} narrow={narrow}
              selected={by?.key === "_a" ? f.area : by ? f.cats[by.key] || null : null}
              onPick={(k) => { if (!by) return; if (by.key === "_a") setArea(f.area === k ? null : k); else if (ds.filters.includes(by.key)) setCat(by.key, f.cats[by.key] === k ? "" : k); }} />
          ) : null}
          {view === "time" ? <TimelineView ds={ds} rows={rowsAnyTime} m={m} range={f.range} setRange={setRange} narrow={narrow} /> : null}
          {view === "table" ? <TableView ds={ds} rows={rows} total={N} tableId={`${uid}-t`} /> : null}
        </div>
      </div>
      <div className="ws-explore-foot">
        <p className="ws-cohort"><span>{active ? filterLine(ds, f) : "No filters"}</span><span>{int(n)} {n === 1 ? ds.records.replace(/s$/, "") : ds.records}</span></p>
        <div className="ws-acts"><PinBtn spec={spec} label={`Pin this ${view === "table" ? "filtered view" : VIEW_META.find((v) => v.id === view)!.label.toLowerCase()}`} /></div>
      </div>
      <div className="ws-pad-x"><Next>Next: apply a model</Next></div>
    </div>
  );
}

/* ── 4. Models ────────────────────────────────────────────────────────── */
function Models({ uid, ds, e, f, many, narrow, modelFits, plan, setPlan, runs, setRuns, PinBtn, Next, announce }: Ctx) {
  const rowsAll = useMemo(() => applyFilters(ds, f, { area: true }), [ds, f]);
  const d = useMemo(() => deriveCoverage(ds, e, rowsAll), [ds, e, rowsAll]);
  const cov = useMemo(() => (runs.cov && d ? runCoverage(d) : null), [runs.cov, d]);
  const pl = useMemo(() => (runs.plan && cov?.ok ? runPlan(cov.output, plan) : null), [runs.plan, cov, plan]);
  const scope = filterLine(ds, { ...f, area: null });
  const num = (k: keyof PlanParams, lo: number, hi: number) => (ev: ChangeEvent<HTMLInputElement>) => { const v = Math.round(Number(ev.target.value)); if (Number.isFinite(v)) setPlan({ ...plan, [k]: Math.max(lo, Math.min(hi, v)) }); };
  const ready = modelFits.filter((x) => x.state === "ready").length;
  return (
    <div className="ws-pad">
      <Head uid={uid} lead={`Every model in the library, read against this dataset's columns. ${ready ? `${ready} can run on these rows.` : "None can run on these columns; each says what it would need."}`}>Apply a model</Head>
      <ul className="ws-models">
        {modelFits.map(({ spec, state, line }) => (
          <li key={spec.id} data-state={state}>
            <div className="ws-model">
              <div className="ws-model-t">
                <p><b>{spec.name}</b><span className="ws-ver">{spec.versions.length ? versionOf(spec) : "No release"}</span><span className={`ws-st is-${spec.stage}`}>{STAGE_WORD[spec.stage]}</span></p>
                <p className="ws-model-q">{spec.question}</p>
                <p className={`ws-fit is-${state}`}>{state === "ready" ? <Check size={14} aria-hidden /> : null}{line}</p>
              </div>
              <div className="ws-model-a">
                {spec.id === COVERAGE_ID && state === "ready" ? <button type="button" className="ws-btn is-ink" onClick={() => { setRuns((r) => ({ ...r, cov: true })); announce(`Ran ${spec.name} ${versionOf(spec)}.`); }}>{runs.cov ? "Run again" : "Run"}</button> : null}
                {spec.id === PLAN_ID && state === "ready" ? <button type="button" className="ws-btn is-ink" onClick={() => { setRuns({ cov: true, plan: true }); announce(`Ran ${spec.name} ${versionOf(spec)}.`); }}>{runs.plan ? "Run again" : "Run"}</button> : null}
                <Link className="xp-textlink" href={`/capabilities/applied-models/${spec.id}`}>Model card<ArrowRight size={13} aria-hidden /></Link>
              </div>
            </div>

            {spec.id === COVERAGE_ID && cov && d ? (
              <div className="ws-run" aria-live="polite">
                {cov.ok ? <>
                  <p className="ws-run-h"><b>{spec.name} {cov.version}</b><span>{KIND_WORD[spec.kind]} · ran in your browser in {cov.ms < 1 ? "under 1" : Math.round(cov.ms)} ms · {scope}</span></p>
                  <dl className="ws-how">{d.how.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
                  <p className="ws-run-sum"><b>{cov.output.reached} of {cov.output.rows.length}</b> {ds.nouns} {cov.output.reached === 1 ? "has" : "have"} reached {pct(cov.output.target)}. Overall {pct(cov.output.pooled.coverage)}, 95% interval {pct(cov.output.pooled.lower)} to {pct(cov.output.pooled.upper)}.</p>
                  <MiniCoverage out={cov.output} big={!narrow} />
                  <VerdictKey out={cov.output} />
                  {cov.warnings.length ? <ul className="ws-warn">{cov.warnings.slice(0, 3).map((w, i) => <li key={i}>{w.message}</li>)}{cov.warnings.length > 3 ? <li>And {cov.warnings.length - 3} more like these.</li> : null}</ul> : null}
                  <Assumptions a={spec.assumptions} l={spec.limits} />
                  <div className="ws-acts"><PinBtn spec={{ k: "coverage", f: { ...f, area: null }, t: `Coverage by ${ds.noun}` }} /></div>
                </> : <p className="ws-note is-warn">{cov.reason}</p>}
              </div>
            ) : null}

            {spec.id === PLAN_ID && state === "ready" && runs.plan ? (
              <div className="ws-run" aria-live="polite">
                <div className="ws-plan-in">
                  <Field label={`${cap1(many)} in each ${ds.noun}`} hint="Your estimate. These rows hold no population count.">{(id, h) => <input id={id} className="ws-input is-num" type="number" inputMode="numeric" min={1} max={100000} value={plan.pop} aria-describedby={h} onChange={num("pop", 1, 100000)} />}</Field>
                  <Field label="Teams">{(id) => <input id={id} className="ws-input is-num" type="number" inputMode="numeric" min={1} max={50} value={plan.teams} onChange={num("teams", 1, 50)} />}</Field>
                  <Field label="Days">{(id) => <input id={id} className="ws-input is-num" type="number" inputMode="numeric" min={1} max={60} value={plan.days} onChange={num("days", 1, 60)} />}</Field>
                  <Field label="Per team a day">{(id) => <input id={id} className="ws-input is-num" type="number" inputMode="numeric" min={1} max={1000} value={plan.per} onChange={num("per", 1, 1000)} />}</Field>
                </div>
                {pl?.ok ? <>
                  <p className="ws-run-h"><b>{spec.name} {pl.version}</b><span>{KIND_WORD[spec.kind]} · on the coverage result above · {scope}</span></p>
                  <p className="ws-run-sum"><b>{pl.output.used} of {pl.output.budget} team-days</b> to {pl.output.tasks.length} {ds.nouns}: {pl.output.reaching} of {pl.output.rows.length} would reach {pct(pl.output.target)}. Splitting the same days by population, {pl.output.baseline.reaching} would.</p>
                  <MiniPlan out={pl.output} noun={ds.noun} many={many} />
                  <p className="ws-hint">A draft. In the product, Chakra turns an approved plan into field tasks. This demo sends nothing.</p>
                  <Assumptions a={spec.assumptions} l={spec.limits} />
                  <div className="ws-acts"><PinBtn spec={{ k: "plan", f: { ...f, area: null }, p: plan, t: `Draft plan, ${plan.teams} ${plan.teams === 1 ? "team" : "teams"} for ${plan.days} ${plan.days === 1 ? "day" : "days"}` }} /></div>
                </> : pl ? <p className="ws-note is-warn">{pl.reason}</p> : null}
              </div>
            ) : null}
          </li>
        ))}
      </ul>
      <Next>Next: ask Kaju</Next>
    </div>
  );
}

function Assumptions({ a, l }: { a: string[]; l: string[] }) {
  return (
    <div className="ws-assume">
      <p className="xp-cap">Assumes</p>
      <ul>{a.map((x) => <li key={x}>{x}</li>)}</ul>
      <details><summary>Limits</summary><ul>{l.map((x) => <li key={x}>{x}</li>)}</ul></details>
    </div>
  );
}

/* ── 5. Ask Kaju ──────────────────────────────────────────────────────── */
function Kaju({ uid, ds, e, plan, PinBtn, Next, onAsk }: Ctx & { onAsk: () => void }) {
  const [q, setQ] = useState("");
  const [run, setRun] = useState<KRun | null>(null);
  const [shown, setShown] = useState(0);
  const timer = useRef<number | null>(null);
  const qs = useMemo(() => suggestions(ds, e), [ds, e]);
  useEffect(() => () => { if (timer.current) window.clearInterval(timer.current); }, []);
  const submit = (text: string) => {
    const t = text.trim();
    if (!t) return;
    const r = ask(t, { ds, e, plan });
    setQ(t); setRun(r); onAsk();
    if (timer.current) window.clearInterval(timer.current);
    if (reduced()) { setShown(r.steps.length); return; }
    setShown(0);
    let k = 0;
    timer.current = window.setInterval(() => { k += 1; setShown(k); if (k >= r.steps.length && timer.current) { window.clearInterval(timer.current); timer.current = null; } }, 420);
  };
  const done = !!run && shown >= run.steps.length;
  return (
    <div className="ws-pad">
      <Head uid={uid} lead={<>Ask about {title(ds)} in plain words. Every step names the data or the model it used.</>}>Ask Kaju</Head>
      <form className="ws-ask" onSubmit={(ev) => { ev.preventDefault(); submit(q); }}>
        <Sparkles size={18} aria-hidden className="ws-ask-mark" />
        <label htmlFor={`${uid}-q`} className="xp-vh">Ask about this dataset</label>
        <input id={`${uid}-q`} value={q} onChange={(ev) => setQ(ev.target.value)} placeholder={qs[0] ?? "Ask about this dataset"} autoComplete="off" maxLength={200} aria-describedby={`${uid}-rules`} />
        <button type="submit" aria-label="Ask Kaju"><ArrowUp size={17} aria-hidden /></button>
      </form>
      <p className="ws-rules" id={`${uid}-rules`}>In this demo Kaju follows fixed rules in your browser. In the product it uses a model, and nothing it drafts is sent without your approval.</p>
      <div className="ws-sugg" role="group" aria-label="Suggested questions">
        {qs.map((s) => <button key={s} type="button" className="xp-chip" onClick={() => submit(s)}>{s}</button>)}
      </div>

      {run ? (
        <div className="ws-kaju" key={run.q + run.steps.length}>
          <p className="ws-kaju-q">{run.q}</p>
          <ol className="ws-kaju-steps" aria-label="Kaju's steps">
            {run.steps.map((s, i) => (
              <li key={i} data-on={i < shown || undefined} aria-hidden={i >= shown || undefined}>
                <i aria-hidden>{i < shown ? <Check size={12} /> : null}</i>
                <span>{s.text}</span><em>{s.src}</em>
              </li>
            ))}
          </ol>
          <div aria-live="polite">
            {done ? (
              <div className="ws-kaju-a" data-ok={run.ok || undefined}>
                <p>{run.answer}</p>
                {!run.ok && run.answer !== CAN_ANSWER ? null : null}
                {run.pin ? (
                  <div className="ws-kaju-obj">
                    <p className="ws-kaju-k"><span>{PIN_KIND[run.pin.k]}</span>{run.pin.t}</p>
                    <PinBody pin={run.pin} ds={ds} e={e} />
                    <div className="ws-acts"><PinBtn spec={run.pin} /></div>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      ) : (
        <p className="ws-empty">Choose a question above, or write your own. {CAN_ANSWER.replace(/^I can/, "Kaju can")}</p>
      )}
      <Next>Next: the dashboard</Next>
    </div>
  );
}

/* ── 6. Dashboard ─────────────────────────────────────────────────────── */
function Dashboard({ uid, ds, e, pins, setPins, name, go, Next, announce }: Ctx & { pins: Pin[]; setPins: (u: Pin[] | ((p: Pin[]) => Pin[])) => void; name: string }) {
  const move = (id: string, d: -1 | 1) => {
    setPins((p) => {
      const i = p.findIndex((x) => x.id === id), j = i + d;
      if (i < 0 || j < 0 || j >= p.length) return p;
      const out = [...p]; [out[i], out[j]] = [out[j], out[i]];
      announce(`Moved to position ${j + 1} of ${p.length}.`);
      return out;
    });
    requestAnimationFrame(() => {
      const b = document.getElementById(`${uid}-${d < 0 ? "up" : "dn"}-${id}`) as HTMLButtonElement | null;
      (b && !b.disabled ? b : document.getElementById(`${uid}-${d < 0 ? "dn" : "up"}-${id}`))?.focus();
    });
  };
  const remove = (id: string, t: string) => { setPins((p) => p.filter((x) => x.id !== id)); announce(`Removed ${t} from the dashboard.`); };
  return (
    <div className="ws-pad">
      <Head uid={uid} lead={pins.length ? <>{name || "Untitled project"}: {pins.length} {pins.length === 1 ? "item" : "items"} on {title(ds)}. Each is drawn again from the rows, so it follows the data.</> : undefined}>Dashboard</Head>
      {pins.length ? (
        <ol className="ws-dash">
          {pins.map((p, i) => (
            <li key={p.id} className={`ws-tile is-${p.k}`}>
              <header>
                <span className="ws-tile-k">{PIN_KIND[p.k]}</span>
                <h4>{p.t}</h4>
                <p>{filterLine(ds, p.f)}</p>
              </header>
              <div className="ws-tile-b"><PinBody pin={p} ds={ds} e={e} /></div>
              <footer>
                <button type="button" id={`${uid}-up-${p.id}`} className="ws-icon" onClick={() => move(p.id, -1)} disabled={i === 0} aria-label={`Move ${p.t} earlier`}><MoveUp size={16} aria-hidden /></button>
                <button type="button" id={`${uid}-dn-${p.id}`} className="ws-icon" onClick={() => move(p.id, 1)} disabled={i === pins.length - 1} aria-label={`Move ${p.t} later`}><MoveDown size={16} aria-hidden /></button>
                <button type="button" className="ws-icon is-x" onClick={() => remove(p.id, p.t)} aria-label={`Remove ${p.t}`}><X size={16} aria-hidden /></button>
              </footer>
            </li>
          ))}
        </ol>
      ) : (
        <div className="ws-empty is-box">
          <p>Nothing pinned yet. Pin a view from Explore, a model run from Models, or an answer from Kaju.</p>
          <div className="ws-acts">
            <button type="button" className="ws-btn is-line" onClick={() => go("explore", true)}>Go to Explore</button>
            <button type="button" className="ws-btn is-line" onClick={() => go("kaju", true)}>Ask Kaju</button>
          </div>
        </div>
      )}
      <Next>Next: share</Next>
    </div>
  );
}

/* ── 7. Share ─────────────────────────────────────────────────────────── */
function Share({ uid, ds, base, e, f, m, view, plan, rows, pins, name, link, setLink, announce }: Ctx & { pins: Pin[]; name: string; link: string | null; setLink: (s: string | null) => void }) {
  const [copied, setCopied] = useState<"ok" | "manual" | null>(null);
  const input = useRef<HTMLInputElement | null>(null);
  const isFile = base.kind === "file";
  const copy = async () => {
    const hash = encode({ name: name || "Untitled project", d: isFile ? "file" : base.id, e, f, m: m.id, v: view, pins, p: plan });
    const url = `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`;
    window.history.replaceState(null, "", hash);
    setLink(url);
    try { await navigator.clipboard.writeText(url); setCopied("ok"); announce("Link copied."); }
    catch { setCopied("manual"); announce("Copy the link from the box."); requestAnimationFrame(() => input.current?.select()); }
  };
  const download = () => {
    const url = URL.createObjectURL(new Blob([toCsv({ ...ds, rows })], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url; a.download = `${(name || "project").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "project"}-${rows.length}-rows.csv`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce(`Downloaded ${rows.length} rows as CSV.`);
  };
  return (
    <div className="ws-pad">
      <Head uid={uid} lead="Share the project as a link, or take the rows with you.">Share</Head>
      <div className="ws-share">
        <section aria-labelledby={`${uid}-l`}>
          <h4 id={`${uid}-l`}>A link to this view</h4>
          <p className="ws-hint">The link holds the settings, not the data: {isFile ? "your file's column choices" : `which sample, ${title(base)}`}, the entity, the filters ({filterLine(ds, f)}) and {pins.length} {pins.length === 1 ? "pin" : "pins"}. {isFile ? "Your file is not included. Uploaded data never leaves your browser, so whoever opens the link opens the same file to see it." : "Opening it rebuilds the sample in the browser."}</p>
          <div className="ws-acts"><button type="button" className="ws-btn is-ink" onClick={copy}><Copy size={15} aria-hidden />Copy link</button></div>
          {link ? (
            <div className="ws-link">
              <label htmlFor={`${uid}-link`} className="xp-vh">Link to this view</label>
              <input id={`${uid}-link`} ref={input} readOnly value={link} onFocus={(ev) => ev.currentTarget.select()} />
              <p className="ws-hint" role="status">{copied === "ok" ? "Copied. Open it in a new tab to see the project come back." : copied === "manual" ? "Your browser did not allow copying. Select the link and copy it." : ""}</p>
            </div>
          ) : null}
        </section>
        <section aria-labelledby={`${uid}-c`}>
          <h4 id={`${uid}-c`}>The rows as CSV</h4>
          <p className="ws-hint">{int(rows.length)} {rows.length === 1 ? ds.records.replace(/s$/, "") : ds.records} in the current filters ({filterLine(ds, f)}), every column. Made in your browser.</p>
          <div className="ws-acts"><button type="button" className="ws-btn is-line" onClick={download}><Download size={15} aria-hidden />Download CSV</button></div>
        </section>
      </div>
      <p className="ws-gov">In the product, a project will be shared under the same rules as data requests today: by role, with every access recorded.</p>
    </div>
  );
}

export default Workspace;
