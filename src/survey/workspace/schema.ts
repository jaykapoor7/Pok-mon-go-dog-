/* ════════════════════════════════════════════════════════════════════
   Entities: what one row describes, read from the rows themselves.

   profile() reads each column: its type, a few of its values and how
   often it is empty. entityStats() counts entities the way Sangam does
   for an import: distinct identifiers, rows without one, and identifiers
   that appear on more than one row, by exact match only. bind() lets the
   chosen place and date columns drive the map and the timeline, so
   defining an entity changes what the rest of the workspace shows.
   ════════════════════════════════════════════════════════════════════ */

import { distinct, type Cell, type Dataset, type Field, type FieldType, type Filters, type Row } from "../explorer/data";
import { toMonth } from "../explorer/csv";
import type { EntityDef } from "./state";

export const TYPE_WORD: Record<FieldType, string> = { id: "Identifier", date: "Date", number: "Number", category: "Category", area: "Place", text: "Text", lat: "Latitude", lng: "Longitude" };

export type ColProfile = { key: string; label: string; type: FieldType; unit?: string; samples: string[]; empty: number; distinct: number };

const blank = (v: Cell) => v == null || (typeof v === "string" && v.trim() === "");

export function profile(ds: Dataset): ColProfile[] {
  const N = ds.rows.length || 1;
  return ds.fields.map((f) => {
    let empty = 0;
    const seen = new Set<string>();
    const samples: string[] = [];
    for (const r of ds.rows) {
      const v = r[f.key];
      if (blank(v)) { empty++; continue; }
      const s = String(v);
      if (!seen.has(s)) { seen.add(s); if (samples.length < 3) samples.push(s.length > 26 ? `${s.slice(0, 25)}…` : s); }
    }
    return { key: f.key, label: f.label, type: f.type, unit: f.unit, samples, empty: empty / N, distinct: seen.size };
  });
}

export type EntityStats = { rows: number; entities: number; missing: number; dupIds: number; dupRows: number; top: { id: string; n: number }[] };

/** Identifiers compared exactly, as written. A repeated identifier is reported, never merged. */
export function entityStats(rows: Row[], idKey: string | null): EntityStats {
  if (!idKey) return { rows: rows.length, entities: rows.length, missing: 0, dupIds: 0, dupRows: 0, top: [] };
  const counts = new Map<string, number>();
  let missing = 0;
  for (const r of rows) {
    const v = r[idKey];
    if (blank(v)) { missing++; continue; }
    const s = String(v);
    counts.set(s, (counts.get(s) ?? 0) + 1);
  }
  let dupIds = 0, dupRows = 0;
  const reps: { id: string; n: number }[] = [];
  for (const [id, n] of counts) if (n > 1) { dupIds++; dupRows += n; reps.push({ id, n }); }
  reps.sort((a, b) => b.n - a.n || a.id.localeCompare(b.id, "en", { numeric: true }));
  return { rows: rows.length, entities: counts.size, missing, dupIds, dupRows, top: reps.slice(0, 4) };
}

/* ── choosing columns ─────────────────────────────────────────────────── */

const titleCase = (s: string) => { const t = s.replace(/[_-]+/g, " ").trim(); return t ? t[0].toUpperCase() + t.slice(1) : s; };
const SAMPLE_ENTITY: Record<string, Partial<EntityDef>> = {
  canine: { name: "Animal", id: "record_id", cat: "vaccination" },
  livestock: { name: "Visit", id: "visit_id", cat: "species" },
  coldchain: { name: "Facility", id: "site", cat: "storage" },
};

export function defaultEntity(ds: Dataset): EntityDef {
  const idField = ds.fields.find((f) => f.type === "id");
  const fromId = idField ? /^(.+?)[\s_-]*(id|code|no|number)$/i.exec(idField.key)?.[1] : undefined;
  const base: EntityDef = {
    name: fromId ? titleCase(fromId) : "Record",
    id: idField?.key ?? null,
    place: ds.areaField,
    date: ds.dateField,
    cat: ds.filters[0] ?? null,
  };
  return { ...base, ...(ds.kind === "demo" ? SAMPLE_ENTITY[ds.id] : null) };
}

/** Columns that can name a place: the dataset's own place, and any column with few enough values to lay out. */
export function placeOptions(ds: Dataset): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = [];
  if (ds.areaField === "_a") out.push({ key: "_a", label: "Latitude and longitude, in cells" });
  for (const f of ds.fields) {
    if (!["area", "category", "text", "id"].includes(f.type)) continue;
    const n = f.key === ds.areaField ? ds.areas.length : distinct(ds.rows, f.key).length;
    if (n >= 2 && n <= 60) out.push({ key: f.key, label: f.label });
  }
  return out;
}
export const dateOptions = (ds: Dataset) => ds.fields.filter((f) => f.type === "date").map((f) => ({ key: f.key, label: f.label }));
export const catOptions = (ds: Dataset) => ds.fields.filter((f) => f.type === "category" || (f.type === "area" && f.key !== ds.areaField)).map((f) => ({ key: f.key, label: f.label }));
export const idOptions = (ds: Dataset) => ds.fields.filter((f) => f.type !== "number" && f.type !== "lat" && f.type !== "lng").map((f) => ({ key: f.key, label: f.label }));

/** Keep only choices that exist in this dataset; anything unknown falls back to the default. */
export function fitEntity(ds: Dataset, e: Partial<EntityDef> | null | undefined): EntityDef {
  const d = defaultEntity(ds);
  if (!e) return d;
  const has = (k: string | null | undefined, opts: { key: string }[]) => (k === null ? true : !!k && opts.some((o) => o.key === k));
  return {
    name: (e.name ?? "").trim().slice(0, 40) || d.name,
    id: has(e.id, idOptions(ds)) ? e.id ?? null : d.id,
    place: has(e.place, placeOptions(ds)) ? e.place ?? null : d.place,
    date: has(e.date, dateOptions(ds)) ? e.date ?? null : d.date,
    cat: has(e.cat, catOptions(ds)) ? e.cat ?? null : d.cat,
  };
}

/* ── binding the choices to the views ─────────────────────────────────── */

const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
function shortName(id: string): string {
  const tail = /(?:^|[\s_-])([A-Za-z]{1,2}|\d{1,4})\s*$/.exec(id)?.[1];
  return (tail ?? id.replace(/[^A-Za-z0-9]/g, "").slice(0, 3)) || "?";
}

/**
 * The dataset as the entity definition reads it. The dataset's own place column keeps its layout;
 * any other column is set out as a grid in order, and says it is not geography.
 */
export function bind(ds: Dataset, e: EntityDef): Dataset {
  const place = e.place, date = e.date;
  const samePlace = place === ds.areaField;
  const sameDate = date === ds.dateField;
  const field = (k: string | null): Field | undefined => (k ? ds.fields.find((f) => f.key === k) : undefined);
  // the chosen category leads the filters; the place is filtered on the map, not twice
  const filters = [...(e.cat && field(e.cat)?.type === "category" ? [e.cat] : []), ...ds.filters.filter((k) => k !== e.cat)].filter((k) => k !== place).slice(0, 3);
  const sameFilters = filters.length === ds.filters.length && filters.every((k, i) => k === ds.filters[i]);
  if (samePlace && sameDate && sameFilters) return ds;

  let rows = ds.rows;
  const out: Dataset = { ...ds, filters };
  if (!samePlace || !sameDate) {
    rows = ds.rows.map((r) => {
      const o: Row = { ...r };
      if (!samePlace) { const v = place ? r[place] : null; o._a = place && !blank(v) ? String(v) : null; }
      if (!sameDate) o._m = date ? toMonth(String(r[date] ?? "").trim()) : -1;
      return o;
    });
    out.rows = rows;
  }
  if (!samePlace) {
    if (!place) {
      Object.assign(out, { areas: [], areaField: null, noun: "area", nouns: "areas", mapNote: undefined, ground: false });
    } else {
      const counts = new Map<string, number>();
      for (const r of rows) if (r._a) counts.set(r._a, (counts.get(r._a) ?? 0) + 1);
      let ids = [...counts.keys()];
      const over = ids.length > 35;
      if (over) ids = ids.sort((a, b) => counts.get(b)! - counts.get(a)!).slice(0, 35);
      ids.sort(natural.compare);
      const cols = Math.min(7, Math.max(2, Math.ceil(Math.sqrt(ids.length * 1.5))));
      const noun = (field(place)?.label ?? place).toLowerCase();
      Object.assign(out, {
        areas: ids.map((id, i) => ({ id, short: shortName(id), col: i % cols, row: Math.floor(i / cols) })),
        areaField: place, noun, nouns: /s$/.test(noun) ? noun : `${noun}s`, ground: false,
        mapNote: `Each ${noun} is one cell, set out in order. It is a grid, not geography.${over ? " The 35 largest are shown." : ""}`,
      });
    }
  }
  if (!sameDate) {
    const months: number[] = [];
    if (date) {
      let lo = Infinity, hi = -Infinity;
      for (const r of rows) if (r._m >= 0) { if (r._m < lo) lo = r._m; if (r._m > hi) hi = r._m; }
      if (hi >= lo && hi - lo < 600) for (let o = lo; o <= hi; o++) months.push(o);
    }
    Object.assign(out, { months, dateField: date && months.length ? date : null });
  }
  return out;
}

/** Filters that still make sense for this dataset. Anything else is dropped, so nothing filters out of sight. */
export function clean(f: Filters, ds: Dataset): Filters {
  const cats: Record<string, string> = {};
  for (const [k, v] of Object.entries(f.cats)) if (v && ds.filters.includes(k)) cats[k] = v;
  const area = f.area && ds.areas.some((a) => a.id === f.area) ? f.area : null;
  const N = ds.months.length;
  const range = f.range && N > 1 && f.range[1] < N && f.range[0] <= f.range[1] ? f.range : null;
  return { cats, range, area };
}
