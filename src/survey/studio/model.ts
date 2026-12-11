/* ════════════════════════════════════════════════════════════════════
   Junewell Studio: the project document.

   A project is one JSON document (everything below) plus the rows of its
   datasets, which are stored beside it and keyed by dataset id. The
   document never holds a computed figure: layers, charts, tiles and
   figures are recipes over datasets and are recomputed when drawn. Model
   runs are the exception, because a run is a record of what was computed
   from which inputs at a given time.

   docs/WORKSPACE.md maps each type here to a table in
   supabase/proposed/workspace-projects.sql.
   ════════════════════════════════════════════════════════════════════ */

export type Cell = string | number | null;

export type ColType = "text" | "category" | "number" | "date" | "lat" | "lon" | "id";
export const COL_TYPES: ColType[] = ["text", "category", "number", "date", "lat", "lon", "id"];
export const COL_WORD: Record<ColType, string> = { text: "Text", category: "Category", number: "Number", date: "Date", lat: "Latitude", lon: "Longitude", id: "Identifier" };
export const isNumeric = (t: ColType) => t === "number" || t === "lat" || t === "lon";

export type Column = { key: string; label: string; type: ColType; unit?: string };

export type DatasetOrigin =
  | { kind: "csv"; file: string }
  | { kind: "sample"; sample: string }
  | { kind: "sql"; sql: string };

export type DatasetMeta = {
  id: string;
  name: string;
  origin: DatasetOrigin;
  columns: Column[];
  rowCount: number;
  /** One sentence about the rows, shown under the name. */
  note?: string;
  createdAt: string;
};

/** A dataset with its rows in memory. Rows are arrays in column order. */
export type Loaded = { meta: DatasetMeta; rows: Cell[][] };

export type Agg = "count" | "distinct" | "sum" | "mean" | "min" | "max";
export const AGG_WORD: Record<Agg, string> = { count: "Count of rows", distinct: "Distinct values", sum: "Sum", mean: "Mean", min: "Minimum", max: "Maximum" };

/* ── map ─────────────────────────────────────────────────────────────── */

export type LayerKind = "points" | "heat" | "grid";
export const LAYER_WORD: Record<LayerKind, string> = { points: "Points", heat: "Heat", grid: "Hex bins" };
export type FilterOp = "is" | "not" | "contains" | "gt" | "lt";
export const OP_WORD: Record<FilterOp, string> = { is: "is", not: "is not", contains: "contains", gt: "is above", lt: "is below" };
export type LayerFilter = { column: string; op: FilterOp; value: string };

export type Layer = {
  id: string;
  name: string;
  datasetId: string;
  kind: LayerKind;
  lat: string;
  lon: string;
  /** Points: the column that sets the colour. Bins and heat: the number column that is measured. Null counts rows. */
  field: string | null;
  /** How bins summarise `field`. */
  agg: "sum" | "mean";
  /** The single colour, and the dark end of a numeric ramp. */
  color: string;
  /** Points: radius in pixels. Heat: radius in pixels. Bins: steps finer (+) or coarser (−) than the automatic cell size. */
  size: number;
  opacity: number;
  visible: boolean;
  filter: LayerFilter | null;
};

export type MapView = { center: [number, number]; zoom: number };
export type MapDoc = {
  /** "streets" draws OpenStreetMap streets under the layers; "plain" draws the layers on a flat ground. */
  basemap: "plain" | "streets";
  view: MapView | null;
  /** Drawn bottom to top in reverse: the first layer is on top. */
  layers: Layer[];
};

/* ── queries, charts, dashboards, runs ───────────────────────────────── */

export type SavedQuery = { id: string; name: string; sql: string; updatedAt: string };

export type Source = { kind: "dataset"; id: string } | { kind: "query"; id: string };

export type ChartSpec = { source: Source; kind: "bar" | "line"; x: string; y: string | null; agg: Agg };

export type FigureSpec =
  | { from: "data"; source: Source; column: string | null; agg: Agg }
  | { from: "run"; runId: string; path: string; label: string };

export type TileBody =
  | { kind: "map"; view: MapView | null }
  | { kind: "chart"; chart: ChartSpec }
  | { kind: "table"; source: Source }
  | { kind: "run"; runId: string }
  | { kind: "figure"; figure: FigureSpec }
  | { kind: "text"; text: string };
export type Tile = { id: string; title: string; wide: boolean } & TileBody;
export const TILE_WORD: Record<TileBody["kind"], string> = { map: "Map", chart: "Chart", table: "Table", run: "Model result", figure: "Figure", text: "Text" };

export type Dashboard = { id: string; name: string; tiles: Tile[] };

export type ModelRun = {
  id: string;
  modelId: string;
  modelName: string;
  version: string;
  /** The exact input the model was given. */
  inputs: unknown;
  /** Where each input came from, in words ("Areas: 20 rows of Coverage by ward"). */
  sources: string[];
  ok: boolean;
  output?: unknown;
  reason?: string;
  warnings: string[];
  ms: number;
  at: string;
};

export type Project = {
  schema: 1;
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
  datasets: DatasetMeta[];
  map: MapDoc;
  queries: SavedQuery[];
  dashboards: Dashboard[];
  runs: ModelRun[];
};

export type ProjectSummary = { id: string; name: string; updatedAt: string; datasets: number; dashboards: number; runs: number };

/** A project as a file: the document and every dataset's rows. */
export type ProjectFile = { format: "junewell-project"; version: 1; exportedAt: string; project: Project; rows: Record<string, Cell[][]> };

/* ── limits ──────────────────────────────────────────────────────────── */

export const MAX_DATASETS = 12;
export const MAX_RUNS = 60;
export const MAX_TILES = 16;
export const MAX_IMPORT_BYTES = 40 * 1024 * 1024;

/* ── small helpers ───────────────────────────────────────────────────── */

let seq = 0;
export const uid = (prefix: string) => `${prefix}_${Date.now().toString(36)}${(seq++).toString(36)}${Math.random().toString(36).slice(2, 6)}`;
export const now = () => new Date().toISOString();

export function emptyProject(name: string): Project {
  const t = now();
  return { schema: 1, id: uid("prj"), name, createdAt: t, updatedAt: t, datasets: [], map: { basemap: "plain", view: null, layers: [] }, queries: [], dashboards: [], runs: [] };
}

export const summary = (p: Project): ProjectSummary => ({ id: p.id, name: p.name, updatedAt: p.updatedAt, datasets: p.datasets.length, dashboards: p.dashboards.length, runs: p.runs.length });

/** A name not already in `taken`: "Sites", then "Sites 2", "Sites 3". */
export function freeName(want: string, taken: string[]): string {
  const base = want.trim().slice(0, 60) || "Untitled";
  const has = new Set(taken.map((t) => t.toLowerCase()));
  if (!has.has(base.toLowerCase())) return base;
  for (let i = 2; ; i++) { const n = `${base} ${i}`; if (!has.has(n.toLowerCase())) return n; }
}
