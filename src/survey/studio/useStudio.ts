"use client";

/* ════════════════════════════════════════════════════════════════════
   The Studio's state: the list of projects, the open project and its
   rows, and every change to them. Changes are applied to the document in
   memory at once and written to the store a moment later, so the screens
   never wait for storage. Nothing here knows which store it is using.
   ════════════════════════════════════════════════════════════════════ */

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { coords, sampleById } from "./data";
import { newLayer } from "./layers";
import { MAX_DATASETS, MAX_IMPORT_BYTES, MAX_RUNS, emptyProject, freeName, now, uid, type Cell, type Dashboard, type DatasetMeta, type Loaded, type ModelRun, type Project, type ProjectSummary, type Tile, type TileBody } from "./model";
import { browserStore, duplicateProject, exportProject, importProject, type ProjectStore } from "./store";

export type Saved = "saved" | "saving" | "failed";
export type Notice = { tone: "ok" | "warn"; text: string } | null;

export type Studio = ReturnType<typeof useStudio>;

function download(name: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}
export const fileSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 50) || "project";
export { download };

export function useStudio() {
  const store = useRef<ProjectStore | null>(null);
  const [ready, setReady] = useState(false);
  const [durable, setDurable] = useState(true);
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [project, setProject] = useState<Project | null>(null);
  const [rows, setRows] = useState<Record<string, Cell[][]>>({});
  const [saved, setSaved] = useState<Saved>("saved");
  const [notice, setNotice] = useState<Notice>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<Project | null>(null);

  const refresh = useCallback(async () => { if (store.current) setProjects(await store.current.list()); }, []);

  const flush = useCallback(async () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const p = pending.current;
    if (!p || !store.current) return;
    pending.current = null;
    try { await store.current.put(p); if (!pending.current) setSaved("saved"); void refresh(); }
    catch { setSaved("failed"); }
  }, [refresh]);

  const ref = useRef<Project | null>(null);
  const show = useCallback((p: Project | null) => { ref.current = p; setProject(p); }, []);

  /** Applies a change to the open project and schedules the write. */
  const update = useCallback((fn: (p: Project) => Project) => {
    const cur = ref.current;
    if (!cur) return;
    const next = fn(cur);
    if (next === cur) return;
    const stamped = { ...next, updatedAt: now() };
    show(stamped);
    pending.current = stamped;
    setSaved("saving");
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), 350);
  }, [flush, show]);

  useEffect(() => {
    const leave = () => { void flush(); };
    window.addEventListener("pagehide", leave);
    document.addEventListener("visibilitychange", leave);
    return () => { window.removeEventListener("pagehide", leave); document.removeEventListener("visibilitychange", leave); };
  }, [flush]);

  const load = useCallback(async (id: string): Promise<boolean> => {
    const s = store.current;
    if (!s) return false;
    await flush();
    const p = await s.get(id);
    if (!p) return false;
    const r: Record<string, Cell[][]> = {};
    for (const d of p.datasets) r[d.id] = (await s.rows(id, d.id)) ?? [];
    setRows(r); show(p); setSaved("saved");
    await s.setLastOpened(id);
    return true;
  }, [flush, show]);

  /** A new project, optionally opened on a sample with one layer already drawn. */
  const create = useCallback(async (name?: string, sampleId?: string): Promise<Project | null> => {
    const s = store.current;
    if (!s) return null;
    await flush();
    const sample = sampleId ? sampleById(sampleId) : null;
    const names = (await s.list()).map((p) => p.name);
    const p = emptyProject(freeName(name ?? (sample ? sample.name.replace(/\s*\(sample\)$/i, "") : "Untitled project"), names));
    const r: Record<string, Cell[][]> = {};
    if (sample) {
      const ds = sample.make();
      p.datasets = [ds.meta];
      r[ds.meta.id] = ds.rows;
      const layer = newLayer(ds, "points", []);
      if (layer) p.map.layers = [layer];
      await s.putRows(p.id, ds.meta.id, ds.rows);
    }
    await s.put(p);
    await s.setLastOpened(p.id);
    setRows(r); show(p); setSaved("saved");
    await refresh();
    return p;
  }, [flush, refresh, show]);

  /* boot: a sample named in the address opens as a new project; otherwise the last project opened comes back */
  useEffect(() => {
    let gone = false;
    void (async () => {
      const { store: s, durable: d } = await browserStore();
      if (gone) return;
      store.current = s; setDurable(d);
      const url = new URL(window.location.href);
      const sample = url.searchParams.get("sample");
      if (sample) {
        url.searchParams.delete("sample");
        window.history.replaceState(null, "", url.pathname + url.search + url.hash);
        if (sampleById(sample)) await create(undefined, sample);
        else setNotice({ tone: "warn", text: `There is no sample called “${sample.slice(0, 40)}”. Choose one from Datasets.` });
      }
      if (!sample || !sampleById(sample)) { const last = await s.lastOpened(); if (last) await load(last); }
      if (gone) return;
      await refresh();
      setReady(true);
    })();
    return () => { gone = true; };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const close = useCallback(async () => { await flush(); show(null); setRows({}); await store.current?.setLastOpened(null); }, [flush, show]);

  const rename = useCallback(async (id: string, name: string) => {
    const s = store.current; const n = name.trim().slice(0, 60);
    if (!s || !n) return;
    if (project?.id === id) { update((p) => ({ ...p, name: n })); await flush(); }
    else { const p = await s.get(id); if (p) await s.put({ ...p, name: n, updatedAt: now() }); }
    await refresh();
  }, [project?.id, update, flush, refresh]);

  const duplicate = useCallback(async (id: string) => {
    const s = store.current; if (!s) return;
    await flush();
    const copy = await duplicateProject(s, id);
    await refresh();
    if (copy) setNotice({ tone: "ok", text: `Made “${copy.name}”.` });
  }, [flush, refresh]);

  const remove = useCallback(async (id: string) => {
    const s = store.current; if (!s) return;
    if (project?.id === id) { if (timer.current) clearTimeout(timer.current); pending.current = null; show(null); setRows({}); }
    await s.remove(id);
    await refresh();
  }, [project?.id, refresh, show]);

  const exportFile = useCallback(async (id: string) => {
    const s = store.current; if (!s) return;
    await flush();
    const file = await exportProject(s, id);
    if (file) download(`${fileSlug(file.project.name)}.junewell.json`, JSON.stringify(file), "application/json");
  }, [flush]);

  const importFile = useCallback(async (file: File) => {
    const s = store.current; if (!s) return;
    if (file.size > MAX_IMPORT_BYTES) { setNotice({ tone: "warn", text: "That file is larger than 40 MB, so it was not imported." }); return; }
    const res = await importProject(s, await file.text());
    if (!res.ok) { setNotice({ tone: "warn", text: res.message }); return; }
    await refresh();
    await load(res.project.id);
    setNotice({ tone: "ok", text: `Imported “${res.project.name}”.` });
  }, [refresh, load]);

  /* ── datasets ──────────────────────────────────────────────────────── */

  const cache = useRef(new Map<string, Loaded>());
  const list = useRef<Loaded[]>([]);
  const datasets: Loaded[] = useMemo(() => {
    if (!project) { cache.current.clear(); return (list.current = []); }
    const next = new Map<string, Loaded>();
    const out = project.datasets.map((meta) => {
      const r = rows[meta.id] ?? [];
      const hit = cache.current.get(meta.id);
      const l = hit && hit.meta === meta && hit.rows === r ? hit : { meta, rows: r };
      next.set(meta.id, l);
      return l;
    });
    cache.current = next;
    const prev = list.current;
    if (prev.length === out.length && prev.every((d, i) => d === out[i])) return prev;
    return (list.current = out);
  }, [project, rows]);

  const addDataset = useCallback(async (ds: Loaded, opts: { layer?: boolean } = {}): Promise<DatasetMeta | null> => {
    const s = store.current;
    if (!s || !project) return null;
    if (project.datasets.length >= MAX_DATASETS) { setNotice({ tone: "warn", text: `A project holds up to ${MAX_DATASETS} datasets. Delete one to add another.` }); return null; }
    const meta = { ...ds.meta, name: freeName(ds.meta.name, project.datasets.map((d) => d.name)) };
    try { await s.putRows(project.id, meta.id, ds.rows); }
    catch { setNotice({ tone: "warn", text: "The browser could not store that dataset. Its storage may be full." }); return null; }
    setRows((r) => ({ ...r, [meta.id]: ds.rows }));
    update((p) => {
      const first = opts.layer !== false && !p.map.layers.length && coords(meta.columns) ? newLayer({ meta, rows: ds.rows }, "points", []) : null;
      return { ...p, datasets: [...p.datasets, meta], map: first ? { ...p.map, layers: [first] } : p.map };
    });
    return meta;
  }, [project, update]);

  const patchDataset = useCallback((id: string, fn: (d: DatasetMeta) => DatasetMeta) => update((p) => ({ ...p, datasets: p.datasets.map((d) => (d.id === id ? fn(d) : d)) })), [update]);

  const removeDataset = useCallback(async (id: string) => {
    if (!project) return;
    update((p) => ({ ...p, datasets: p.datasets.filter((d) => d.id !== id), map: { ...p.map, layers: p.map.layers.filter((l) => l.datasetId !== id) } }));
    setRows((r) => { const { [id]: _gone, ...rest } = r; return rest; });
    await store.current?.removeRows(project.id, id);
  }, [project, update]);

  /* ── dashboards and runs ───────────────────────────────────────────── */

  const addRun = useCallback((run: ModelRun) => update((p) => ({ ...p, runs: [run, ...p.runs].slice(0, MAX_RUNS) })), [update]);

  /** Adds a tile to a dashboard, making the first dashboard when the project has none. Returns the dashboard's name. */
  const pin = useCallback((title: string, body: TileBody, dashboardId?: string, wide = false): string => {
    const cur = ref.current;
    const target: Dashboard | undefined = cur?.dashboards.find((d) => d.id === dashboardId) ?? cur?.dashboards[0];
    const tile = { id: uid("tile"), title: title.slice(0, 120), wide, ...body } as Tile;
    update((p) => (target ? { ...p, dashboards: p.dashboards.map((d) => (d.id === target.id ? { ...d, tiles: [...d.tiles, tile] } : d)) } : { ...p, dashboards: [{ id: uid("dash"), name: "Dashboard 1", tiles: [tile] }] }));
    return target?.name ?? "Dashboard 1";
  }, [update]);

  return { ready, durable, projects, project, datasets, saved, notice, setNotice, update, create, open: load, close, rename, duplicate, remove, exportFile, importFile, addDataset, patchDataset, removeDataset, addRun, pin, flush };
}
