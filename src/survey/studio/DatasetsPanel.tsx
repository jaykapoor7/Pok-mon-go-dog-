"use client";

/* Datasets: the project's tables. Add one from a CSV, a sample or a query; read its rows; correct a column's type. */

import { useEffect, useRef, useState } from "react";
import { Download, FileUp, Map as MapIcon, Table2, Trash2 } from "lucide-react";
import { CAP_LINE, coords, readCsvFile, samples, toCsv } from "./data";
import { DataTable } from "./DataTable";
import { newLayer } from "./layers";
import type { Loaded } from "./model";
import { Btn, Confirm, Empty, Menu, Name, Note, count } from "./ui";
import { download, fileSlug, type Studio } from "./useStudio";

const ORIGIN = { csv: "CSV file", sample: "Sample", sql: "Query result" } as const;

export function DatasetsPanel({ studio, go }: { studio: Studio; go: (section: "sql" | "map") => void }) {
  const { project, datasets } = studio;
  const [current, setCurrent] = useState<string | null>(null);
  const [message, setMessage] = useState<{ tone: "ok" | "warn"; text: string } | null>(null);
  const [asking, setAsking] = useState(false);
  const [over, setOver] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const ds: Loaded | undefined = datasets.find((d) => d.meta.id === current) ?? datasets[0];
  useEffect(() => { setAsking(false); }, [ds?.meta.id]);
  if (!project) return null;

  const addFile = async (f: File) => {
    const res = await readCsvFile(f);
    if (!res.ok) { setMessage({ tone: "warn", text: res.message }); return; }
    const meta = await studio.addDataset(res.dataset);
    if (meta) { setCurrent(meta.id); setMessage({ tone: "ok", text: `Added ${meta.name}. ${res.note}` }); }
  };
  const addSample = async (id: string) => {
    const s = samples().find((x) => x.id === id);
    if (!s) return;
    const meta = await studio.addDataset(s.make());
    if (meta) { setCurrent(meta.id); setMessage(null); }
  };
  const mapIt = (d: Loaded) => {
    const layer = newLayer(d, "points", project.map.layers);
    if (layer) studio.update((p) => ({ ...p, map: { ...p.map, layers: [layer, ...p.map.layers] } }));
    go("map");
  };

  const adders = (
    <>
      <Btn tone="ink" small icon={<FileUp size={15} aria-hidden />} onClick={() => file.current?.click()} data-t="add-csv">Add a CSV</Btn>
      <Menu small label="Add a sample" t="add-sample" align="right" items={samples().map((s) => ({ label: s.name.replace(/\s*\(sample\)$/i, ""), hint: s.describe, onPick: () => void addSample(s.id) }))} />
      <Btn small onClick={() => go("sql")}>From a query</Btn>
      <input ref={file} type="file" accept=".csv,.tsv,.txt,text/csv" className="sy-vh" tabIndex={-1} aria-label="Choose a CSV file" data-t="csv-input" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void addFile(f); }} />
    </>
  );

  return (
    <div className={`st-page st-datasets${over ? " is-over" : ""}`}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setOver(true); } }} onDragLeave={() => setOver(false)}
      onDrop={(e) => { e.preventDefault(); setOver(false); const f = e.dataTransfer.files?.[0]; if (f) void addFile(f); }}>
      <aside className="st-side" aria-label="Datasets in this project">
        <h2 className="st-h">Datasets</h2>
        {datasets.length ? (
          <ul className="st-list" data-t="dataset-list">
            {datasets.map((d) => (
              <li key={d.meta.id}><button type="button" aria-current={d.meta.id === ds?.meta.id ? "true" : undefined} onClick={() => setCurrent(d.meta.id)}><b>{d.meta.name}</b><span>{count(d.rows.length, "row")} · {count(d.meta.columns.length, "column")}</span></button></li>
            ))}
          </ul>
        ) : null}
        {datasets.length ? <div className="st-side-acts">{adders}</div> : null}
        <p className="st-fine">{CAP_LINE}</p>
      </aside>

      <div className="st-main">
        {message ? <Note tone={message.tone} onClose={() => setMessage(null)}>{message.text}</Note> : null}
        {ds ? (
          <>
            <header className="st-ds-head">
              <div>
                <Name as="h2" className="st-title" value={ds.meta.name} label="Dataset name" onSave={(name) => studio.patchDataset(ds.meta.id, (m) => ({ ...m, name }))} />
                <p className="st-lead">{ORIGIN[ds.meta.origin.kind]} · {count(ds.rows.length, "row")} · {count(ds.meta.columns.length, "column")}{ds.meta.note ? `. ${ds.meta.note}` : ""}</p>
              </div>
              <div className="st-acts">
                {coords(ds.meta.columns) ? <Btn small icon={<MapIcon size={15} aria-hidden />} onClick={() => mapIt(ds)}>Add to map</Btn> : null}
                <Btn small tone="quiet" icon={<Download size={15} aria-hidden />} aria-label={`Download ${ds.meta.name} as CSV`} title="Download as CSV" onClick={() => download(`${fileSlug(ds.meta.name)}.csv`, toCsv(ds), "text/csv")} />
                <Btn small tone="quiet" icon={<Trash2 size={15} aria-hidden />} aria-label={`Delete ${ds.meta.name}`} title="Delete" onClick={() => setAsking(true)} />
              </div>
            </header>
            {asking ? <Confirm what={`Delete “${ds.meta.name}”? Layers drawn from it are removed with it.`} onNo={() => setAsking(false)} onYes={() => { setAsking(false); void studio.removeDataset(ds.meta.id); setCurrent(null); }} /> : null}
            {!coords(ds.meta.columns) ? <p className="st-fine">To put this dataset on the map, set one column&apos;s type to Latitude and another to Longitude.</p> : null}
            <DataTable key={ds.meta.id} columns={ds.meta.columns} rows={ds.rows} label={ds.meta.name} onType={(key, type) => studio.patchDataset(ds.meta.id, (m) => ({ ...m, columns: m.columns.map((c) => (c.key === key ? { ...c, type } : c)) }))} />
          </>
        ) : (
          <Empty mark={<Table2 size={26} />} title="Add the first dataset" actions={adders}>
            Drop a CSV anywhere on this screen, or choose one. Column types are inferred and can be corrected in the table header. The file is read in this browser.
          </Empty>
        )}
      </div>
    </div>
  );
}
