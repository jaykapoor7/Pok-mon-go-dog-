/* ════════════════════════════════════════════════════════════════════
   The explorer's demonstration data and the arithmetic every view shares.

   Three datasets, each generated from a fixed seed so the server and the
   browser draw the same thing. Nothing here is a real place, person,
   organisation or product: areas are "Ward 12", "Block C", "Site 04".
   Only the first dataset is in the domain Junewell is deployed in; the
   other two are illustrations and say so wherever they are shown.
   ════════════════════════════════════════════════════════════════════ */

export type Cell = string | number | null;
/** `_m` is the row's month as year × 12 + month (−1 without a date); `_a` its area. */
export type Row = { _m: number; _a: string | null; [k: string]: Cell };

export type FieldType = "id" | "date" | "number" | "category" | "area" | "text" | "lat" | "lng";
export type Field = { key: string; label: string; type: FieldType; unit?: string };
export type MeasureKind = "count" | "share" | "mean" | "sum";
export type Measure = { id: string; label: string; unit: string; axis: string; kind: MeasureKind; field?: string; match?: string[] };
export type AreaDef = { id: string; short: string; col: number; row: number };

export type Dataset = {
  id: string;
  name: string;
  short: string;
  kind: "demo" | "file";
  /** Only "deployed" is a domain Junewell works in today. */
  stage: "deployed" | "emerging" | "file";
  noun: string;
  nouns: string;
  records: string;
  fields: Field[];
  rows: Row[];
  areas: AreaDef[];
  areaField: string | null;
  dateField: string | null;
  months: number[];
  filters: string[];
  measures: Measure[];
  defaultMeasure: string;
  /** Draw the painted ground (river, roads) under the areas. */
  ground: boolean;
  mapNote?: string;
  /** One sentence: what one row is. */
  about: string;
  /** Extra ways to group bars, kept in their own order (a file's number columns, cut into ranges). */
  groups?: { key: string; label: string; order: string[] }[];
};

export type Filters = { cats: Record<string, string>; range: [number, number] | null; area: string | null };
export const NO_FILTERS: Filters = { cats: {}, range: null, area: null };

/** Below this many records a share or a mean is not shown: it would be noise. */
export const MIN_N = 5;

const MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const monthShort = (o: number) => MON[((o % 12) + 12) % 12];
export const monthLabel = (o: number) => `${monthShort(o)} ${Math.floor(o / 12)}`;
export const rangeLabel = (a: number, b: number) => (a === b ? monthLabel(a) : Math.floor(a / 12) === Math.floor(b / 12) ? `${monthShort(a)} to ${monthLabel(b)}` : `${monthLabel(a)} to ${monthLabel(b)}`);

const nf0 = new Intl.NumberFormat("en-GB", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("en-GB", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const int = (n: number) => nf0.format(n);
export function fmt(v: number | null, m: Measure, withUnit = true): string {
  if (v == null) return "–";
  if (m.kind === "share") return `${nf0.format(v)}${withUnit ? "%" : ""}`;
  if (m.kind === "mean") return `${nf1.format(v)}${withUnit && m.unit ? ` ${m.unit}` : ""}`;
  return nf0.format(v);
}

/** The unit a map or legend is read in, said in full. */
export function unitLine(m: Measure, ds: Dataset): string {
  if (m.kind === "share") return `% of ${ds.records} in each ${ds.noun}`;
  if (m.kind === "count") return `${ds.records} per ${ds.noun}`;
  if (m.kind === "sum") return `${m.unit} per ${ds.noun}`;
  return `${m.unit ? `${m.unit}, ` : ""}mean per ${ds.noun}`;
}

/** Ready-made time windows for a dataset's months, as index ranges. */
export function windows(ds: Dataset): { id: string; label: string; range: [number, number] }[] {
  const N = ds.months.length;
  if (N < 2) return [];
  const out: { id: string; label: string; range: [number, number] }[] = [];
  for (const k of [12, 6, 3]) if (N > k) out.push({ id: `last${k}`, label: `Last ${k} months`, range: [N - k, N - 1] });
  const years = [...new Set(ds.months.map((o) => Math.floor(o / 12)))];
  if (years.length > 1 && years.length <= 6) for (const y of years) {
    const idx = ds.months.map((o, i) => (Math.floor(o / 12) === y ? i : -1)).filter((i) => i >= 0);
    const a = idx[0], b = idx[idx.length - 1];
    if (b > a) out.push({ id: `y${y}`, label: String(y), range: [a, b] });
  }
  return out;
}

/* ── filtering and aggregation ───────────────────────────────────────── */

export function applyFilters(ds: Dataset, f: Filters, skip: { time?: boolean; area?: boolean } = {}): Row[] {
  const cats = Object.entries(f.cats).filter(([, v]) => v);
  const lo = f.range && !skip.time ? ds.months[f.range[0]] : null;
  const hi = f.range && !skip.time ? ds.months[f.range[1]] : null;
  const area = skip.area ? null : f.area;
  if (!cats.length && lo == null && !area) return ds.rows;
  return ds.rows.filter((r) => {
    if (area && r._a !== area) return false;
    if (lo != null && hi != null && (r._m < lo || r._m > hi)) return false;
    for (const [k, v] of cats) if (r[k] !== v) return false;
    return true;
  });
}

export type Agg = { key: string; v: number | null; n: number };

export function measure(rows: Row[], m: Measure): { v: number | null; n: number } {
  const n = rows.length;
  if (m.kind === "count") return { v: n, n };
  if (m.kind === "share") {
    if (n < MIN_N) return { v: null, n };
    let hit = 0;
    for (const r of rows) if (m.match!.includes(String(r[m.field!]))) hit++;
    return { v: (100 * hit) / n, n };
  }
  let sum = 0, k = 0;
  for (const r of rows) { const x = r[m.field!]; if (typeof x === "number") { sum += x; k++; } }
  if (m.kind === "sum") return { v: sum, n };
  return { v: k < MIN_N ? null : sum / k, n };
}

export function groupBy(rows: Row[], key: string, m: Measure, keys?: string[]): Agg[] {
  const buckets = new Map<string, Row[]>();
  if (keys) for (const k of keys) buckets.set(k, []);
  for (const r of rows) {
    const k = r[key];
    if (k == null || k === "") continue;
    const s = String(k);
    const b = buckets.get(s);
    if (b) b.push(r); else if (!keys) buckets.set(s, [r]);
  }
  return [...buckets].map(([k, rs]) => ({ key: k, ...measure(rs, m) }));
}

export const distinct = (rows: Row[], key: string) => {
  const s = new Set<string>();
  for (const r of rows) { const v = r[key]; if (v != null && v !== "") s.add(String(v)); }
  return [...s];
};

/* ── scales ──────────────────────────────────────────────────────────── */

/** The sequential ramp: paper-green to the Drishti teal and one step past it. */
export const RAMP = ["#dcebe3", "#a8d3c8", "#68b7ab", "#16807a", "#005c5a"];
export const RAMP_INK = ["#11243f", "#11243f", "#11243f", "#ffffff", "#ffffff"];

export function niceMax(v: number): number {
  if (!(v > 0)) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  for (const s of [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]) if (s * p >= v) return s * p;
  return 10 * p;
}
export function ticks(max: number, want = 4): number[] {
  if (!(max > 0)) return [0];
  const p = Math.pow(10, Math.floor(Math.log10(max / want)));
  const step = [1, 2, 2.5, 5, 10, 20].map((s) => s * p).find((s) => max / s <= want + 1 + 1e-9) ?? max;
  const out: number[] = [];
  for (let t = 0; t <= max + 1e-9; t += step) out.push(Math.round(t * 1000) / 1000);
  return out;
}

/** Five equal classes between rounded ends; returns the edges and a classifier. */
export function classes(values: (number | null)[], m: Measure) {
  const vs = values.filter((v): v is number => v != null);
  let lo = vs.length ? Math.min(...vs) : 0;
  let hi = vs.length ? Math.max(...vs) : 1;
  // counts start at zero unless every area sits high, when zero would push them all into the top class
  if ((m.kind === "count" || m.kind === "sum") && lo < hi * 0.4) lo = 0;
  const unit = m.kind === "share" ? 5 : hi - lo > 40 ? 10 : hi - lo > 8 ? 5 : 1;
  lo = Math.floor(lo / unit) * unit;
  hi = Math.ceil(hi / unit) * unit;
  while ((hi - lo) % 5 !== 0) hi += unit;
  if (hi <= lo) hi = lo + 5;
  const step = (hi - lo) / 5;
  const edges = [0, 1, 2, 3, 4, 5].map((i) => lo + i * step);
  return { edges, of: (v: number) => Math.max(0, Math.min(4, Math.floor((v - lo) / step - 1e-9))) };
}

/* ── the hex plate ───────────────────────────────────────────────────── */

export const HEX_R = 40;
export const HEX_W = Math.sqrt(3) * HEX_R;
export const hexCentre = (col: number, row: number): [number, number] => [HEX_W * (col + (row % 2 ? 0.5 : 0)) + HEX_W / 2, HEX_R * 1.5 * row + HEX_R];

/** A pointy-top hexagon with softened corners. */
export function hexPath(cx: number, cy: number, r: number, soft = 7): string {
  const p = [0, 1, 2, 3, 4, 5].map((i) => { const a = (Math.PI / 180) * (60 * i - 90); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
  const f = (n: number) => Math.round(n * 10) / 10;
  let d = "";
  for (let i = 0; i < 6; i++) {
    const a = p[(i + 5) % 6], b = p[i], c = p[(i + 1) % 6];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const s = [b[0] + ((a[0] - b[0]) * soft) / la, b[1] + ((a[1] - b[1]) * soft) / la];
    const e = [b[0] + ((c[0] - b[0]) * soft) / lc, b[1] + ((c[1] - b[1]) * soft) / lc];
    d += `${i ? "L" : "M"}${f(s[0])} ${f(s[1])}Q${f(b[0])} ${f(b[1])} ${f(e[0])} ${f(e[1])}`;
  }
  return d + "Z";
}

function maskAreas(mask: string[], name: (i: number) => [string, string]): AreaDef[] {
  const out: AreaDef[] = [];
  mask.forEach((line, row) => [...line].forEach((ch, col) => { if (ch === "x") { const [id, short] = name(out.length); out.push({ id, short, col, row }); } }));
  return out;
}

/* ── seeded generation ───────────────────────────────────────────────── */

function mulberry(seed: number) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const pad = (n: number, w = 2) => String(n).padStart(w, "0");
const pick = <T,>(r: () => number, opts: [T, number][]): T => {
  let x = r() * opts.reduce((s, o) => s + o[1], 0);
  for (const [v, w] of opts) { x -= w; if (x <= 0) return v; }
  return opts[opts.length - 1][0];
};
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

const START = 2025 * 12; // January 2025
const MONTHS = 22; // to October 2026

type Ctx = { r: () => number; area: AreaDef; g: number; h: number; t: number; i: number };

function build(seed: number, n: number, areas: AreaDef[], season: (t: number, i: number) => number, row: (c: Ctx) => Record<string, Cell>, dateKey: string, areaKey: string): Row[] {
  const r = mulberry(seed);
  // each area has a size, and two slowly varying tendencies across the plate
  const prof = areas.map((a) => ({ a, w: 0.45 + r() * 1.3, g: clamp(0.12 + 0.7 * ((a.col / 6) * 0.6 + (1 - a.row / 4) * 0.4) + (r() - 0.5) * 0.26), h: clamp(0.15 + 0.7 * ((1 - a.col / 6) * 0.5 + (a.row / 4) * 0.5) + (r() - 0.5) * 0.3) }));
  const mw = Array.from({ length: MONTHS }, (_, i) => Math.max(0.15, season(i / (MONTHS - 1), i) * (0.8 + r() * 0.4)));
  const rows: Row[] = [];
  for (let k = 0; k < n; k++) {
    const p = pick(r, prof.map((x) => [x, x.w] as [typeof x, number]));
    const mi = pick(r, mw.map((w, i) => [i, w] as [number, number]));
    const o = START + mi;
    const day = 1 + Math.floor(r() * 28);
    const body = row({ r, area: p.a, g: p.g, h: p.h, t: mi / (MONTHS - 1), i: k });
    rows.push({ ...body, [dateKey]: `${Math.floor(o / 12)}-${pad((o % 12) + 1)}-${pad(day)}`, [areaKey]: p.a.id, _m: o, _a: p.a.id });
  }
  rows.sort((a, b) => (a[dateKey]! < b[dateKey]! ? -1 : a[dateKey]! > b[dateKey]! ? 1 : 0));
  return rows;
}

const monthsAll = Array.from({ length: MONTHS }, (_, i) => START + i);
const order = (rows: Row[], idKey: string, prefix: string, fields: Field[]): Row[] =>
  rows.map((r, i) => { const o: Row = { _m: r._m, _a: r._a }; for (const f of fields) o[f.key] = f.key === idKey ? `${prefix}-${pad(i + 1, 4)}` : r[f.key]; return o; });

function canine(): Dataset {
  const areas = maskAreas([".xxxx..", "xxxxx..", ".xxxxx.", "..xxxx.", "...xx.."], (i) => [`Ward ${pad(i + 1)}`, pad(i + 1)]);
  const fields: Field[] = [
    { key: "record_id", label: "Record", type: "id" },
    { key: "date", label: "Date", type: "date" },
    { key: "ward", label: "Ward", type: "area" },
    { key: "vaccination", label: "Vaccination", type: "category" },
    { key: "sterilised", label: "Sterilised", type: "category" },
    { key: "sex", label: "Sex", type: "category" },
    { key: "age_years", label: "Age", type: "number", unit: "years" },
    { key: "source", label: "Source", type: "category" },
  ];
  const rows = build(4117, 1240, areas, (t, i) => 0.7 + 0.5 * t + (i % 6 === 2 || i % 6 === 3 ? 0.7 : 0), ({ r, g, h, t }) => {
    const vax = r() < 0.1 + 0.56 * g + 0.28 * t;
    return {
      vaccination: !vax ? "Not vaccinated" : r() < 0.12 + 0.5 * t ? "Vaccinated and boosted" : "Vaccinated, not yet boosted",
      sterilised: r() < 0.12 + 0.6 * h + 0.12 * t ? "Sterilised" : "Not sterilised",
      sex: r() < 0.52 ? "Female" : "Male",
      age_years: Math.round((0.5 + Math.pow(r(), 1.7) * 11) * 2) / 2,
      source: pick(r, [["Field survey", 55], ["Clinic record", 30], ["Community report", 15]]),
    };
  }, "date", "ward");
  return {
    id: "canine", name: "Canine vaccination and sterilisation records", short: "Canine health", kind: "demo", stage: "deployed",
    noun: "ward", nouns: "wards", records: "records", fields, rows: order(rows, "record_id", "CN", fields), areas, areaField: "ward", dateField: "date", months: monthsAll,
    filters: ["vaccination", "sterilised", "source"],
    measures: [
      { id: "vax", label: "Vaccinated share", unit: "%", axis: "Share of records vaccinated, %", kind: "share", field: "vaccination", match: ["Vaccinated and boosted", "Vaccinated, not yet boosted"] },
      { id: "ster", label: "Sterilised share", unit: "%", axis: "Share of records sterilised, %", kind: "share", field: "sterilised", match: ["Sterilised"] },
      { id: "n", label: "Records", unit: "records", axis: "Number of records", kind: "count" },
    ],
    defaultMeasure: "vax", ground: true,
    about: "One row per dog seen: vaccination, sterilisation, sex, age and how it was recorded.",
  };
}

function livestock(): Dataset {
  const areas = maskAreas(["xx..xx.", "xxxxx..", ".xxxxx.", ".xxx.xx", "..x...."], (i) => [`Block ${String.fromCharCode(65 + i)}`, String.fromCharCode(65 + i)]);
  const fields: Field[] = [
    { key: "visit_id", label: "Visit", type: "id" },
    { key: "date", label: "Date", type: "date" },
    { key: "block", label: "Block", type: "area" },
    { key: "species", label: "Species", type: "category" },
    { key: "reason", label: "Reason", type: "category" },
    { key: "outcome", label: "Outcome", type: "category" },
    { key: "animals_examined", label: "Examined", type: "number", unit: "animals" },
  ];
  const rows = build(2203, 860, areas, (t, i) => 0.9 + 0.25 * Math.sin((i / 12) * Math.PI * 2 - 1) + 0.2 * t, ({ r, g, h }) => {
    const species = pick(r, [["Cattle", 30 + 30 * g], ["Buffalo", 22], ["Goat", 16 + 26 * h], ["Sheep", 10]]);
    const reason = pick(r, [["Routine check", 50], ["Vaccination", 30], ["Illness reported", 12 + 16 * h]]);
    return {
      species, reason,
      outcome: reason === "Illness reported" ? pick(r, [["Treated", 55], ["Follow-up due", 40], ["Healthy", 5]]) : pick(r, [["Healthy", 78 - 20 * h], ["Treated", 10], ["Follow-up due", 8 + 18 * h]]),
      animals_examined: Math.round((species === "Goat" || species === "Sheep" ? 14 : 6) + r() * (species === "Goat" || species === "Sheep" ? 40 : 22)),
    };
  }, "date", "block");
  return {
    id: "livestock", name: "Livestock herd health visits", short: "Herd health", kind: "demo", stage: "emerging",
    noun: "block", nouns: "blocks", records: "visits", fields, rows: order(rows, "visit_id", "HV", fields), areas, areaField: "block", dateField: "date", months: monthsAll,
    filters: ["species", "reason", "outcome"],
    measures: [
      { id: "n", label: "Visits", unit: "visits", axis: "Number of visits", kind: "count" },
      { id: "exam", label: "Animals examined", unit: "animals", axis: "Animals examined", kind: "sum", field: "animals_examined" },
      { id: "follow", label: "Follow-up due share", unit: "%", axis: "Share of visits with a follow-up due, %", kind: "share", field: "outcome", match: ["Follow-up due"] },
    ],
    defaultMeasure: "n", ground: true,
    about: "One row per herd visit: species, reason, outcome and animals examined.",
  };
}

function coldchain(): Dataset {
  const areas = maskAreas(["..xxxx.", ".xxxxx.", "xxxxx..", "xxxx...", ".xx...."], (i) => [`Site ${pad(i + 1)}`, pad(i + 1)]);
  const fields: Field[] = [
    { key: "record_id", label: "Record", type: "id" },
    { key: "date", label: "Date", type: "date" },
    { key: "site", label: "Site", type: "area" },
    { key: "storage", label: "Storage", type: "category" },
    { key: "temperature", label: "Temperature", type: "category" },
    { key: "logged_by", label: "Logged by", type: "category" },
    { key: "max_temp_c", label: "Max temp", type: "number", unit: "°C" },
    { key: "doses_used", label: "Doses used", type: "number", unit: "doses" },
  ];
  const rows = build(9051, 940, areas, (t, i) => 0.8 + 0.3 * t + (i % 12 >= 3 && i % 12 <= 5 ? 0.35 : 0), ({ r, g, h, t }) => {
    const storage = pick(r, [["Cold room", 20 + 30 * g], ["Refrigerator", 50], ["Carrier box", 14 + 26 * h]]);
    const month = Math.round(t * (MONTHS - 1)) % 12;
    const hot = month >= 3 && month <= 5 ? 0.1 : 0;
    const exc = r() < (storage === "Carrier box" ? 0.2 : storage === "Refrigerator" ? 0.09 : 0.03) + 0.16 * h + hot;
    return {
      storage,
      temperature: exc ? "Excursion logged" : "In range",
      logged_by: pick(r, [["Automatic logger", storage === "Carrier box" ? 20 : 60], ["Site staff", 40]]),
      max_temp_c: Math.round((exc ? 8.2 + r() * 5.5 : 2.4 + r() * 5.4) * 10) / 10,
      doses_used: Math.round(8 + r() * (storage === "Cold room" ? 90 : 40)),
    };
  }, "date", "site");
  return {
    id: "coldchain", name: "Vaccine cold-chain and dose records", short: "Cold chain", kind: "demo", stage: "emerging",
    noun: "site", nouns: "sites", records: "records", fields, rows: order(rows, "record_id", "CC", fields), areas, areaField: "site", dateField: "date", months: monthsAll,
    filters: ["storage", "temperature", "logged_by"],
    measures: [
      { id: "exc", label: "Excursion share", unit: "%", axis: "Share of records with a temperature excursion, %", kind: "share", field: "temperature", match: ["Excursion logged"] },
      { id: "doses", label: "Doses used", unit: "doses", axis: "Doses used", kind: "sum", field: "doses_used" },
      { id: "temp", label: "Mean max temperature", unit: "°C", axis: "Mean of the maximum temperature logged, °C", kind: "mean", field: "max_temp_c" },
      { id: "n", label: "Records", unit: "records", axis: "Number of records", kind: "count" },
    ],
    defaultMeasure: "exc", ground: true,
    about: "One row per storage check: where doses were kept, the temperature logged and doses used.",
  };
}

export const DATASETS: Dataset[] = [canine(), livestock(), coldchain()];

/** The visible columns of a dataset as CSV text. */
export function toCsv(ds: Dataset): string {
  const esc = (v: Cell) => { const s = v == null ? "" : String(v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  return [ds.fields.map((f) => f.key).join(","), ...ds.rows.map((r) => ds.fields.map((f) => esc(r[f.key])).join(","))].join("\n") + "\n";
}
