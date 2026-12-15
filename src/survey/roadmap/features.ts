/* Feature availability, in one place. Every marketing page points here
   instead of carrying its own status list. Read from the capability
   audit in docs/PLATFORM-ROADMAP.md (sections 3, 4 and 6); when the
   product changes, change the audit and this file together.

   States, in plain words:
   product  works in the signed-in product today
   site     works on this site, in the browser, on sample data or a file of your own
   build    being built now
   planned  described and ordered, not yet started
   research needs scientific work before it can be relied on */

import type { PlatformId } from "../platforms";

export type State = "product" | "site" | "build" | "planned" | "research";
export const STATE_WORD: Record<State, string> = {
  product: "In the product",
  site: "On this site, sample data",
  build: "In build",
  planned: "Planned",
  research: "Research",
};
export const STATE_ORDER: State[] = ["product", "site", "build", "planned", "research"];

export type Feature = { name: string; state: State; line: string; href?: string; go?: string };

const EXPLORE = "/capabilities/data-exploration", MODELS = "/capabilities/applied-models", APPS = "/capabilities/application-development";

export const FEATURES: Record<PlatformId, Feature[]> = {
  sangam: [
    { name: "File import", state: "product", line: "Excel and CSV registers are read through a staged import that keeps each row's file and batch. The column dictionaries cover animal-health registers." },
    { name: "File export", state: "product", line: "Records and reports export as PDF, DOCX, XLSX, CSV, PPTX, GeoJSON and KML." },
    { name: "Ontology registry", state: "product", line: "Thirteen object types with their properties, links and read rules, defined in code." },
    { name: "Entity resolution by identifier", state: "product", line: "Identifier lookup and exact-duplicate detection on import, with merges confirmed by a person." },
    { name: "Entity resolution by photo", state: "research", line: "Photo similarity proposes candidate matches for animals. Its accuracy has not been measured, and calibration on confirmed matches is planned." },
    { name: "Fixed transformations", state: "product", line: "Import stages and roll-ups of located records to H3 cells." },
    { name: "Lineage and audit", state: "product", line: "Each value keeps its source and import batch, and changes are appended to an audit log." },
    { name: "Governance", state: "product", line: "Row-level security, roles, small-count suppression, governed data requests and extracts." },
    { name: "Open dataset and embed", state: "product", line: "Published survey results as an open CSV, and a public widget of an organisation's recorded work by rounded area." },
    { name: "Entity types you define", state: "planned", line: "Object types stored in the database and defined by each organisation, with actions on them." },
    { name: "Transformations you define", state: "planned", line: "Transformations written by users and kept under version control." },
    { name: "Database connections", state: "planned", line: "Read-only connections to Postgres, BigQuery and Sheets, refreshed on a schedule." },
    { name: "Public API and event delivery", state: "planned", line: "A versioned API with keys, and delivery of record events to other systems. The application's endpoints are internal today, and no webhook, SDK or government system integration exists." },
  ],
  drishti: [
    { name: "Maps", state: "product", line: "MapLibre maps with H3 aggregation at resolution 8 and three fixed layers." },
    { name: "Dashboards", state: "product", line: "Fixed programme dashboards and saved list views." },
    { name: "Time series", state: "product", line: "Monthly series for dated records, with an automation that flags a sharp change." },
    { name: "Cohorts", state: "product", line: "Operational cohorts and spatial scopes on the records an organisation keeps." },
    { name: "Charts from any table", state: "site", line: "The data explorer maps, charts and filters a sample dataset or a CSV of your own in the browser.", href: EXPLORE, go: "Data exploration" },
    { name: "Model library", state: "site", line: "Four versioned models run on sample data here, and are available to the agent as tools in the product.", href: MODELS, go: "Applied models" },
    { name: "Models on a workspace's own records", state: "build", line: "The coverage and population models reading a workspace's surveys and sightings under its existing permissions." },
    { name: "Layer editor and saved dashboards", state: "planned", line: "Any dataset as a styled, filtered layer, with charts and filters saved with the map." },
    { name: "Read-only SQL", state: "planned", line: "SQL queries over a project's datasets that can read and cannot write." },
    { name: "Population projection", state: "planned", line: "A simulation model that is described in the library and not yet runnable." },
  ],
  chakra: [
    { name: "Field collection", state: "product", line: "Capture on a phone without signal, encrypted on the device and synchronised once." },
    { name: "Workflows", state: "product", line: "Tasks, handoffs, work zones and missions with enforced state transitions." },
    { name: "Approvals", state: "product", line: "Acceptance or return by a named person, with the reason stored." },
    { name: "Verification", state: "product", line: "Claims checked against contract rules and evidence. The rules cover sterilisation claims, and review by a paying office runs on demonstration records." },
    { name: "Reporting", state: "product", line: "Fixed report types delivered as branded PDF." },
    { name: "Application builder", state: "site", line: "A preview that edits a form, its workflow and its approvers on sample data. The builder in the product is planned.", href: APPS, go: "Application development" },
    { name: "Forms and workflows you configure", state: "planned", line: "Each organisation's forms stored as its own, with workflow templates it can change." },
  ],
  kaju: [
    { name: "Queries on authorised data", state: "product", line: "Answers from the records the asker may read, with each record cited." },
    { name: "Tool calling", state: "product", line: "Thirty-two tested tools, up to six calls for one question, with deterministic results when model inference is off." },
    { name: "Model tools", state: "product", line: "The four runnable library models as read-only tools in conversation.", href: MODELS, go: "Applied models" },
    { name: "Charts and tables in answers", state: "product", line: "Visualisations drawn from the cited records." },
    { name: "Confirmed actions", state: "product", line: "Tool levels 0 to 4, a preview with read-back before any change, and an action log." },
    { name: "Plan to draft tasks", state: "product", line: "An intervention plan becomes task proposals that a person confirms one at a time." },
    { name: "Inference controls", state: "product", line: "A dated authorisation, spend ceilings and quotas. Inference is off until an organisation enables it." },
    { name: "Models in the planner", state: "build", line: "The same model tools registered for the agent's planner, after a database review." },
    { name: "Whole-plan approval", state: "build", line: "A complete plan sent to the task list with a single approval." },
    { name: "Document retrieval", state: "planned", line: "Embedding search over an organisation's own documents. Retrieval today is by keyword." },
    { name: "Evaluation sets per tool", state: "planned", line: "A fixed set of questions with known answers for each tool. Today tools are covered by fixture tests and user feedback." },
    { name: "Reusable workflows", state: "planned", line: "Repeated work described once and run with approvals at the steps that need them." },
  ],
};

export type Item = { name: string; line: string; href?: string; go?: string };
export type Horizon = { id: "now" | "next" | "later"; word: string; state: string; line: string; items: Item[] };

export const HORIZONS: Horizon[] = [
  {
    id: "now", word: "Now", state: "In build", line: "Work in progress, centred on running models against an organisation's own records.",
    items: [
      { name: "Models on your own records", line: "The coverage and population models run on a workspace's surveys and sightings, under the permissions it already has.", href: MODELS, go: "Applied models" },
      { name: "Stored model runs", line: "Each run is saved with its inputs, outputs, model version, author and time. The schema change is reviewed before it is applied." },
      { name: "Models in the agent's planner", line: "The agent already runs the four models in conversation. Registering them for its planner is a reviewed database change." },
      { name: "Whole-plan approval", line: "The agent turns a plan into tasks that are confirmed one by one. A single approval for the whole plan is being added." },
      { name: "Model tests in continuous integration", line: "The model and ontology tests run automatically before a change ships." },
    ],
  },
  {
    id: "next", word: "Next", state: "Planned", line: "One to two quarters of work that makes the platform general: your own datasets, maps and forms.",
    items: [
      { name: "Projects and datasets", line: "Datasets with user-defined columns, stored beside the existing records and loaded through the staged import." },
      { name: "Entity types you define", line: "Object types move from code into database tables, and gain actions." },
      { name: "Layer editor and saved dashboards", line: "Any dataset becomes a map layer, and charts and filters are saved with the map.", href: EXPLORE, go: "Data exploration" },
      { name: "Read-only SQL", line: "SQL over a project's datasets, with read access only." },
      { name: "Form and workflow builder", line: "The builder in the product, with each organisation's forms stored as its own.", href: APPS, go: "Builder preview" },
      { name: "Model runner for Python and R", line: "One runner that accepts a model manifest, under the same contract as the built-in models.", href: `${MODELS}/contribute`, go: "Model contribution" },
      { name: "Calibrated photo matching", line: "Photo re-identification is tested on confirmed matches, and stays in research until its accuracy is measured." },
    ],
  },
  {
    id: "later", word: "Later", state: "Planned", line: "Work that opens the record to other systems and teams, with the highest-risk change last.",
    items: [
      { name: "Warehouse connections", line: "Databases and warehouses connected read-only and refreshed on a schedule." },
      { name: "Reviewed external models", line: "Models from other teams are evaluated on a shared benchmark and signed off by a reviewer before release." },
      { name: "Document retrieval for the agent", line: "Embedding search over an organisation's own documents." },
      { name: "Versioned public API", line: "Stable, versioned access for systems that build on the record." },
      { name: "One organisation model", line: "The three kinds of organisation in the product are merged into one. This touches the most existing behaviour, so it is scheduled last." },
    ],
  },
];
