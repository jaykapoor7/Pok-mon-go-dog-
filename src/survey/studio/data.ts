/* ════════════════════════════════════════════════════════════════════
   Datasets: making them, reading them, summarising them.

   A dataset is columns and rows. Rows keep what was read; a column's
   type says how its cells are read, so changing a type never destroys a
   value. CSV parsing and type inference are the explorer's
   (src/survey/explorer/csv.ts), with the same size limits.
   ════════════════════════════════════════════════════════════════════ */

import { MAX_BYTES, MAX_ROWS, datasetFromCsv, toMonth } from "../explorer/csv";
import { DATASETS, hexCentre, HEX_R, HEX_W, type Dataset as XDataset, type FieldType } from "../explorer/data";
import { isNumeric, now, uid, type Agg, type Cell, type ColType, type Column, type DatasetMeta, type DatasetOrigin, type Loaded } from "./model";

export { MAX_BYTES, MAX_ROWS };
export const CAP_LINE = `CSV files up to ${MAX_BYTES / 1024 / 1024} MB are read, and a dataset keeps its first ${MAX_ROWS.toLocaleString("en-GB")} rows.`;

const NUM = /^-?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?%?$/;
/** A cell as a number, or null. Text such as "1,240" and "12%" is read as written. */
export function num(v: Cell): number | null {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  if (v == null) return null;
  const s = v.trim();
  if (s === "" || s === "-" || !NUM.test(s)) return null;
  const n = Number(s.replace(/[,%]/g, ""));
  return Number.isFinite(n) ? n : null;
}
export const blank = (v: Cell) => v == null || (typeof v === "string" && v.trim() === "");
/** A cell as its column's type reads it. */
export const read = (v: Cell, t: ColType): Cell => (blank(v) ? null : isNumeric(t) ? num(v) : typeof v === "number" ? String(v) : v);

const nf = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const nf4 = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 5 });
export const fmtNum = (v: number) => (Math.abs(v) >= 1000 || Number.isInteger(v) ? nf.format(Math.round(v * 100) / 100) : Math.abs(v) < 1 ? nf4.format(Number(v.toPrecision(3))) : nf.format(v));
export function show(v: Cell, t: ColType): string {
  const r = read(v, t);
  if (r == null) return "";
  if (typeof r === "number") return t === "lat" || t === "lon" ? nf4.format(r) : fmtNum(r);
  return r;
}

export const colIndex = (ds: Loaded, key: string | null) => (key ? ds.meta.columns.findIndex((c) => c.key === key) : -1);
export const column = (ds: Loaded, key: string | null): Column | null => ds.meta.columns.find((c) => c.key === key) ?? null;
export const said = (c: Column) => (c.unit ? `${c.label}, ${c.unit}` : c.label);

/** The first latitude and longitude columns, by type and then by name. */
export function coords(columns: Column[]): { lat: string; lon: string } | null {
  const lat = columns.find((c) => c.type === "lat") ?? columns.find((c) => c.type === "number" && /^(lat|latitude)$/i.test(c.key));
  const lon = columns.find((c) => c.type === "lon") ?? columns.find((c) => c.type === "number" && /^(lng|lon|long|longitude)$/i.test(c.key));
  return lat && lon ? { lat: lat.key, lon: lon.key } : null;
}

/** Rows as objects keyed by column, each cell read by its column's type. Kept per rows-and-columns pair. */
const objCache = new WeakMap<Cell[][], { cols: Column[]; out: Record<string, Cell>[] }>();
export function objects(ds: Loaded): Record<string, Cell>[] {
  const hit = objCache.get(ds.rows);
  if (hit && hit.cols === ds.meta.columns) return hit.out;
  const cols = ds.meta.columns;
  const out = ds.rows.map((r) => { const o: Record<string, Cell> = {}; for (let i = 0; i < cols.length; i++) o[cols[i].key] = read(r[i] ?? null, cols[i].type); return o; });
  objCache.set(ds.rows, { cols, out });
  return out;
}

/** One figure from a column. Sum, mean, minimum and maximum read numbers only. */
export function aggregate(ds: Loaded, key: string | null, agg: Agg, rows: Cell[][] = ds.rows): number | null {
  if (agg === "count" || !key) return rows.length;
  const i = colIndex(ds, key);
  if (i < 0) return null;
  if (agg === "distinct") { const s = new Set<string>(); for (const r of rows) if (!blank(r[i])) s.add(String(r[i])); return s.size; }
  let sum = 0, n = 0, lo = Infinity, hi = -Infinity;
  for (const r of rows) { const v = num(r[i]); if (v == null) continue; sum += v; n++; if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!n) return null;
  return agg === "sum" ? sum : agg === "mean" ? sum / n : agg === "min" ? lo : hi;
}

/** The unit an aggregate is read in, for legends, axes and figures. */
export function aggLabel(agg: Agg, c: Column | null): string {
  if (agg === "count" || !c) return "Rows";
  if (agg === "distinct") return `Distinct ${c.label.toLowerCase()} values`;
  const word = { sum: "Sum of", mean: "Mean", min: "Lowest", max: "Highest" }[agg];
  return `${word} ${c.label.toLowerCase()}${c.unit ? `, ${c.unit}` : ""}`;
}

/* ── inferring types for values that did not come from a CSV ─────────── */

const isDate = (s: string) => toMonth(s) >= 0;
export function inferType(key: string, values: Cell[]): ColType {
  let filled = 0, nums = 0, dates = 0;
  const seen = new Set<string>();
  for (const v of values) {
    if (blank(v)) continue;
    filled++; seen.add(String(v));
    if (num(v) != null) nums++; else if (typeof v === "string" && isDate(v.trim())) dates++;
  }
  if (!filled) return "text";
  if (dates / filled >= 0.9) return "date";
  if (nums / filled >= 0.9) return /^(lat|latitude)$/i.test(key) ? "lat" : /^(lng|lon|long|longitude)$/i.test(key) ? "lon" : "number";
  return seen.size <= 24 && (seen.size <= filled * 0.6 || filled < 10) ? "category" : "text";
}
const titled = (k: string) => { const s = k.replace(/[_-]+/g, " ").trim(); return s ? s[0].toUpperCase() + s.slice(1) : k; };

const meta = (name: string, origin: DatasetOrigin, columns: Column[], rowCount: number, note?: string): DatasetMeta => ({ id: uid("ds"), name, origin, columns, rowCount, note, createdAt: now() });

/* ── from a CSV ──────────────────────────────────────────────────────── */

const FROM_X: Record<FieldType, ColType> = { id: "id", date: "date", number: "number", category: "category", area: "category", text: "text", lat: "lat", lng: "lon" };

function fromExplorer(x: XDataset, name: string, origin: DatasetOrigin, note?: string): Loaded {
  const columns: Column[] = x.fields.map((f) => ({ key: f.key, label: f.label, type: FROM_X[f.type], ...(f.unit ? { unit: f.unit } : null) }));
  const rows = x.rows.map((r) => x.fields.map((f) => r[f.key] ?? null));
  return { meta: meta(name, origin, columns, rows.length, note), rows };
}

export type Made = { ok: true; dataset: Loaded; note: string } | { ok: false; message: string };

export function fromCsvText(text: string, fileName: string): Made {
  const res = datasetFromCsv(text, fileName);
  if (!res.ok) return res;
  const name = fileName.replace(/\.(csv|tsv|txt)$/i, "") || "Dataset";
  return { ok: true, dataset: fromExplorer(res.dataset, name, { kind: "csv", file: fileName }), note: res.note };
}

export function readCsvFile(file: File): Promise<Made> {
  if (file.size > MAX_BYTES) return Promise.resolve({ ok: false, message: `That file is ${(file.size / 1024 / 1024).toFixed(1)} MB. The limit is ${MAX_BYTES / 1024 / 1024} MB.` });
  return file.text().then((t) => fromCsvText(t, file.name), () => ({ ok: false as const, message: "The browser could not read that file." }));
}

/* ── from a query result or any list of objects ──────────────────────── */

export function fromObjects(name: string, origin: DatasetOrigin, objs: Record<string, unknown>[], known?: Column[], note?: string): Loaded {
  const keys: string[] = known ? known.map((c) => c.key) : [];
  if (!known) { const seen = new Set<string>(); for (const o of objs.slice(0, 200)) for (const k of Object.keys(o)) if (!seen.has(k)) { seen.add(k); keys.push(k); } }
  const cell = (v: unknown): Cell => (v == null ? null : typeof v === "number" ? (Number.isFinite(v) ? v : null) : typeof v === "string" ? v : typeof v === "boolean" ? (v ? "Yes" : "No") : v instanceof Date ? v.toISOString().slice(0, 10) : JSON.stringify(v));
  const rows = objs.slice(0, MAX_ROWS).map((o) => keys.map((k) => cell(o[k])));
  const columns: Column[] = known ?? keys.map((k, i) => ({ key: k, label: titled(k), type: inferType(k, rows.map((r) => r[i])) }));
  return { meta: meta(name, origin, columns, rows.length, note), rows };
}

/* ── samples ─────────────────────────────────────────────────────────── */

export type Sample = { id: string; name: string; describe: string; make: () => Loaded };

/* The explorer's three samples describe areas, not coordinates. Each area is given a place on an invented ground
   near 0°N 0°E, the same invented town the gallery's samples use, and each row a point inside its area. */
const ORIGIN: [number, number] = [0.37, 0.4];
const STEP = 0.022;
function hash(i: number) { let t = (i + 0x6d2b79f5) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
const r5 = (v: number) => Math.round(v * 1e5) / 1e5;

function explorerSample(x: XDataset, name: string, describe: string): Sample {
  return {
    id: x.id, name, describe,
    make: () => {
      const at = new Map(x.areas.map((a) => { const [cx, cy] = hexCentre(a.col, a.row); return [a.id, [ORIGIN[0] + (cx / HEX_W) * STEP, ORIGIN[1] - (cy / (HEX_R * 1.5)) * STEP * 0.87] as [number, number]]; }));
      const base = fromExplorer(x, name, { kind: "sample", sample: x.id }, `${describe} Sample data, generated in the browser. The places are invented.`);
      base.meta.columns = [...base.meta.columns, { key: "lat", label: "Latitude", type: "lat" }, { key: "lon", label: "Longitude", type: "lon" }];
      base.rows = base.rows.map((r, i) => {
        const c = at.get(x.rows[i]._a ?? "");
        if (!c) return [...r, null, null];
        const a = hash(i * 2 + 1) * Math.PI * 2, d = Math.sqrt(hash(i * 2 + 2)) * STEP * 0.46;
        return [...r, r5(c[1] + Math.sin(a) * d), r5(c[0] + Math.cos(a) * d)];
      });
      return base;
    },
  };
}

type GallerySample = { id: string; name: string; describe: string; columns: { key: string; label: string; type: string }[]; rows: () => Record<string, string | number>[] };
/* The gallery's samples are read when that module is present; the Studio builds and runs without it. */
function gallerySamples(): Sample[] {
  let list: GallerySample[] = [];
  try { list = (require("../gallery/samples") as { GALLERY_SAMPLES?: GallerySample[] }).GALLERY_SAMPLES ?? []; } catch { /* no gallery in this build */ }
  const types: Record<string, ColType> = { text: "text", number: "number", date: "date", lat: "lat", lon: "lon", lng: "lon", category: "category", id: "id" };
  return list.filter((s) => s && typeof s.id === "string" && typeof s.rows === "function" && Array.isArray(s.columns)).map((s) => ({
    id: s.id, name: s.name, describe: s.describe,
    make: () => fromObjects(s.name, { kind: "sample", sample: s.id }, s.rows(), s.columns.map((c) => ({ key: c.key, label: c.label, type: types[c.type] ?? "text" })), `${s.describe} Sample data, generated in the browser. The places are invented.`),
  }));
}

const X = (id: string) => DATASETS.find((d) => d.id === id);
const BUILT_IN: Sample[] = [
  X("coldchain") && explorerSample(X("coldchain")!, "Cold chain log (sample)", "One row per storage check at a site: temperature logged and doses used."),
  X("livestock") && explorerSample(X("livestock")!, "Herd visits (sample)", "One row per veterinary visit to a herd: species, reason, outcome and animals examined."),
  X("canine") && explorerSample(X("canine")!, "Canine register (sample)", "One row per dog seen in a ward: vaccination, sterilisation, sex and age."),
].filter((s): s is Sample => !!s);

let all: Sample[] | null = null;
/** Every sample the Studio can open: the gallery's first, then the explorer's three. Built-in ids win over a gallery sample with the same id. */
export function samples(): Sample[] {
  if (all) return all;
  const ids = new Set(BUILT_IN.map((s) => s.id));
  return (all = [...gallerySamples().filter((s) => !ids.has(s.id)), ...BUILT_IN]);
}
export const sampleById = (id: string) => samples().find((s) => s.id === id) ?? null;

/** A dataset's rows as CSV text. */
export function toCsv(ds: Loaded): string {
  const esc = (s: string) => (/[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
  return [ds.meta.columns.map((c) => esc(c.key)).join(","), ...ds.rows.map((r) => ds.meta.columns.map((c, i) => esc(r[i] == null ? "" : String(read(r[i], c.type) ?? ""))).join(","))].join("\n") + "\n";
}
