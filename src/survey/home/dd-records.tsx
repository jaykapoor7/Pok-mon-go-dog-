"use client";

/* ════════════════════════════════════════════════════════════════════
   Real-world data: separate observations from separate sources become
   connected histories, and the histories become a research dataset.
   The records are a small labelled sample. A visitor's own CSV is read
   in the browser and its columns are mapped to entity, time and place;
   nothing is sent anywhere.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { readCsvFile } from "../studio/data";
import type { Loaded } from "../studio/model";

type Src = "census" | "campaign" | "lab" | "field" | "clinic" | "hospital";
const SRC: Record<Src, { label: string; c: string }> = {
  census: { label: "Livestock census", c: "#a16207" },
  campaign: { label: "Vaccination programme", c: "#007c78" },
  lab: { label: "Laboratory", c: "#4338ca" },
  field: { label: "Field survey", c: "#c2410c" },
  clinic: { label: "Veterinary clinic", c: "#0756d6" },
  hospital: { label: "Hospital", c: "#9d174d" },
};
const SOURCES = Object.keys(SRC) as Src[];

type Ev = { d: string; s: Src; t: string };
type Ent = { id: string; name: string; kind: string; place: string; events: Ev[] };
const ENTS: Ent[] = [
  { id: "herd", name: "Herd HV-118", kind: "Cattle, 42 head", place: "Block 3", events: [
    { d: "2023-03", s: "census", t: "Counted in the census, 42 head" },
    { d: "2023-10", s: "campaign", t: "Foot-and-mouth vaccination, 40 head" },
    { d: "2024-02", s: "lab", t: "Brucellosis serology, negative" },
    { d: "2025-06", s: "field", t: "Lameness reported in 6 animals" },
    { d: "2025-06", s: "clinic", t: "Examined and treated" },
    { d: "2025-08", s: "field", t: "Follow-up visit, recovered" },
  ] },
  { id: "farm", name: "Poultry farm PF-07", kind: "Layers, 6,000 birds", place: "Block 3", events: [
    { d: "2023-01", s: "census", t: "Registered, 6,000 birds" },
    { d: "2023-09", s: "campaign", t: "Newcastle disease vaccination" },
    { d: "2024-12", s: "field", t: "Mortality above normal reported" },
    { d: "2024-12", s: "lab", t: "Avian influenza test, negative" },
    { d: "2025-03", s: "field", t: "Biosecurity inspection passed" },
  ] },
  { id: "ward", name: "Ward 12", kind: "Urban area, 3.1 km²", place: "City", events: [
    { d: "2023-02", s: "field", t: "Dog population survey, 312 counted" },
    { d: "2024-03", s: "campaign", t: "Rabies vaccination round, 64% reached" },
    { d: "2024-09", s: "hospital", t: "Animal bite cases recorded" },
    { d: "2025-04", s: "lab", t: "Rabies confirmed in a brain sample" },
    { d: "2025-05", s: "campaign", t: "Ring vaccination around the case" },
  ] },
];
const Y0 = 2023, Y1 = 2026;
const at = (d: string) => { const [y, m] = d.split("-").map(Number); return ((y - Y0) * 12 + (m - 1)) / ((Y1 - Y0) * 12); };
const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const when = (d: string) => { const [y, m] = d.split("-").map(Number); return `${MONTH[m - 1]} ${y}`; };

const ROLE: Record<string, string> = { id: "Entity", date: "Time", lat: "Place", lon: "Place", category: "Attribute", number: "Measure", text: "Note" };

export function Records() {
  const [off, setOff] = useState<Set<Src>>(new Set());
  const [view, setView] = useState<"histories" | "dataset">("histories");
  const [sel, setSel] = useState<string>("herd");
  const [hot, setHot] = useState<string | null>(null);
  const [file, setFile] = useState<{ ds: Loaded; name: string } | { error: string } | null>(null);
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const stream = useMemo(() => ENTS.flatMap((e) => e.events.map((v, i) => ({ ...v, key: `${e.id}-${i}`, ent: e }))).filter((v) => !off.has(v.s)).sort((a, b) => b.d.localeCompare(a.d)), [off]);
  const ent = ENTS.find((e) => e.id === sel)!;
  const toggle = (s: Src) => setOff((o) => { const n = new Set(o); if (n.has(s)) n.delete(s); else n.add(s); return n; });
  const take = async (f: File | undefined) => {
    if (!f) return;
    const r = await readCsvFile(f);
    setFile(r.ok ? { ds: r.dataset, name: f.name } : { error: r.message });
  };

  return (
    <div className="dd-rec">
      <div className="dd-bar">
        <p className="dd-bar-t">Sources</p>
        <ul className="dd-srcs">
          {SOURCES.map((s) => (
            <li key={s}><button type="button" aria-pressed={!off.has(s)} onClick={() => toggle(s)}><i style={{ background: SRC[s].c }} />{SRC[s].label}</button></li>
          ))}
        </ul>
        <span className="dd-tag">Sample records</span>
      </div>

      <div className="dd-rec-body">
        <div className="dd-stream" aria-label="Observations as they arrive, newest first">
          <p className="dd-col-h">Observations</p>
          <ol>
            {stream.slice(0, 9).map((v) => (
              <li key={v.key} className={hot === v.key ? "is-hot" : v.ent.id === sel ? "is-sel" : undefined} onMouseEnter={() => setHot(v.key)} onMouseLeave={() => setHot(null)}>
                <button type="button" onClick={() => setSel(v.ent.id)}>
                  <i style={{ background: SRC[v.s].c }} aria-hidden />
                  <span><b>{v.t}</b><em>{when(v.d)} · {SRC[v.s].label}</em></span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        <div className="dd-hist">
          <div className="dd-hist-top">
            <p className="dd-col-h">{view === "histories" ? "Connected histories" : "Research dataset"}</p>
            <div className="dd-seg" role="group" aria-label="View">
              <button type="button" aria-pressed={view === "histories"} onClick={() => setView("histories")}>Histories</button>
              <button type="button" aria-pressed={view === "dataset"} onClick={() => setView("dataset")}>As a dataset</button>
            </div>
          </div>

          {view === "histories" ? (
            <>
              <div className="dd-lanes">
                <div className="dd-axis" aria-hidden>{[2023, 2024, 2025, 2026].map((y) => <span key={y} style={{ left: `${at(`${y}-01`) * 100}%` }}>{y}</span>)}</div>
                {ENTS.map((e) => {
                  const evs = e.events.map((v, i) => ({ ...v, key: `${e.id}-${i}` })).filter((v) => !off.has(v.s));
                  return (
                    <button key={e.id} type="button" className={`dd-lane${sel === e.id ? " is-on" : ""}`} aria-pressed={sel === e.id} onClick={() => setSel(e.id)}>
                      <span className="dd-lane-n"><b>{e.name}</b><em>{e.kind} · {e.place}</em></span>
                      <span className="dd-lane-t" aria-hidden>
                        {evs.length > 1 ? <i className="dd-lane-line" style={{ left: `${at(evs[0].d) * 100}%`, width: `${(at(evs.at(-1)!.d) - at(evs[0].d)) * 100}%` }} /> : null}
                        {evs.map((v) => <i key={v.key} className={`dd-dot${hot === v.key ? " is-hot" : ""}`} style={{ left: `${at(v.d) * 100}%`, background: SRC[v.s].c }} />)}
                      </span>
                    </button>
                  );
                })}
                <p className="dd-rel" aria-hidden><span>Herd HV-118</span> and <span>Poultry farm PF-07</span> share Block 3</p>
              </div>
              <ol className="dd-events" aria-label={`History of ${ent.name}`}>
                {ent.events.filter((v) => !off.has(v.s)).map((v, i) => (
                  <li key={i}><i style={{ background: SRC[v.s].c }} aria-hidden /><time>{when(v.d)}</time><span>{v.t}</span><em>{SRC[v.s].label}</em></li>
                ))}
              </ol>
            </>
          ) : (
            <div className="dd-table" role="region" aria-label="Research dataset" tabIndex={0}>
              <table>
                <thead><tr><th>Entity</th><th>Type</th><th>Place</th><th>First record</th><th>Records</th><th>Sources</th><th>Latest</th></tr></thead>
                <tbody>
                  {ENTS.map((e) => {
                    const evs = e.events.filter((v) => !off.has(v.s));
                    return (
                      <tr key={e.id} className={sel === e.id ? "is-on" : undefined}>
                        <th scope="row">{e.name}</th><td>{e.kind}</td><td>{e.place}</td>
                        <td>{evs[0] ? when(evs[0].d) : "None"}</td><td className="is-n">{evs.length}</td>
                        <td>{new Set(evs.map((v) => v.s)).size}</td><td>{evs.at(-1)?.t ?? "None"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <div
        className={`dd-drop${over ? " is-over" : ""}`}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); void take(e.dataTransfer.files?.[0]); }}
      >
        {file && "ds" in file ? (
          <div className="dd-map">
            <p><b>{file.name}</b> {file.ds.rows.length.toLocaleString("en-GB")} rows, {file.ds.meta.columns.length} columns. Read in your browser.</p>
            <ul>{file.ds.meta.columns.slice(0, 8).map((c) => <li key={c.key}><span>{c.label}</span><em>{ROLE[c.type] ?? "Note"}</em></li>)}</ul>
            <Link href="/studio" className="sy-link">Open it in the Data Explorer</Link>
          </div>
        ) : (
          <p>
            <b>Bring your own data.</b> Drop a CSV here, or <button type="button" className="dd-pick" onClick={() => input.current?.click()}>choose a file</button>, to see its columns mapped to entities, time and place. The file stays in your browser.
            {file && "error" in file ? <span className="dd-err" role="alert">{file.error}</span> : null}
          </p>
        )}
        <input ref={input} type="file" accept=".csv,text/csv" hidden onChange={(e) => void take(e.target.files?.[0])} />
      </div>
    </div>
  );
}
