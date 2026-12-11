/* Reading a visitor's own CSV. Everything here runs in the page: the file
   is read with FileReader, parsed, typed and held in memory. There is no
   request, no storage, and it is gone when the page closes. */

import { HEX_W, HEX_R, hexCentre, ticks, type AreaDef, type Cell, type Dataset, type Field, type FieldType, type Measure, type Row } from "./data";

export const MAX_BYTES = 2 * 1024 * 1024;
export const MAX_ROWS = 5000;

export function parseCsv(text: string): string[][] {
  const src = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  const first = src.slice(0, src.indexOf("\n") === -1 ? src.length : src.indexOf("\n"));
  const count = (ch: string) => first.split(ch).length - 1;
  const delim = count("\t") > count(",") && count("\t") >= count(";") ? "\t" : count(";") > count(",") ? ";" : ",";
  const out: string[][] = [];
  let row: string[] = [], cell = "", q = false;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (q) {
      if (c === '"') { if (src[i + 1] === '"') { cell += '"'; i++; } else q = false; }
      else cell += c;
    } else if (c === '"' && cell === "") q = true;
    else if (c === delim) { row.push(cell); cell = ""; }
    else if (c === "\n" || c === "\r") {
      if (c === "\r" && src[i + 1] === "\n") i++;
      row.push(cell); cell = "";
      if (row.length > 1 || row[0].trim() !== "") out.push(row);
      row = [];
      if (out.length > MAX_ROWS + 1) break;
    } else cell += c;
  }
  if (cell !== "" || row.length) { row.push(cell); if (row.length > 1 || row[0].trim() !== "") out.push(row); }
  return out;
}

const NUM = /^-?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?%?$/;
const toNum = (s: string) => (s !== "" && s !== "-" && NUM.test(s) ? Number(s.replace(/[,%]/g, "")) : NaN);

/** A month ordinal (year × 12 + month) from the common written forms, or −1. */
export function toMonth(s: string): number {
  let m = /^(\d{4})[-/.](\d{1,2})(?:[-/.](\d{1,2}))?(?:[T ].*)?$/.exec(s);
  let y = 0, mo = 0;
  if (m) { y = +m[1]; mo = +m[2]; }
  else if ((m = /^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})(?:[T ].*)?$/.exec(s))) { y = +m[3]; mo = +m[2] > 12 ? +m[1] : +m[2]; }
  else return -1;
  return y >= 1900 && y <= 2100 && mo >= 1 && mo <= 12 ? y * 12 + mo - 1 : -1;
}

const AREA_NAME = /(ward|area|block|site|zone|district|region|village|locality|taluk|tehsil|county|cluster|circle|sector|facility|centre|center)/i;
const LAT_NAME = /^(lat|latitude|y)$/i;
const LNG_NAME = /^(lng|lon|long|longitude|x)$/i;
const CODE_NAME = /(^|[_\s-])(id|code|pin|pincode|phone|zip)$/i;

/** A short mark for a cell: a trailing number or letter ("Ward 12", "Zone A"), else the first letters. */
function shortName(id: string): string {
  const tail = /(?:^|[\s_-])([A-Za-z]{1,2}|\d{1,4})\s*$/.exec(id)?.[1];
  return (tail ?? id.replace(/[^A-Za-z0-9]/g, "").slice(0, 3)) || "?";
}
const title = (k: string) => { const s = k.replace(/[_-]+/g, " ").trim(); return s ? s[0].toUpperCase() + s.slice(1) : k; };
const natural = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

export type CsvResult = { ok: true; dataset: Dataset; note: string } | { ok: false; message: string };

export function datasetFromCsv(text: string, fileName: string): CsvResult {
  const table = parseCsv(text);
  if (table.length < 2) return { ok: false, message: "That file has no rows we could read. It needs a header row and at least one row of values, separated by commas." };
  const seen = new Map<string, number>();
  const header = table[0].map((h, i) => { let k = h.trim() || `column_${i + 1}`; const c = seen.get(k) ?? 0; seen.set(k, c + 1); if (c) k = `${k}_${c + 1}`; return k; });
  if (header.length < 2) return { ok: false, message: "We found only one column. Check that the file is separated by commas, semicolons or tabs." };
  const total = table.length - 1;
  const body = table.slice(1, MAX_ROWS + 1);
  const capped = total > body.length;

  // type each column from its values, with the header as a tiebreak
  const types: FieldType[] = header.map((name, c) => {
    let filled = 0, nums = 0, dates = 0, spaced = 0;
    const vals = new Set<string>();
    for (const r of body) {
      const v = (r[c] ?? "").trim();
      if (!v) continue;
      filled++; vals.add(v);
      if (/\s/.test(v)) spaced++;
      if (!Number.isNaN(toNum(v))) nums++;
      else if (toMonth(v) >= 0) dates++;
    }
    if (!filled) return "text";
    if (dates / filled >= 0.9) return "date";
    if (nums / filled >= 0.9) {
      if (LAT_NAME.test(name)) return "lat";
      if (LNG_NAME.test(name)) return "lng";
      if (AREA_NAME.test(name) && vals.size <= 60) return "area";
      if (CODE_NAME.test(name)) return "id";
      return "number";
    }
    if (AREA_NAME.test(name) && vals.size <= 60) return "area";
    if (vals.size <= 24 && (vals.size <= filled * 0.6 || filled < 10)) return "category";
    // a unique value with no spaces reads as a code; anything else is free text
    return vals.size === filled && spaced <= filled * 0.1 ? "id" : "text";
  });
  // one area, one date, one coordinate pair: later candidates fall back to plain columns
  const firstOf = (t: FieldType) => types.indexOf(t);
  types.forEach((t, i) => { if (t === "area" && i !== firstOf("area")) types[i] = "category"; if ((t === "lat" || t === "lng") && i !== firstOf(t)) types[i] = "number"; });
  const ai = firstOf("area"), di = firstOf("date"), lati = firstOf("lat"), lngi = firstOf("lng");
  if (lati < 0 || lngi < 0) types.forEach((t, i) => { if (t === "lat" || t === "lng") types[i] = "number"; });

  const fields: Field[] = header.map((key, i) => ({ key, label: title(key), type: types[i] }));
  const rows: Row[] = body.map((r) => {
    const o: Row = { _m: -1, _a: null };
    header.forEach((k, i) => {
      const raw = (r[i] ?? "").trim();
      const t = types[i];
      let v: Cell = raw === "" ? null : raw;
      if (v != null && (t === "number" || t === "lat" || t === "lng")) { const n = toNum(raw); v = Number.isNaN(n) ? null : n; }
      o[k] = v;
    });
    if (di >= 0) o._m = toMonth((r[di] ?? "").trim());
    if (ai >= 0) { const a = (r[ai] ?? "").trim(); o._a = a || null; }
    return o;
  });

  // areas: a named column is laid out as a tidy grid; coordinates are binned into cells
  let areas: AreaDef[] = [], areaField: string | null = null, noun = "area", nouns = "areas", mapNote: string | undefined;
  if (ai >= 0) {
    areaField = header[ai];
    const counts = new Map<string, number>();
    for (const r of rows) if (r._a) counts.set(r._a, (counts.get(r._a) ?? 0) + 1);
    let ids = [...counts.keys()];
    const over = ids.length > 35;
    if (over) ids = ids.sort((a, b) => counts.get(b)! - counts.get(a)!).slice(0, 35);
    ids.sort(natural.compare);
    const cols = Math.min(7, Math.max(2, Math.ceil(Math.sqrt(ids.length * 1.5))));
    areas = ids.map((id, i) => ({ id, short: shortName(id), col: i % cols, row: Math.floor(i / cols) }));
    noun = header[ai].replace(/[_-]+/g, " ").toLowerCase(); nouns = /s$/.test(noun) ? noun : `${noun}s`;
    mapNote = `Each ${noun} is one cell, set out in order. The file has no geometry, so this is a grid, not geography.${over ? " The 35 largest are shown." : ""}`;
  } else if (lati >= 0 && lngi >= 0) {
    const pts = rows.map((r) => [r[header[lngi]], r[header[lati]]] as [Cell, Cell]).filter((p): p is [number, number] => typeof p[0] === "number" && typeof p[1] === "number" && Math.abs(p[1]) <= 90 && Math.abs(p[0]) <= 180);
    if (pts.length) {
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const [x, y] of pts) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      const dx = x1 - x0 || 1, dy = y1 - y0 || 1;
      const W = HEX_W * 7.5, H = HEX_R * 8;
      const cells: { col: number; row: number; c: [number, number] }[] = [];
      for (let row = 0; row < 5; row++) for (let col = 0; col < 7; col++) cells.push({ col, row, c: hexCentre(col, row) });
      const used = new Map<number, string>();
      for (const r of rows) {
        const x = r[header[lngi]], y = r[header[lati]];
        if (typeof x !== "number" || typeof y !== "number" || Math.abs(y) > 90 || Math.abs(x) > 180) continue;
        const px = HEX_W / 2 + ((x - x0) / dx) * (W - HEX_W), py = HEX_R + (1 - (y - y0) / dy) * (H - 2 * HEX_R);
        let best = 0, bd = Infinity;
        cells.forEach((c, i) => { const d = (c.c[0] - px) ** 2 + (c.c[1] - py) ** 2; if (d < bd) { bd = d; best = i; } });
        if (!used.has(best)) used.set(best, "");
        r._a = `#${best}`;
      }
      const keys = [...used.keys()].sort((a, b) => a - b);
      keys.forEach((k, i) => used.set(k, `Cell ${String(i + 1).padStart(2, "0")}`));
      for (const r of rows) if (r._a) r._a = used.get(Number(r._a.slice(1))) ?? null;
      areas = keys.map((k, i) => ({ id: used.get(k)!, short: String(i + 1).padStart(2, "0"), col: cells[k].col, row: cells[k].row }));
      areaField = "_a"; noun = "cell"; nouns = "cells";
      mapNote = "Points are binned into cells from their latitude and longitude, north at the top. No basemap is loaded.";
    }
  }

  const months: number[] = [];
  if (di >= 0) {
    let lo = Infinity, hi = -Infinity;
    for (const r of rows) if (r._m >= 0) { if (r._m < lo) lo = r._m; if (r._m > hi) hi = r._m; }
    if (hi >= lo && hi - lo < 600) for (let o = lo; o <= hi; o++) months.push(o);
  }

  const catFields = fields.filter((f) => f.type === "category");
  const numFields = fields.filter((f) => f.type === "number");
  const measures: Measure[] = [
    { id: "n", label: "Rows", unit: "rows", axis: "Number of rows", kind: "count" },
    ...numFields.slice(0, 4).map((f): Measure => ({ id: `mean:${f.key}`, label: `Mean ${f.label.toLowerCase()}`, unit: "", axis: `Mean of ${f.key}`, kind: "mean", field: f.key })),
  ];
  // with nothing to group by, the first number columns are cut into ranges so the chart still has a shape
  const groups: NonNullable<Dataset["groups"]> = [];
  if (!catFields.length && ai < 0) for (const f of numFields.slice(0, 2)) {
    const vs = rows.map((r) => r[f.key]).filter((v): v is number => typeof v === "number");
    if (vs.length < 5) continue;
    const lo = Math.min(...vs), hi = Math.max(...vs);
    if (!(hi > lo)) continue;
    const t = ticks(hi - lo, 8);
    const step = t[1] - t[0] || 1, start = Math.floor(lo / step) * step;
    const fmt = (v: number) => new Intl.NumberFormat("en-GB", { maximumFractionDigits: 3 }).format(v);
    const key = `__range:${f.key}`, order: string[] = [];
    for (let a = start; a <= hi; a += step) order.push(`${fmt(a)} to ${fmt(a + step)}`);
    for (const r of rows) { const v = r[f.key]; r[key] = typeof v === "number" ? order[Math.min(order.length - 1, Math.floor((v - start) / step))] : null; }
    groups.push({ key, label: `${f.label}, in ranges`, order });
  }

  const tally = (t: FieldType[]) => fields.filter((f) => t.includes(f.type)).length;
  const parts = ([[tally(["date"]), "date", "dates"], [tally(["number"]), "number", "numbers"], [tally(["category"]), "category", "categories"], [tally(["area"]), "area", "areas"], [Math.min(tally(["lat"]), tally(["lng"])), "latitude and longitude pair", "latitude and longitude pairs"], [tally(["id"]), "code", "codes"], [tally(["text"]), "free text", "free text"]] as [number, string, string][]).filter(([n]) => n);
  const note = `${capped ? `This file has more than ${MAX_ROWS.toLocaleString("en-GB")} rows. Showing the first ${MAX_ROWS.toLocaleString("en-GB")}. ` : ""}${fields.length} columns read as ${parts.map(([n, one, many]) => `${n} ${n === 1 ? one : many}`).join(", ")}.`;

  return {
    ok: true, note,
    dataset: {
      id: `file:${fileName}:${rows.length}`, name: fileName, short: "Your file", kind: "file", stage: "file",
      noun, nouns, records: "rows", fields, rows, areas, areaField, dateField: di >= 0 && months.length ? header[di] : null, months,
      filters: catFields.slice(0, 3).map((f) => f.key), measures, defaultMeasure: "n", ground: false, mapNote,
      about: "One row is one line of your file.", groups,
    },
  };
}
