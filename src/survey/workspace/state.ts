/* ════════════════════════════════════════════════════════════════════
   The workspace's state, and the link that carries it.

   A project is a name, one dataset, what one row describes (the entity
   and the columns that hold its id, place, time and category), the
   filters in force, and the things pinned to its dashboard. All of it
   fits in a URL hash, so a link can reopen the same view. The link
   never carries data: sample data is rebuilt from its seed in the
   browser, and an uploaded file is named as missing, not included.
   ════════════════════════════════════════════════════════════════════ */

import { DATASETS, type Dataset, type Filters } from "../explorer/data";

export type StepId = "project" | "entities" | "explore" | "models" | "kaju" | "dashboard" | "share";
export const STEPS: { id: StepId; label: string }[] = [
  { id: "project", label: "Project" },
  { id: "entities", label: "Entities" },
  { id: "explore", label: "Explore" },
  { id: "models", label: "Models" },
  { id: "kaju", label: "Ask the agent" },
  { id: "dashboard", label: "Dashboard" },
  { id: "share", label: "Share" },
];

export type View = "map" | "chart" | "time" | "table";
export const VIEWS: View[] = ["map", "chart", "time", "table"];

/** What one row describes, and which columns say who, where, when and what kind. */
export type EntityDef = { name: string; id: string | null; place: string | null; date: string | null; cat: string | null };

/** The intervention plan's settings. `pop` is the visitor's own estimate of animals in each area. */
export type PlanParams = { pop: number; teams: number; days: number; per: number };
export const PLAN_DEFAULT: PlanParams = { pop: 400, teams: 3, days: 4, per: 45 };

/** Something kept on the dashboard. It holds a recipe, not numbers: it is recomputed from the rows whenever it is drawn. */
export type PinSpec =
  | { k: "map"; m: string; f: Filters; t: string }
  | { k: "chart"; m: string; by: string; f: Filters; t: string }
  | { k: "time"; m: string; f: Filters; t: string }
  | { k: "rows"; f: Filters; t: string }
  | { k: "coverage"; f: Filters; t: string }
  | { k: "plan"; f: Filters; p: PlanParams; t: string };
export type Pin = PinSpec & { id: string };
export const PIN_KIND: Record<PinSpec["k"], string> = { map: "Map", chart: "Chart", time: "Timeline", rows: "Filtered view", coverage: "Model run", plan: "Draft plan" };
export const MAX_PINS = 12;

/** Same recipe, ignoring the pin's id and title. */
export const samePin = (a: PinSpec, b: PinSpec) => {
  const key = (p: PinSpec) => JSON.stringify({ ...p, t: undefined, id: undefined });
  return key(a) === key(b);
};

let seq = 0;
export const pinId = () => `p${Date.now().toString(36)}${(seq++).toString(36)}`;

/* ── the link ───────────────────────────────────────────────────────── */

export const DEMO_IDS = DATASETS.map((d) => d.id);
export type Shared = { name: string; d: string; e: EntityDef; f: Filters; m: string | null; v: View; pins: Pin[]; p: PlanParams };

const PREFIX = "ws=";

function toB64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64(s: string): string {
  const b = atob(s.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((s.length + 3) % 4));
  return new TextDecoder().decode(Uint8Array.from(b, (c) => c.charCodeAt(0)));
}

export function encode(s: Shared): string {
  const short = { n: s.name, d: s.d, e: s.e, f: s.f, m: s.m, v: s.v, p: s.p, pins: s.pins.map(({ id: _id, ...rest }) => rest) };
  return `#${PREFIX}${toB64(JSON.stringify(short))}`;
}

/* everything read back from a link is checked, because anyone can write one */
const str = (v: unknown, max = 80): string | null => (typeof v === "string" && v.length <= max ? v : null);
const int = (v: unknown, lo: number, hi: number): number | null => (typeof v === "number" && Number.isInteger(v) && v >= lo && v <= hi ? v : null);

function filtersOf(v: unknown): Filters {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const cats: Record<string, string> = {};
  if (o.cats && typeof o.cats === "object") for (const [k, x] of Object.entries(o.cats as Record<string, unknown>).slice(0, 8)) { const s = str(x, 120); if (str(k) && s) cats[k] = s; }
  const r = Array.isArray(o.range) && o.range.length === 2 ? [int(o.range[0], 0, 1200), int(o.range[1], 0, 1200)] : null;
  return { cats, range: r && r[0] != null && r[1] != null && r[0] <= r[1] ? [r[0], r[1]] : null, area: str(o.area, 120) };
}
function planOf(v: unknown): PlanParams {
  const o = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  return { pop: int(o.pop, 1, 1_000_000) ?? PLAN_DEFAULT.pop, teams: int(o.teams, 1, 100) ?? PLAN_DEFAULT.teams, days: int(o.days, 1, 365) ?? PLAN_DEFAULT.days, per: int(o.per, 1, 10_000) ?? PLAN_DEFAULT.per };
}
function pinOf(v: unknown): Pin | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const t = str(o.t, 140) ?? "Pinned";
  const f = filtersOf(o.f);
  const id = pinId();
  switch (o.k) {
    case "map": case "time": { const m = str(o.m); return m ? { k: o.k, m, f, t, id } : null; }
    case "chart": { const m = str(o.m), by = str(o.by, 120); return m && by ? { k: "chart", m, by, f, t, id } : null; }
    case "rows": case "coverage": return { k: o.k, f, t, id };
    case "plan": return { k: "plan", f, p: planOf(o.p), t, id };
    default: return null;
  }
}

export function decode(hash: string): Shared | null {
  const h = hash.replace(/^#/, "");
  if (!h.startsWith(PREFIX)) return null;
  try {
    const o = JSON.parse(fromB64(h.slice(PREFIX.length))) as Record<string, unknown>;
    const d = o.d === "file" || DEMO_IDS.includes(String(o.d)) ? String(o.d) : null;
    if (!d) return null;
    const e = (o.e && typeof o.e === "object" ? o.e : {}) as Record<string, unknown>;
    const name = str(o.n) ?? "Untitled project";
    return {
      name, d,
      e: { name: str(e.name, 40) ?? "Record", id: str(e.id, 120), place: str(e.place, 120), date: str(e.date, 120), cat: str(e.cat, 120) },
      f: filtersOf(o.f), m: str(o.m, 120), v: VIEWS.includes(o.v as View) ? (o.v as View) : "map",
      pins: (Array.isArray(o.pins) ? o.pins : []).slice(0, MAX_PINS).map(pinOf).filter((p): p is Pin => !!p),
      p: planOf(o.p),
    };
  } catch {
    return null;
  }
}

/** The display name of a dataset inside the workspace: samples say so in their name. */
export function title(ds: Dataset): string {
  if (ds.kind === "file") return ds.name;
  return ({ canine: "Canine register (sample)", livestock: "Herd visits (sample)", coldchain: "Cold chain log (sample)" } as Record<string, string>)[ds.id] ?? `${ds.short} (sample)`;
}
