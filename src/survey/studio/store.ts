/* ════════════════════════════════════════════════════════════════════
   Where projects are kept.

   Everything in the Studio reads and writes through ProjectStore. Today
   there is one implementation, over IndexedDB in the visitor's browser.
   The signed-in product can supply another over the tables in
   supabase/proposed/workspace-projects.sql without touching the screens
   (docs/WORKSPACE.md).

   Copying, exporting and importing are written once, over the interface,
   so every store gets them.
   ════════════════════════════════════════════════════════════════════ */

import { MAX_DATASETS, freeName, now, summary, uid, type Cell, type Project, type ProjectFile, type ProjectSummary } from "./model";

export interface ProjectStore {
  /** Every project, most recently changed first. */
  list(): Promise<ProjectSummary[]>;
  get(id: string): Promise<Project | null>;
  /** Creates or replaces the project document. Rows are written separately. */
  put(project: Project): Promise<void>;
  /** Removes the project and every dataset's rows. */
  remove(id: string): Promise<void>;
  rows(projectId: string, datasetId: string): Promise<Cell[][] | null>;
  putRows(projectId: string, datasetId: string, rows: Cell[][]): Promise<void>;
  removeRows(projectId: string, datasetId: string): Promise<void>;
  lastOpened(): Promise<string | null>;
  setLastOpened(id: string | null): Promise<void>;
}

/* ── IndexedDB ───────────────────────────────────────────────────────── */

const DB = "junewell-studio";
const VERSION = 1;
const P = "projects", R = "rows", M = "meta";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(P)) db.createObjectStore(P, { keyPath: "id" });
      if (!db.objectStoreNames.contains(R)) db.createObjectStore(R);
      if (!db.objectStoreNames.contains(M)) db.createObjectStore(M);
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("The browser refused to open its database."));
    req.onblocked = () => reject(new Error("Another tab is holding an older copy of the Studio open."));
  });
}

const done = <T,>(req: IDBRequest<T>) => new Promise<T>((resolve, reject) => { req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error); });
const finished = (tx: IDBTransaction) => new Promise<void>((resolve, reject) => { tx.oncomplete = () => resolve(); tx.onerror = () => reject(tx.error); tx.onabort = () => reject(tx.error ?? new Error("The browser stopped the save. Its storage may be full.")); });
const rowKey = (p: string, d: string) => `${p}/${d}`;

export class IdbProjectStore implements ProjectStore {
  private db: Promise<IDBDatabase> | null = null;
  private conn() { return (this.db ??= open()); }

  async list() {
    const db = await this.conn();
    const all = await done(db.transaction(P).objectStore(P).getAll() as IDBRequest<Project[]>);
    return all.map(summary).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));
  }
  async get(id: string) {
    const db = await this.conn();
    return (await done(db.transaction(P).objectStore(P).get(id) as IDBRequest<Project | undefined>)) ?? null;
  }
  async put(project: Project) {
    const db = await this.conn();
    const tx = db.transaction(P, "readwrite");
    tx.objectStore(P).put(project);
    await finished(tx);
  }
  async remove(id: string) {
    const db = await this.conn();
    const tx = db.transaction([P, R, M], "readwrite");
    tx.objectStore(P).delete(id);
    tx.objectStore(R).delete(IDBKeyRange.bound(`${id}/`, `${id}/￿`));
    const last = tx.objectStore(M).get("last");
    last.onsuccess = () => { if (last.result === id) tx.objectStore(M).delete("last"); };
    await finished(tx);
  }
  async rows(projectId: string, datasetId: string) {
    const db = await this.conn();
    return (await done(db.transaction(R).objectStore(R).get(rowKey(projectId, datasetId)) as IDBRequest<Cell[][] | undefined>)) ?? null;
  }
  async putRows(projectId: string, datasetId: string, rows: Cell[][]) {
    const db = await this.conn();
    const tx = db.transaction(R, "readwrite");
    tx.objectStore(R).put(rows, rowKey(projectId, datasetId));
    await finished(tx);
  }
  async removeRows(projectId: string, datasetId: string) {
    const db = await this.conn();
    const tx = db.transaction(R, "readwrite");
    tx.objectStore(R).delete(rowKey(projectId, datasetId));
    await finished(tx);
  }
  async lastOpened() {
    const db = await this.conn();
    return ((await done(db.transaction(M).objectStore(M).get("last"))) as string | undefined) ?? null;
  }
  async setLastOpened(id: string | null) {
    const db = await this.conn();
    const tx = db.transaction(M, "readwrite");
    if (id) tx.objectStore(M).put(id, "last"); else tx.objectStore(M).delete("last");
    await finished(tx);
  }
}

/** Holds projects for as long as the page is open. Used when the browser has no IndexedDB (some private windows). */
export class MemoryProjectStore implements ProjectStore {
  private p = new Map<string, Project>();
  private r = new Map<string, Cell[][]>();
  private last: string | null = null;
  async list() { return [...this.p.values()].map(summary).sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1)); }
  async get(id: string) { return this.p.get(id) ?? null; }
  async put(project: Project) { this.p.set(project.id, structuredClone(project)); }
  async remove(id: string) { this.p.delete(id); for (const k of [...this.r.keys()]) if (k.startsWith(`${id}/`)) this.r.delete(k); if (this.last === id) this.last = null; }
  async rows(p: string, d: string) { return this.r.get(rowKey(p, d)) ?? null; }
  async putRows(p: string, d: string, rows: Cell[][]) { this.r.set(rowKey(p, d), rows); }
  async removeRows(p: string, d: string) { this.r.delete(rowKey(p, d)); }
  async lastOpened() { return this.last; }
  async setLastOpened(id: string | null) { this.last = id; }
}

/** The browser's store, or the in-memory one with `durable: false` when IndexedDB cannot be opened. */
export async function browserStore(): Promise<{ store: ProjectStore; durable: boolean }> {
  try {
    if (typeof indexedDB === "undefined") throw new Error("no IndexedDB");
    const store = new IdbProjectStore();
    await store.lastOpened();
    return { store, durable: true };
  } catch {
    return { store: new MemoryProjectStore(), durable: false };
  }
}

/* ── copy, export, import: the same for every store ──────────────────── */

export async function duplicateProject(store: ProjectStore, id: string): Promise<Project | null> {
  const src = await store.get(id);
  if (!src) return null;
  const names = (await store.list()).map((p) => p.name);
  const t = now();
  const copy: Project = { ...structuredClone(src), id: uid("prj"), name: freeName(`${src.name} copy`, names), createdAt: t, updatedAt: t };
  for (const d of src.datasets) { const rows = await store.rows(src.id, d.id); if (rows) await store.putRows(copy.id, d.id, rows); }
  await store.put(copy);
  return copy;
}

export async function exportProject(store: ProjectStore, id: string): Promise<ProjectFile | null> {
  const project = await store.get(id);
  if (!project) return null;
  const rows: Record<string, Cell[][]> = {};
  for (const d of project.datasets) rows[d.id] = (await store.rows(id, d.id)) ?? [];
  return { format: "junewell-project", version: 1, exportedAt: now(), project, rows };
}

const isCell = (v: unknown): v is Cell => v === null || typeof v === "string" || (typeof v === "number" && Number.isFinite(v));

/** Reads a project file written by exportProject. The file is checked before anything is stored, and always arrives as a new project. */
export async function importProject(store: ProjectStore, text: string): Promise<{ ok: true; project: Project } | { ok: false; message: string }> {
  let file: Partial<ProjectFile>;
  try { file = JSON.parse(text) as Partial<ProjectFile>; } catch { return { ok: false, message: "That file is not JSON. Choose a project file exported from the Studio." }; }
  const p = file?.project;
  if (file?.format !== "junewell-project" || !p || typeof p !== "object") return { ok: false, message: "That file is not a Studio project. Choose a file exported from the Projects screen." };
  if (file.version !== 1 || p.schema !== 1) return { ok: false, message: "That project was written by a newer version of the Studio and cannot be opened here." };
  if (typeof p.name !== "string" || !Array.isArray(p.datasets) || !Array.isArray(p.queries) || !Array.isArray(p.dashboards) || !Array.isArray(p.runs) || !p.map || !Array.isArray(p.map.layers)) return { ok: false, message: "That project file is incomplete, so it was not imported." };
  if (p.datasets.length > MAX_DATASETS) return { ok: false, message: `That project has more than ${MAX_DATASETS} datasets, so it was not imported.` };
  const rows = (file.rows && typeof file.rows === "object" ? file.rows : {}) as Record<string, unknown>;
  const clean: Record<string, Cell[][]> = {};
  for (const d of p.datasets) {
    if (!d || typeof d.id !== "string" || typeof d.name !== "string" || !Array.isArray(d.columns)) return { ok: false, message: "A dataset in that file has no columns, so the project was not imported." };
    const r = rows[d.id];
    if (!Array.isArray(r)) return { ok: false, message: `The rows of “${d.name}” are missing from that file.` };
    const w = d.columns.length;
    clean[d.id] = r.map((row) => (Array.isArray(row) ? Array.from({ length: w }, (_, i) => (isCell(row[i]) ? row[i] : null)) : Array.from({ length: w }, () => null)));
  }
  const names = (await store.list()).map((x) => x.name);
  const t = now();
  const project: Project = { ...p, schema: 1, id: uid("prj"), name: freeName(p.name, names), createdAt: t, updatedAt: t, datasets: p.datasets.map((d) => ({ ...d, rowCount: clean[d.id].length })) } as Project;
  for (const d of project.datasets) await store.putRows(project.id, d.id, clean[d.id]);
  await store.put(project);
  return { ok: true, project };
}
