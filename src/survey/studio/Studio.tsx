"use client";

/* ════════════════════════════════════════════════════════════════════
   Junewell Studio: the shell. A bar with the open project, a rail of six
   places, and one surface. The rail sits on the left on a desk and along
   the bottom on a phone.
   ════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Cpu, Database, Download, FolderOpen, LayoutDashboard, Map as MapIcon, Table2 } from "lucide-react";
import { Mark } from "../Mark";
import { DashboardsPanel } from "./DashboardsPanel";
import { DatasetsPanel } from "./DatasetsPanel";
import { MapPanel } from "./MapPanel";
import { ModelsPanel } from "./ModelsPanel";
import { ProjectsPanel } from "./ProjectsPanel";
import { SqlPanel, type SqlDraft } from "./SqlPanel";
import { Btn, Name, Note } from "./ui";
import { useStudio } from "./useStudio";
import "./studio.css";

export type Section = "projects" | "datasets" | "map" | "sql" | "models" | "dashboards";
const SECTIONS: { id: Section; label: string; icon: typeof MapIcon }[] = [
  { id: "projects", label: "Projects", icon: FolderOpen },
  { id: "datasets", label: "Datasets", icon: Table2 },
  { id: "map", label: "Map", icon: MapIcon },
  { id: "sql", label: "SQL", icon: Database },
  { id: "models", label: "Models", icon: Cpu },
  { id: "dashboards", label: "Dashboards", icon: LayoutDashboard },
];
const isSection = (s: string): s is Section => SECTIONS.some((x) => x.id === s);
const SAVED = { saved: "Saved in this browser", saving: "Saving", failed: "Not saved. The browser's storage may be full." } as const;

export function Studio() {
  const studio = useStudio();
  const { project, ready } = studio;
  const [section, setSection] = useState<Section>("projects");
  const [present, setPresent] = useState(false);
  const [draft, setDraft] = useState<SqlDraft>({ sql: null, queryId: null });
  const stage = useRef<HTMLElement>(null);
  const booted = useRef(false);

  const go = useCallback((s: Section) => {
    setSection(s);
    window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${s}`);
    requestAnimationFrame(() => stage.current?.focus({ preventScroll: true }));
  }, []);

  /* the first screen: the place named in the address, else the map of the project that came back, else Projects */
  useEffect(() => {
    if (!ready || booted.current) return;
    booted.current = true;
    const h = window.location.hash.slice(1);
    setSection(project ? (isSection(h) ? h : project.map.layers.length ? "map" : "datasets") : "projects");
  }, [ready, project]);
  useEffect(() => { setDraft({ sql: null, queryId: null }); setPresent(false); }, [project?.id]);

  const at: Section = project ? section : "projects";

  if (!ready) return <div className="st st-shell st-boot" role="status"><span>Opening the Studio</span></div>;

  return (
    <div className={`st st-shell${present ? " is-present" : ""}`} data-section={at}>
      <h1 className="st-vh">Junewell Studio</h1>
      {present ? null : (
        <header className="st-top">
          <Link href="/" className="st-brand" aria-label="Junewell home"><Mark size={24} /><span>Studio</span></Link>
          <div className="st-top-project">
            {project ? <Name value={project.name} label="Project name" onSave={(n) => void studio.rename(project.id, n)} /> : <span className="st-top-none">No project open</span>}
            {project ? <span className={`st-saved is-${studio.saved}`} role="status" data-t="saved" data-state={studio.saved}><i aria-hidden /><em>{SAVED[studio.saved]}</em></span> : null}
          </div>
          <div className="st-top-acts">
            {project ? <Btn small icon={<Download size={15} aria-hidden />} onClick={() => void studio.exportFile(project.id)} title="Export this project as a file" aria-label="Export this project as a file" data-t="export"><span className="st-wide-only">Export</span></Btn> : null}
            <Link className="st-btn is-quiet is-sm st-wide-only" href="/demo">Request a demo</Link>
          </div>
        </header>
      )}

      {present ? null : (
        <nav className="st-rail" aria-label="Studio">
          <ul>
            {SECTIONS.map(({ id, label, icon: Icon }) => {
              const off = !project && id !== "projects";
              return (
                <li key={id}>
                  <button type="button" aria-current={at === id ? "page" : undefined} disabled={off} title={off ? "Open a project first" : undefined} onClick={() => go(id)} data-t={`nav-${id}`}>
                    <Icon size={19} aria-hidden strokeWidth={1.75} /><span>{label}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      <main className="st-stage" ref={stage} tabIndex={-1} aria-label={SECTIONS.find((s) => s.id === at)?.label}>
        {studio.notice ? <div className="st-stage-note"><Note tone={studio.notice.tone === "warn" ? "warn" : "ok"} onClose={() => studio.setNotice(null)}>{studio.notice.text}</Note></div> : null}
        <div className="st-panel" key={at}>
          {at === "projects" ? <ProjectsPanel studio={studio} go={go} /> : null}
          {at === "datasets" ? <DatasetsPanel studio={studio} go={go} /> : null}
          {at === "map" ? <MapPanel studio={studio} go={go} /> : null}
          {at === "sql" ? <SqlPanel studio={studio} draft={draft} setDraft={setDraft} go={go} /> : null}
          {at === "models" ? <ModelsPanel studio={studio} /> : null}
          {at === "dashboards" ? <DashboardsPanel studio={studio} present={present} setPresent={setPresent} /> : null}
        </div>
      </main>
    </div>
  );
}
