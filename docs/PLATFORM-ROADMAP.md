# Junewell platform: capability audit and roadmap

> Website availability detail: the public per-feature state (in the product, on this site, in build, planned, research) and the Now / Next / Later horizons are published on `/roadmap` from `src/survey/roadmap/features.ts`. The marketing pages carry no per-feature status; each links to `/roadmap` with one sentence. When a state changes here, change it in that file too.

Written 10 December 2026. Sources: a read-only audit of this repository, and a study of felt.com (home, platform, Felt AI, cloud sources, gallery) and palantir.com (Foundry, AIP, offerings, health, model integration and Model Studio documentation).

## 1. Direction

Junewell is data and intelligence infrastructure. Canine health and rabies prevention is the first commercial implementation, not the boundary. The target is Felt's accessibility (anyone can bring data, see it on a map, ask a question and share the answer) on top of Palantir's institutional architecture (integrated data, an ontology, governed models, applications that act, and AI that proposes while people decide).

The existing NGO, municipal and public health products stay as they are. They become specialised applications running on the shared infrastructure, not the infrastructure itself.

## 2. What the references actually do, and what we take

| Reference | What it does | What Junewell takes |
|---|---|---|
| Felt: Cloud Sources, uploads | Files up to 100 GB, Postgres, Snowflake, BigQuery, Sheets; tables and SQL results become map layers; scheduled refresh; read-only SQL | Upload or connect, and every table becomes something you can map, chart and filter. Read-only by default. |
| Felt: Web GIS, Dashboards | Geocoding, buffers, joins, H3, styling; charts and filters on the map, no code | Drishti's map is the dashboard: layers, filters and charts on one surface. |
| Felt AI | A plain question; visible steps naming each dataset used; returns a live layer and a one-line finding | Kaju shows every step and source, and its answer is an object you can keep: a layer, a chart, a model run, a draft plan. |
| Felt: Field App, App Development | Offline field collection back to the shared map; SDK, API, webhooks | Chakra's field capture and an app builder over the same records. |
| Palantir Foundry: Ontology | Objects, properties, links and actions shared by people, applications and AI | Sangam's ontology becomes the shared language for every application and for Kaju. |
| Palantir: model integration, Modeling Objectives | Models built in or brought in (libraries, files, containers, hosted APIs); versioned, evaluated, reviewed, released; bound to the ontology | The Model Library: one contract for every model, with inputs, outputs, assumptions, evaluations, versions and contributor. |
| Palantir: Model Studio | Pick a trainer, give data, configure, launch; experiments tracked | Drishti's Model Studio: pick a model, map your columns, run, read the result with its assumptions. |
| Palantir AIP | AI grounded in data, logic and actions; proposals validated by people; every action audited | Kaju already works this way: tool levels 0 to 4, propose then confirm, read-back, action log. Models join as level 0 tools. |
| Palantir offerings | Sold by industry and use case, each with proof | Industries pages say exactly how far each application has got. Only animal health is deployed. |

## 3. Audit: what exists today

Status words: **Exists** (works in the product), **Partial** (some of it, or only for animal health), **Absent**.

### Sangam: data integration and ontology

| Capability | Status | Where | Next |
|---|---|---|---|
| Spreadsheet imports | Exists, animal registers only | `src/lib/ngo-import`, `src/lib/master-import`, `import_batches`, `import_rows` | Generalise: column dictionaries become pluggable schemas |
| GeoJSON, PDF, Office files | Partial | Zones import (one polygon), `src/lib/files/native.ts` (read for Kaju) | GeoJSON layers as datasets |
| Database and warehouse connections | Absent | OAuth productivity connectors only (`src/lib/connections`) | Postgres, BigQuery, Sheets, read-only, scheduled refresh |
| Schemas, typed entities | Partial | Hand-written types; strict CHECK constraints | User-defined entity types stored in the database |
| Ontology | Partial | `src/lib/ontology/registry.ts`: 13 types, links, provenance; drives `/sangam` | Back it with tables; add actions |
| Entity resolution | Partial | AnimalID photo similarity; identifier lookup; exact-match duplicates | Rules plus photo plus traits, calibrated on confirmed matches |
| Transformations | Partial, fixed pipelines | Import stages, H3 rollups, register intelligence | User-defined transforms, versioned |
| Lineage and provenance | Exists | `provenance`, `import_batch_id`, `data_source_id`, `operational_audit_log`, receipts, snapshot hashes | Show lineage for every derived dataset and model run |
| Governance | Exists, strong | RLS everywhere, capability model, small-count suppression, governed data requests and extracts, audit logs | Carry the same rules into projects and datasets |
| Exports | Exists | `/api/files/export` (PDF, DOCX, XLSX, CSV, PPTX, GeoJSON, KML) | Versioned public API |

### Drishti: spatial and scientific intelligence

| Capability | Status | Where | Next |
|---|---|---|---|
| Maps | Exists | MapLibre, H3 at resolution 8, PostGIS; `/drishti`, area intelligence, public map | Layer editor |
| Configurable layers | Partial | Three fixed toggles on `/drishti` | Layers from any dataset, styled and filtered |
| Dashboards | Partial | Fixed pages; saved list views | Saved maps with charts and filters |
| Charts | Partial | Hand-drawn SVG in the research workbench and Kaju blocks | One chart kit, shared |
| SQL | Absent | | Read-only SQL over a project's datasets |
| Time series | Partial | Public monthly series; spike automation | Time series on any dated dataset |
| Cohorts | Partial | Operational cohorts; spatial scopes | Cohort builder over entities |
| Scientific models | Absent before this change | Coverage was a ratio over a hand-entered estimate | **Model Library (built, see section 4)** |
| Spatial endpoints | Exists | `/api/spatial`, `/api/livingmap`, embeds | |

### Chakra: institutional operations and applications

| Capability | Status | Where | Next |
|---|---|---|---|
| Field capture, offline | Exists | Encrypted outbox, idempotent sync (`src/lib/field`) | Forms from the form builder |
| Workflows and tasks | Exists | `nx_tasks`, handoffs, work zones, missions, automations, state machines | Workflow templates any organisation can configure |
| Approvals and verification | Exists | Package states, per-claim decisions, contract rules, vet sign-off, reviewing offices | Generalise beyond ABC claims |
| Reporting | Exists, fixed types | Report sources, branded PDF | Reports from dashboards |
| Configurable forms, app building | Absent | One workaround inside `surveys.description` | Form schema table, app builder |

### Kaju: AI orchestration

| Capability | Status | Where | Next |
|---|---|---|---|
| Model providers, inference gate | Exists, off by default | `src/lib/ai/inference.ts`: dated authorisation, spend ceilings, quotas | |
| Tool calling | Exists | 32 tools, a loop of up to six calls, deterministic fallback | Model tools from the library |
| Permissions and human approval | Exists | Levels 0 to 4, organisation overrides, confirm with read-back, action log, approvals page | Keep exactly as is |
| Retrieval | Partial | Lexical only | Embeddings over the organisation's own documents |
| Evaluation | Partial | Feedback and fixture tests | Evaluation sets per tool |

### Models and tenancy

| Capability | Status | Where |
|---|---|---|
| Model registry | Partial before this change | `animalid_model_versions`, `animalid_evaluations` |
| Model execution | Exists for AnimalID | `services/animalid`: Python, FastAPI, DINOv2 ViT-B/14 on CPU, queued jobs |
| Tenancy | Exists, three membership models | `ngos`, `oh_organisations`, `review_offices`, joined by `nx_my_workspaces()` |

Deepest animal-health assumptions: the `dogs` table (referenced across 90 migrations and 72 reads), spatial rollup columns, CHECK-constraint vocabularies, ABC stage logic, import taxonomy, Kaju's prompt. None of these are renamed or removed by this plan; new general structures sit beside them.

## 4. Built in this change

**The Model Library** (`src/lib/models`). One contract (`ModelSpec`) for every model: the question it answers, inputs and outputs, assumptions, limits, method and reference, versions, contributor and licence, stage, and what it connects to in Kaju and Chakra. TypeScript models run in the browser or on the server as pure functions; Python, R, container and service models are described the same way and say plainly that they cannot run until the runner exists.

| Model | Kind | Stage | Evaluation (simulation, reproducible) |
|---|---|---|---|
| Population estimate (Chapman mark–resight, Chao interval) | Statistical | Available | 95% of intervals contain the true number; average error −0.1% |
| Vaccination coverage (Wilson interval, Beta posterior, 70% target) | Statistical | Available | 95.4% interval coverage; 0.3% wrong verdicts |
| Intervention plan (cheapest-to-complete first, then largest gap) | Optimisation | Available | Best possible count of areas in 100% of 1,000 simulated cities; 3.2 more areas reach 70% than splitting by population |
| Re-identification by traits | Machine learning baseline | Available | Right dog ranked first 63%, in the top five 93%, at 375 dogs per km². Traits alone are not enough; read with photo similarity |
| Re-identification by photo (AnimalID) | Machine learning | Research | Accuracy not yet measured |
| Population projection | Simulation | Planned | Described only |

Every model is also a read-only Kaju tool (`kajuTool()` builds its JSON schema). **Kaju in the signed-in product now offers the four runnable models as tools** (`MODEL_TOOL_DEFS` in `src/sp3/ai/tools.ts`): they compute only from the figures given, read no records, and cite the model's page. **An intervention plan run by Kaju inside a workspace prepares its draft tasks as task proposals** (the existing `add_task` path into Chakra's task list); each is saved only when a person confirms it. Kaju's model inference stays behind its existing gate, off unless authorised. Tests: `npm run test:models` and `npm run test:kaju-models`. Evaluations: `npm run models:evaluate` rewrites `src/lib/models/evaluations.json`. The contract for outside contributors is in `docs/MODELS.md`.

**Public demonstrations** run these models on clearly labelled sample data, in the browser, with nothing uploaded.

## 5. The general-purpose workspace

The journey a user should eventually complete, with what each step needs:

1. **Create a project.** Needs a `projects` table under the existing organisation and RLS model.
2. **Upload or connect data.** Generalise the staged import; add read-only database connectors.
3. **Define entities.** DB-backed ontology types; map columns to properties; identity rules.
4. **Explore maps and charts.** Layers from any dataset; a shared chart kit; read-only SQL.
5. **Apply models.** The Model Library, with runs stored and linked to their inputs.
6. **Ask Kaju.** Model tools at level 0; answers that cite datasets and runs.
7. **Create dashboards or applications.** Saved maps with charts; form and workflow builder.
8. **Share results.** The governed sharing that exists for data requests, extended to projects.

No step requires the user to be an NGO or to work in animal health.

## 6. Prioritised roadmap

Priority weighs three things: does it make the platform general, does it earn money in current pilots, and how much existing behaviour it puts at risk.

### Now (next six weeks)
1. **Model Library inside Drishti (signed in).** Run coverage and population models on a workspace's own surveys and sightings, read through existing RLS. No schema change to start.
2. **Model runs, stored.** A `model_runs` table (organisation, model, version, inputs, outputs, input datasets, who ran it, when) with RLS. Written as a proposed migration for review, not applied.
3. **Models as Kaju tools: done in the chat engine.** Still to do: add them to the planner's registry (`nx_kaju_tools`), which is a reviewed database change.
4. **Plan to tasks: done as confirmable task proposals.** Still to do: a bulk path for a whole plan, at level 3, with one approval.
5. **Wire `test:models` and `test:ontology` into CI.** Changes a workflow file, so it needs approval.

### Next (one to two quarters)
6. **Projects and datasets.** Generic datasets with user-defined columns beside the existing animal tables; uploads via the staged importer.
7. **DB-backed ontology.** Move entity types from code into tables; add actions.
8. **Drishti layer editor and saved dashboards.** Any dataset as a layer; charts and filters saved with the map.
9. **Read-only SQL** over a project's datasets.
10. **Form and workflow builder in Chakra.** Replace the `surveys.description` workaround with a form schema table.
11. **Model runner for Python and R.** Generalise the AnimalID worker and job queue into one runner that accepts a manifest (`docs/MODELS.md`).
12. **Calibrate AnimalID** on confirmed matches before calling it anything but research.

### Later
13. **Warehouse connectors** with scheduled refresh.
14. **External model contribution with review gates**: submission, evaluation on a shared benchmark, reviewer sign-off, release; modelled on Palantir's Modeling Objectives.
15. **Embeddings retrieval** for Kaju over an organisation's own documents.
16. **Versioned public API.**
17. **One organisation model.** Unify `ngos`, `oh_organisations` and `review_offices`. High risk; last.

## 7. Constraints kept

- No database migration is applied by this work; schema changes are proposed for review.
- Existing identifiers, tables and URLs stay, including `dogs`, `SP-` codes and `STRAYPAW_*` keys.
- Models compute and propose. Nothing a model returns is acted on without a person.
- The website claims only what this document marks as Exists or Built; everything else is labelled planned, in build or research.
- No certification, empanelment or customer claim is made without independent confirmation.
