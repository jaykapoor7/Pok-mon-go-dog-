# Junewell Studio: the workspace data model

Written 11 December 2026. The Studio is the general-purpose workspace at `/studio` (survey site). It runs in the browser: projects are stored in IndexedDB, files are read with the File API, SQL and models execute in the page. This note describes the local data model and how the signed-in product can adopt the same code over Postgres.

Code: `src/survey/studio/`. Route: `src/app/studio/page.tsx`. Proposed tables: `supabase/proposed/workspace-projects.sql` (not applied).

## What a project is

A project is one JSON document plus the rows of its datasets. The document is defined in `model.ts`:

| Type | Holds |
|---|---|
| `Project` | `id`, `name`, timestamps, and the five collections below. `schema: 1` versions the shape. |
| `DatasetMeta` | `id`, `name`, `origin` (CSV file, sample or SQL text), `columns` (`key`, `label`, `type`, optional `unit`), `rowCount`, `note`. |
| `MapDoc` | `basemap` (`plain` or `streets`), the saved `view`, and `layers`, first on top. |
| `Layer` | A recipe: dataset, latitude and longitude columns, kind (`points`, `heat`, `grid`), measured or colour `field`, `agg`, colour, size, opacity, visibility, one optional filter. |
| `SavedQuery` | `name`, `sql`. |
| `Dashboard` | `name` and ordered `tiles`. A tile is a recipe: map view, chart spec, table source, model run id, figure spec or text. |
| `ModelRun` | Model id, name and version, the exact `inputs`, where each input came from, `ok`, `output` or `reason`, warnings, duration, time. |

Rows are stored apart from the document, keyed by project and dataset, as arrays of cells in column order. A cell is a string, a number or null. A column's type decides how its cells are read (`data.ts`, `read()`), so changing a type never rewrites a row.

Nothing computed is stored except model runs. Layers, charts, figures and tables are recomputed from rows when drawn. A model run is stored because it is a record: what was computed, from which inputs, by which version, when.

Limits: a CSV of up to 2 MB, 5,000 rows per dataset (both inherited from `src/survey/explorer/csv.ts`), 12 datasets per project, 60 runs kept, 16 tiles per dashboard.

## The storage interface

Every screen reads and writes through `ProjectStore` (`store.ts`):

```ts
interface ProjectStore {
  list(): Promise<ProjectSummary[]>;
  get(id: string): Promise<Project | null>;
  put(project: Project): Promise<void>;
  remove(id: string): Promise<void>;
  rows(projectId: string, datasetId: string): Promise<Cell[][] | null>;
  putRows(projectId: string, datasetId: string, rows: Cell[][]): Promise<void>;
  removeRows(projectId: string, datasetId: string): Promise<void>;
  lastOpened(): Promise<string | null>;
  setLastOpened(id: string | null): Promise<void>;
}
```

Two implementations exist: `IdbProjectStore` (database `junewell-studio`, object stores `projects`, `rows`, `meta`) and `MemoryProjectStore`, used when a browser refuses IndexedDB. `duplicateProject`, `exportProject` and `importProject` are written over the interface, so a server store gets them without new code. `useStudio.ts` is the only caller; it applies a change to the document in memory and writes it 350 ms later.

The export format (`ProjectFile`) is `{ format: "junewell-project", version: 1, exportedAt, project, rows }`. An import is validated and always arrives as a new project with a new id.

## Mapping to the proposed tables

| Local | Table | Notes |
|---|---|---|
| `Project` (name, `map.basemap`, `map.view`) | `ws_projects` | Adds `org_id` and `created_by`. |
| `DatasetMeta` | `ws_datasets` | `origin` and `columns` stay JSON. |
| rows (`Cell[][]`) | `ws_dataset_rows` | Chunks of up to 1,000 rows, same array-per-row shape. |
| `Layer` | `ws_layers` | One column per field; `position` is the array index. |
| `SavedQuery` | `ws_saved_queries` | |
| `Dashboard` | `ws_dashboards` | `tiles` stays JSON: tiles are small, ordered and always read together. |
| `ModelRun` | `ws_model_runs` | Adds `run_by` and `input_dataset_ids` for lineage. Insert and select only. |

Access follows the rebuilt workspaces: `org_id` with `nx_is_member(org_id)`. Members read their organisation's projects; the creator and the organisation's leads write; runs are append-only.

## Adopting it in the signed-in product

1. Review and apply the migration (see the three questions at the end of the SQL file).
2. Write `SupabaseProjectStore implements ProjectStore`. `get` assembles a `Project` from `ws_projects` and its child tables; `put` diffs collections by id and upserts. Local ids are prefixed strings (`prj_…`); the server store should mint UUIDs and the document should carry them unchanged.
3. Mount `Studio` with that store. `useStudio` currently calls `browserStore()`; give it a `store` argument and pass the server store from the signed-in route.
4. Keep the IndexedDB store for the public page. "Import project file" is then the path from a public project to an organisation's project.

## What runs where

- **CSV**: `datasetFromCsv` in `src/survey/explorer/csv.ts`.
- **Map**: MapLibre through `src/components/map/basemap.ts`. The shared underlay masks everything outside India for the product's maps; the Studio removes that mask so data anywhere can be drawn, and hides national boundary lines. Hex bins are H3 cells from `h3-js`, loaded on first use. Without WebGL the same features are drawn as SVG.
- **SQL**: AlaSQL 4.23.5 (MIT licence, © Andrey Gershun and Mathias Wulff). Its browser build is committed at `public/vendor/alasql.min.js` with its licence header, copied from the `alasql` npm package at that version, and is added to the page with a script tag when the SQL screen first opens. It is not part of any webpack bundle. To update it, bump the package and copy `node_modules/alasql/dist/alasql.min.js` over the vendored file. `sql.ts` refuses anything that is not a single `SELECT` or `WITH` statement, refuses `INTO` and file or URL sources after `FROM`, and runs each query in a fresh database object holding copies of the rows.
- **Models**: `MODELS` and `runModel` from `src/lib/models/registry.ts`. The form is generated from each `ModelSpec`; no model id appears in the Studio's code.
- **Samples**: `GALLERY_SAMPLES` from `src/survey/gallery/samples.ts` when that module is present, then the explorer's three samples with generated coordinates.

## Not built

- Accounts, sharing by link and server storage.
- Database and warehouse connectors, GeoJSON and polygon layers.
- The Kaju panel. The earlier demo's helper was a set of fixed rules written for one dataset shape; it is left out of the Studio.
- Server-side SQL.
