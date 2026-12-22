"use client";

import { useEffect, useMemo, useState } from "react";
import { latLngToCell } from "h3-js";
import { Check, Download } from "lucide-react";
import { getSupabase } from "@/lib/supabase";
import { areaRows, pct } from "@/research/analysis";
import { areaTable } from "@/research/export";
import { FIELDS, cleanGeo, cleanRows, exampleCsv, guessMapping, ingest, parseCsv, toCsv, type Clean, type Mapping } from "@/research/ingest";
import { FilePick } from "../../kit";
import { Block, DataTable, Figures, More, Page, Unknown, Views } from "./ui";
import { nice, num, useLab } from "./data";

const LIMIT = 2_000_000;
function save(name: string, type: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type })), a = document.createElement("a");
  a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
/** The button itself says the file was handed over, then goes back to what it was. */
function Save({ children, onClick }: { children: string; onClick: () => void }) {
  const [done, setDone] = useState(0);
  useEffect(() => { if (!done) return; const t = setTimeout(() => setDone(0), 1600); return () => clearTimeout(t); }, [done]);
  return <button type="button" className="nx-btn is-quiet lb-save" data-done={done ? "" : undefined} onClick={() => { onClick(); setDone((n) => n + 1); }}><span className="lb-swap" aria-hidden><Download size={14} /><Check size={14} /></span>{children}<span className="lb-hide" role="status">{done ? "Downloaded" : ""}</span></button>;
}

type File_ = { name: string; example: boolean; text: string };
export function DataSection() {
  const { d, sets } = useLab(), example = useMemo<File_>(() => ({ name: "example-field-export.csv", example: true, text: exampleCsv(d) }), [d]);
  const [file, setFile] = useState(example), [error, setError] = useState<string | null>(null), table = useMemo(() => parseCsv(file.text), [file]);
  const [map, setMap] = useState<Mapping>(() => guessMapping(table.header));
  const lacking = FIELDS.filter((f) => f.need && map[f.key] === undefined), out = useMemo(() => (lacking.length ? null : ingest(d, table, map, (lat, lng) => latLngToCell(lat, lng, 8))), [d, table, map, lacking.length]);
  const open = (f: File_) => { const t = parseCsv(f.text); if (t.header.length < 2 || !t.rows.length) { setError("That file has no table that can be read. Use a CSV file with a heading row."); return; } setError(null); setFile(f); setMap(guessMapping(t.header)); };
  const pick = async ([f]: File[]) => { if (f.size > LIMIT) { setError("That file is over 2 MB. Try a smaller part of it."); return; } open({ name: f.name, example: false, text: await f.text() }); };
  /* Which columns were changed, and by which rule: the trace a reviewer needs before trusting the clean rows. */
  const rules = useMemo(() => { const m = new Map<string, { rule: string; field: string; n: number; was: string; now: string }>(); out?.clean.forEach((c) => c.changes.forEach((x) => { const e = m.get(x.field + x.rule); if (e) e.n++; else m.set(x.field + x.rule, { ...x, n: 1 }); })); return [...m.values()].sort((a, b) => b.n - a.n); }, [out]);
  const stem = file.name.replace(/\.[^.]*$/, "");
  return (
    <Page title="Data and integration" lead="Take the data out, try a file of your own, or see where everything here comes from.">
      <Views label="Data and integration" items={[
        { id: "out", label: "Take data out", node: <><Block title="Take the data out" note="One row per area. Every row says it is simulated, and every column name starts with recorded or estimated.">
        <div className="lb-acts">
          <Save onClick={() => save("junewell-simulated-areas.csv", "text/csv", toCsv(areaTable(areaRows(d))))}>Areas, CSV</Save>
          <Save onClick={() => { const rows = areaTable(areaRows(d)); save("junewell-simulated-areas.geojson", "application/geo+json", JSON.stringify({ type: "FeatureCollection", features: d.areas.map((a, i) => ({ type: "Feature", id: a.code, geometry: a.geometry, properties: rows[i] })) })); }}>Areas, GeoJSON</Save>
          <Save onClick={() => save("junewell-simulated-surveys.csv", "text/csv", toCsv(d.surveys.map((s) => ({ simulated: true, ...s }))))}>Sighting surveys, CSV</Save>
        </div>
      </Block>
      <Api /></> },
        { id: "in", label: "Bring a file in", node: <Block title="Bring a file in" method="ingestion" methodLabel="Rules" note={<><b>Demonstration, not a live integration.</b> No outside system is connected. The example is an invented export with the faults such files usually carry. A file you choose is read in this browser and is not sent anywhere.</>}
        action={<span className="lb-acts">{file.example ? null : <button type="button" className="nx-btn is-quiet" onClick={() => open(example)}>Use the example</button>}<FilePick label="Choose a CSV file" accept=".csv,text/csv" onFiles={(f) => void pick(f)} /></span>}>
        {error ? <p className="lb-error" role="alert">{error}</p> : null}
        <ol className="lb-steps">
          <li><h3>Read</h3><p>{file.name}: {num(table.rows.length)} rows and {table.header.length} columns.{table.cut ? " Only the first 5,000 rows are used." : ""}</p></li>
          <li><h3>Match columns</h3><p>Guessed from the headings. Change any that are wrong.</p>
            <div className="lb-form">{FIELDS.map((f) => <label key={f.key}><span>{f.label}{f.need ? ", needed" : ""}</span><select value={map[f.key] ?? ""} aria-invalid={(f.need && map[f.key] === undefined) || undefined} onChange={(e) => setMap({ ...map, [f.key]: e.target.value === "" ? undefined : Number(e.target.value) })}><option value="">Not in this file</option>{table.header.map((h, i) => <option key={i} value={i}>{h || `Column ${i + 1}`}</option>)}</select></label>)}</div>
            {lacking.length ? <p className="lb-error" role="alert">Choose a column for {lacking.map((f) => f.label.toLowerCase()).join(", ")} to go on.</p> : null}</li>
          {out ? <>
            <li><h3>Normalise</h3><p>{rules.length ? "Each change keeps what the value was." : "No value needed changing."}</p>
              {rules.length ? <More title="Every change"><DataTable caption="Values changed, by rule" rows={rules} id={(r) => r.field + r.rule} columns={[{ key: "f", label: "Field", cell: (r) => r.field }, { key: "r", label: "Rule", cell: (r) => r.rule }, { key: "n", label: "Rows", num: true, cell: (r) => num(r.n) }, { key: "e", label: "Example", cell: (r) => <span className="lb-wide">{r.was} became {r.now || "empty"}</span> }]} /></More> : null}</li>
            <li><h3>Set aside</h3><p>{out.held.length ? `${out.held.length} rows cannot be used and are held with the reason. ` : "No row had to be held. "}{out.repeats ? `${out.repeats} are repeats of another row: same day, within 25 m, no trait that disagrees. The first is kept.` : "No repeats found."}</p>
              {out.held.length ? <More title="The rows held"><DataTable caption="Rows held" rows={out.held} id={(h) => String(h.line)} columns={[{ key: "l", label: "Line", cell: (h) => h.line }, { key: "w", label: "Why", cell: (h) => h.reason }, { key: "r", label: "As received", cell: (h) => <span className="lb-wide">{h.raw.join(", ")}</span> }]} /></More> : null}</li>
            <li><h3>Place and compare</h3><p>{num(out.inArea)} of {num(out.kept.length)} rows fall inside a demonstration area. {num(out.matched)} resemble an animal already on the register, for a person to check.</p>
              <More title="The clean rows"><DataTable<Clean> caption="Clean rows" rows={out.kept} cap={6} id={(c) => String(c.line)} columns={[{ key: "i", label: "Record", cell: (c) => c.id }, { key: "d", label: "Date", cell: (c) => nice(c.date), sort: (c) => c.date }, { key: "a", label: "Area", cell: (c) => c.area ?? <Unknown>Outside</Unknown>, sort: (c) => c.area }, { key: "h", label: "H3 cell, level 8", cell: (c) => c.h3 }, { key: "s", label: "Sex", cell: (c) => (c.sex === "unknown" ? <Unknown>Not recorded</Unknown> : c.sex) }, { key: "c", label: "Coat", cell: (c) => c.colours.join(", ") || <Unknown>Not recorded</Unknown> }, { key: "m", label: "Possible match", cell: (c) => (c.match ? `${c.match.id}, score ${c.match.score.toFixed(2)}` : "None") }]} /></More></li>
            <li><h3>Check quality</h3><ul className="lb-meters">{out.filled.map((f) => <li key={f.label}><span>{f.label} filled in</span><b className="num">{f.of ? pct(f.have / f.of) : ""}</b><i aria-hidden><i style={{ width: f.of ? pct(f.have / f.of, 1) : 0 }} /></i></li>)}</ul></li>
            <li><h3>Take the clean rows</h3><p>{num(out.kept.length)} of {num(out.read)} rows.{file.example ? " The example is invented." : ""}</p><div className="lb-acts"><Save onClick={() => save(`${stem}-clean.csv`, "text/csv", toCsv(cleanRows(out).map((r) => (file.example ? { simulated: true, ...r } : r))))}>Clean rows, CSV</Save><Save onClick={() => save(`${stem}-clean.geojson`, "application/geo+json", JSON.stringify(cleanGeo(out)))}>Clean rows, GeoJSON</Save></div></li>
          </> : null}
        </ol>
      </Block> },
        { id: "provenance", label: "Where it comes from", node: <><Block id="provenance" title="Provenance" note="What each dataset is and where it came from. No partner’s animal records are here.">
        {sets.map((s) => <div key={s.slug} className="lb-prov"><h3 className="lb-h3">{s.title}</h3><dl className="lb-dl"><div><dt>Kind</dt><dd>{s.kind === "simulated" ? "Simulated" : s.kind === "published" ? "Published by others" : "Partner"}</dd></div><div><dt>Version</dt><dd>{s.version}</dd></div>{Object.entries(s.provenance).map(([k, v]) => <div key={k}><dt>{k.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase())}</dt><dd>{v}</dd></div>)}</dl></div>)}
      </Block>
          <More title="What the simulated dataset holds"><Figures items={[
        { label: "Animals", kind: "record", value: num(d.animals.length) }, { label: "Vaccinations", kind: "record", value: num(d.vaccinations.length) }, { label: "Sterilisations", kind: "record", value: num(d.sterilisations.length) }, { label: "Sighting surveys", kind: "record", value: num(d.surveys.length) }, { label: "Bites", kind: "record", value: num(d.bites.length) }, { label: "Suspect animals", kind: "record", value: num(d.cases.length) },
      ]} /><p className="lb-note">{nice(d.from)} to {nice(d.asOf)}.</p></More></> },
      ]} />
    </Page>
  );
}

function Api() {
  const [said, setSaid] = useState<string | null>(null), [busy, setBusy] = useState(false), [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const run = async () => {
    setBusy(true); setSaid(null);
    try {
      const t = (await getSupabase()?.auth.getSession())?.data.session?.access_token, r = await fetch("/api/research/areas", { headers: { Authorization: `Bearer ${t}` } }), j = (await r.json()) as { error?: string; areas?: object[] };
      setSaid(r.ok ? `${r.status}. ${j.areas?.length} areas. The first:\n${JSON.stringify(j.areas?.[0], null, 2)}` : `${r.status}. ${j.error ?? "Refused."}`);
    } catch { setSaid("The request did not reach Junewell. Check your connection."); }
    setBusy(false);
  };
  return (
    <Block title="API" note="The same area table, as JSON, CSV or GeoJSON (add ?format=csv or ?format=geojson). It answers only to a signed-in session with live access, and closes when your access does. There are no separate API keys yet." action={<button type="button" className="nx-btn is-quiet" disabled={busy} onClick={() => void run()}>{busy ? "Asking…" : "Try it"}</button>}>
      <pre className="lb-code" tabIndex={0} aria-label="Example request">{`GET ${origin}/api/research/areas\nAuthorization: Bearer <your session token>`}</pre>
      {said ? <pre className="lb-code" tabIndex={0} role="status" aria-label="Response">{said}</pre> : null}
    </Block>
  );
}
