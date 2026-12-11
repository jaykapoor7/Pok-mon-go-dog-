"use client";

/* Projects: every project kept in this browser, and the way in for a first visit. */

import { useRef, useState } from "react";
import { Copy, Download, FolderOpen, Plus, Trash2, Upload } from "lucide-react";
import { samples } from "./data";
import { Btn, Confirm, Menu, Name, ago, count } from "./ui";
import type { Studio } from "./useStudio";

export function ProjectsPanel({ studio, go }: { studio: Studio; go: (section: "datasets" | "map") => void }) {
  const { projects, project } = studio;
  const file = useRef<HTMLInputElement>(null);
  const [asking, setAsking] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const start = async (sampleId?: string) => { setBusy(true); const p = await studio.create(undefined, sampleId); setBusy(false); if (p) go(sampleId ? "map" : "datasets"); };
  const sampleItems = samples().map((s) => ({ label: s.name.replace(/\s*\(sample\)$/i, ""), hint: s.describe, onPick: () => void start(s.id) }));
  const importer = <input ref={file} type="file" accept=".json,application/json" className="sy-vh" tabIndex={-1} aria-label="Import a project file" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void studio.importFile(f).then(() => go("datasets")); }} />;

  return (
    <div className="st-page st-projects">
      <header className="st-bar">
        <div className="st-bar-l"><h2 className="st-title">Projects</h2></div>
        <div className="st-acts">
          <Btn tone="ink" small icon={<Plus size={15} aria-hidden />} disabled={busy} onClick={() => void start()} data-t="new-project">New project</Btn>
          <Menu small label="Open a sample" items={sampleItems} align="right" t="open-sample" />
          <Btn small icon={<Upload size={15} aria-hidden />} onClick={() => file.current?.click()}>Import</Btn>
          {importer}
        </div>
      </header>

      {projects.length ? (
        <ul className="st-projlist" data-t="projects">
          {projects.map((p) => {
            const open = project?.id === p.id;
            return (
              <li key={p.id} className={open ? "is-open" : ""}>
                <div className="st-proj-main">
                  <Name value={p.name} label="Project name" onSave={(n) => void studio.rename(p.id, n)} className="st-proj-name" />
                  <p>{count(p.datasets, "dataset")} · {count(p.dashboards, "dashboard")} · {count(p.runs, "model run")} · changed {ago(p.updatedAt)}</p>
                </div>
                {asking === p.id ? (
                  <Confirm what={`Delete “${p.name}” and its datasets from this browser?`} onNo={() => setAsking(null)} onYes={() => { setAsking(null); void studio.remove(p.id); }} />
                ) : (
                  <div className="st-proj-acts">
                    {open ? <span className="st-chip">Open</span> : <Btn small icon={<FolderOpen size={15} aria-hidden />} onClick={() => void studio.open(p.id).then((ok) => { if (ok) go("datasets"); })}>Open</Btn>}
                    <Btn small tone="quiet" icon={<Copy size={15} aria-hidden />} aria-label={`Duplicate ${p.name}`} title="Duplicate" onClick={() => void studio.duplicate(p.id)} />
                    <Btn small tone="quiet" icon={<Download size={15} aria-hidden />} aria-label={`Export ${p.name} as a file`} title="Export as a file" onClick={() => void studio.exportFile(p.id)} />
                    <Btn small tone="quiet" icon={<Trash2 size={15} aria-hidden />} aria-label={`Delete ${p.name}`} title="Delete" onClick={() => setAsking(p.id)} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="st-welcome">
          <h3>Start a project</h3>
          <p>A project holds datasets, a map with layers, saved SQL queries, model runs and dashboards. Begin with an empty one and add a CSV, or open a sample to see each part working.</p>
          <ul>
            {samples().slice(0, 6).map((s) => (
              <li key={s.id}><button type="button" disabled={busy} onClick={() => void start(s.id)}><b>{s.name.replace(/\s*\(sample\)$/i, "")}</b><span>{s.describe}</span></button></li>
            ))}
          </ul>
        </div>
      )}

      <p className="st-fine st-projects-foot">
        {studio.durable ? "Projects are stored in this browser and are not sent to a server. " : "This browser has no storage available here, so projects last until the page closes. Export a project to keep it. "}
        Sharing by link needs an account. An exported project file carries every dataset, layer, query, run and dashboard, and anyone can import it here.
      </p>
    </div>
  );
}
