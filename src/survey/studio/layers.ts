/* ════════════════════════════════════════════════════════════════════
   Map layers, computed.

   A layer is a recipe: a dataset, its coordinate columns, a kind (points,
   heat, hex bins), a measured field and a style. build() turns a recipe
   and rows into drawable features with their colours already resolved,
   plus a legend that names what is measured and in which unit. The
   MapLibre view and the SVG view draw the same features.

   Hex bins are H3 cells (h3-js, loaded when the first bin layer is drawn).
   ════════════════════════════════════════════════════════════════════ */

import { aggLabel, blank, colIndex, column, coords, num, said } from "./data";
import { isNumeric, uid, type Cell, type Layer, type LayerFilter, type LayerKind, type Loaded } from "./model";

/** Layer colours: each reads on the paper ground and on streets. */
export const SWATCHES = ["#0756d6", "#007c78", "#b42318", "#82510a", "#5b3fb5", "#11243f"];
/** Categories, in the order they are handed out. */
export const CATS = ["#0756d6", "#e0662d", "#007c78", "#a23b8f", "#c98a0b", "#3f6fb5", "#6b7a2b", "#b42318"];
export const OTHER = "#8a93a3";
export const MAX_CATS = CATS.length;

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const mix = (a: string, b: string, t: number) => { const x = hex(a), y = hex(b); return `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}`; };
/** Five steps from a pale tint of the colour to a shade darker than it. */
export const ramp = (c: string) => [mix("#f4f1e8", c, 0.22), mix("#f4f1e8", c, 0.45), mix("#f4f1e8", c, 0.7), c, mix(c, "#0c1729", 0.38)];

export type LegendEntry = { color: string; label: string };
export type Legend = { title: string; note?: string; entries: LegendEntry[]; gradient?: string[] };
export type Feature = { kind: "point"; at: [number, number]; color: string; r: number; w: number; tip: string } | { kind: "cell"; ring: [number, number][]; color: string; tip: string };
export type Built = { layer: Layer; features: Feature[]; legend: Legend; drawn: number; skipped: number; bounds: [number, number, number, number] | null; problem?: string };

const nf = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 2 });
const short = (v: number) => (Math.abs(v) >= 100 ? nf.format(Math.round(v)) : nf.format(Number(v.toPrecision(3))));

export function passes(f: LayerFilter | null, ds: Loaded): (r: Cell[]) => boolean {
  if (!f || f.value.trim() === "") return () => true;
  const i = colIndex(ds, f.column);
  if (i < 0) return () => true;
  const want = f.value.trim().toLowerCase();
  const n = Number(f.value);
  switch (f.op) {
    case "is": return (r) => String(r[i] ?? "").trim().toLowerCase() === want;
    case "not": return (r) => String(r[i] ?? "").trim().toLowerCase() !== want;
    case "contains": return (r) => String(r[i] ?? "").toLowerCase().includes(want);
    case "gt": return (r) => { const v = num(r[i]); return v != null && v > n; };
    case "lt": return (r) => { const v = num(r[i]); return v != null && v < n; };
  }
}

/** Five equal classes between the lowest and highest value, with readable edges. */
function classify(values: number[]) {
  let lo = Infinity, hi = -Infinity;
  for (const v of values) { if (v < lo) lo = v; if (v > hi) hi = v; }
  if (!values.length) { lo = 0; hi = 1; }
  if (hi === lo) hi = lo + 1;
  const step = (hi - lo) / 5;
  return { edges: [0, 1, 2, 3, 4, 5].map((k) => lo + k * step), of: (v: number) => Math.max(0, Math.min(4, Math.floor((v - lo) / step - 1e-9))) };
}
const classEntries = (edges: number[], colors: string[]): LegendEntry[] => colors.map((color, k) => ({ color, label: `${short(edges[k])} to ${short(edges[k + 1])}` }));

type H3 = { latLngToCell: (lat: number, lng: number, res: number) => string; cellToBoundary: (cell: string) => [number, number][] };
let h3: Promise<H3> | null = null;
const loadH3 = () => (h3 ??= import("h3-js").then((m) => ({ latLngToCell: m.latLngToCell, cellToBoundary: (c: string) => m.cellToBoundary(c) as [number, number][] })));

/** Average H3 edge length in kilometres, by resolution. */
const EDGE_KM = [1281, 484, 183, 69, 26, 9.85, 3.72, 1.41, 0.531, 0.201, 0.076, 0.029, 0.011];

export async function build(layer: Layer, ds: Loaded | undefined): Promise<Built> {
  const none = (problem: string): Built => ({ layer, features: [], legend: { title: layer.name, entries: [] }, drawn: 0, skipped: 0, bounds: null, problem });
  if (!ds) return none("Its dataset was deleted.");
  const la = colIndex(ds, layer.lat), lo = colIndex(ds, layer.lon);
  if (la < 0 || lo < 0) return none("Choose the latitude and longitude columns.");
  const ok = passes(layer.filter, ds);
  const fi = colIndex(ds, layer.field), fcol = column(ds, layer.field);
  const pts: { x: number; y: number; r: Cell[] }[] = [];
  let skipped = 0;
  let w = Infinity, s = Infinity, e = -Infinity, n = -Infinity;
  for (const r of ds.rows) {
    if (!ok(r)) continue;
    const y = num(r[la]), x = num(r[lo]);
    if (y == null || x == null || Math.abs(y) > 90 || Math.abs(x) > 180) { skipped++; continue; }
    pts.push({ x, y, r });
    if (x < w) w = x; if (x > e) e = x; if (y < s) s = y; if (y > n) n = y;
  }
  const bounds: Built["bounds"] = pts.length ? [w, s, e, n] : null;
  const unit = ds.meta.name;
  const labelCol = ds.meta.columns.find((c) => c.type === "id") ?? ds.meta.columns.find((c) => c.type === "text" || c.type === "category");
  const li = labelCol ? colIndex(ds, labelCol.key) : -1;

  if (layer.kind === "points") {
    const feats: Feature[] = [];
    let legend: Legend = { title: "One point per row", note: unit, entries: [{ color: layer.color, label: `${nf.format(pts.length)} rows` }] };
    let colorOf: (r: Cell[]) => string = () => layer.color;
    let tipOf: (r: Cell[]) => string = () => "";
    if (fcol && fi >= 0 && isNumeric(fcol.type)) {
      const vals = pts.map((p) => num(p.r[fi])).filter((v): v is number => v != null);
      const cls = classify(vals), colors = ramp(layer.color);
      colorOf = (r) => { const v = num(r[fi]); return v == null ? OTHER : colors[cls.of(v)]; };
      tipOf = (r) => { const v = num(r[fi]); return `${fcol.label}: ${v == null ? "not recorded" : `${short(v)}${fcol.unit ? ` ${fcol.unit}` : ""}`}`; };
      legend = { title: said(fcol), note: `One point per row of ${unit}`, entries: [...classEntries(cls.edges, colors), ...(vals.length < pts.length ? [{ color: OTHER, label: "Not recorded" }] : [])] };
    } else if (fcol && fi >= 0) {
      const counts = new Map<string, number>();
      for (const p of pts) { const v = p.r[fi]; if (!blank(v)) counts.set(String(v), (counts.get(String(v)) ?? 0) + 1); }
      const top = [...counts].sort((a, b) => b[1] - a[1]).slice(0, MAX_CATS);
      const pal = new Map(top.map(([k], i) => [k, CATS[i]]));
      const rest = counts.size - top.length;
      colorOf = (r) => (blank(r[fi]) ? OTHER : pal.get(String(r[fi])) ?? OTHER);
      tipOf = (r) => `${fcol.label}: ${blank(r[fi]) ? "not recorded" : r[fi]}`;
      legend = { title: fcol.label, note: `One point per row of ${unit}`, entries: [...top.map(([k, c]) => ({ color: pal.get(k)!, label: `${k} (${nf.format(c)})` })), ...(rest > 0 ? [{ color: OTHER, label: `${rest} other ${rest === 1 ? "value" : "values"}` }] : [])] };
    }
    for (const p of pts) feats.push({ kind: "point", at: [p.x, p.y], color: colorOf(p.r), r: layer.size, w: 1, tip: [li >= 0 && !blank(p.r[li]) ? String(p.r[li]) : "", tipOf(p.r)].filter(Boolean).join(" · ") });
    return { layer, features: feats, legend, drawn: pts.length, skipped, bounds };
  }

  const measured = fcol && fi >= 0 && isNumeric(fcol.type) ? fcol : null;

  if (layer.kind === "heat") {
    let max = 0;
    const ws = pts.map((p) => { const v = measured ? Math.max(0, num(p.r[fi]) ?? 0) : 1; if (v > max) max = v; return v; });
    const colors = ramp(layer.color);
    return {
      layer, drawn: pts.length, skipped, bounds,
      features: pts.map((p, i) => ({ kind: "point", at: [p.x, p.y], color: layer.color, r: layer.size, w: max ? ws[i] / max : 1, tip: "" })),
      legend: { title: measured ? `Density weighted by ${said(measured).toLowerCase()}` : "Density of rows", note: `${unit}. Shading is relative to the densest place on the map.`, entries: [], gradient: colors },
    };
  }

  // hex bins
  if (!pts.length) return { layer, features: [], legend: { title: aggLabel(measured ? layer.agg : "count", measured), entries: [] }, drawn: 0, skipped, bounds };
  const lib = await loadH3();
  const midLat = ((s + n) / 2) * (Math.PI / 180);
  const spanKm = Math.max((e - w) * 111.32 * Math.cos(midLat), (n - s) * 110.57, 0.05);
  let res = EDGE_KM.findIndex((k) => k * 1.8 <= spanKm / 9);
  if (res < 0) res = EDGE_KM.length - 1;
  res = Math.max(0, Math.min(12, res + Math.round(layer.size)));
  const cells = new Map<string, { n: number; sum: number; k: number }>();
  for (const p of pts) {
    const id = lib.latLngToCell(p.y, p.x, res);
    const c = cells.get(id) ?? { n: 0, sum: 0, k: 0 };
    c.n++;
    if (measured) { const v = num(p.r[fi]); if (v != null) { c.sum += v; c.k++; } }
    cells.set(id, c);
  }
  const valueOf = (c: { n: number; sum: number; k: number }) => (!measured ? c.n : !c.k ? null : layer.agg === "sum" ? c.sum : c.sum / c.k);
  const vals = [...cells.values()].map(valueOf).filter((v): v is number => v != null);
  const cls = classify(vals), colors = ramp(layer.color);
  const what = aggLabel(measured ? layer.agg : "count", measured);
  const feats: Feature[] = [...cells].map(([id, c]) => {
    const v = valueOf(c);
    return { kind: "cell", ring: lib.cellToBoundary(id).map(([lat, lng]) => [lng, lat] as [number, number]), color: v == null ? OTHER : colors[cls.of(v)], tip: `${what}: ${v == null ? "not recorded" : short(v)} · ${nf.format(c.n)} ${c.n === 1 ? "row" : "rows"}` };
  });
  const edge = EDGE_KM[res];
  return {
    layer, features: feats, drawn: pts.length, skipped, bounds,
    legend: { title: `${what} per cell`, note: `${unit}. Hexagonal cells about ${edge * 2 >= 1 ? `${short(edge * 2)} km` : `${Math.round(edge * 200) * 10} m`} across.`, entries: classEntries(cls.edges, colors) },
  };
}

/** The bounds that hold every built layer. */
export function boundsOf(built: Built[]): [number, number, number, number] | null {
  let out: [number, number, number, number] | null = null;
  for (const b of built) if (b.bounds && b.layer.visible) out = out ? [Math.min(out[0], b.bounds[0]), Math.min(out[1], b.bounds[1]), Math.max(out[2], b.bounds[2]), Math.max(out[3], b.bounds[3])] : [...b.bounds];
  return out;
}

/** A new layer over a dataset, or null when it has no coordinate columns. */
export function newLayer(ds: Loaded, kind: LayerKind, existing: Layer[]): Layer | null {
  const c = coords(ds.meta.columns);
  if (!c) return null;
  const used = new Set(existing.map((l) => l.color));
  const color = SWATCHES.find((s) => !used.has(s)) ?? SWATCHES[existing.length % SWATCHES.length];
  /* the first category with few enough values to read as colours */
  const firstCat = ds.meta.columns.find((col, i) => { if (col.type !== "category") return false; const seen = new Set<string>(); for (const r of ds.rows) { if (r[i] != null) seen.add(String(r[i])); if (seen.size > MAX_CATS) return false; } return seen.size > 1; });
  const taken = new Set(existing.map((l) => l.name));
  let name = ds.meta.name.replace(/\s*\(sample\)$/i, "");
  if (taken.has(name)) { name = `${name}, ${kind === "points" ? "points" : kind === "heat" ? "heat" : "bins"}`; for (let i = 2; taken.has(name); i++) name = `${name.replace(/ \d+$/, "")} ${i}`; }
  return { id: uid("lyr"), name, datasetId: ds.meta.id, kind, lat: c.lat, lon: c.lon, field: kind === "points" ? firstCat?.key ?? null : null, agg: "mean", color, size: kind === "points" ? 5 : kind === "heat" ? 22 : 0, opacity: kind === "points" ? 0.85 : 0.75, visible: true, filter: null };
}
