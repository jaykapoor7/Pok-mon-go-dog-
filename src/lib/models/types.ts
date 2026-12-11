/* ════════════════════════════════════════════════════════════════════
   The Model Library's contract.

   A model is a described, versioned piece of logic that answers one
   real-world question. Every model, whoever wrote it and in whatever
   language, is described by the same ModelSpec: what it answers, what it
   takes and returns, what it assumes, how well it has been shown to work,
   which version is current and who contributed it.

   TypeScript models run here, in the browser or on the server, as pure
   functions of their input. Python, R, container and hosted models are
   described the same way and run through a runner service (see
   docs/MODELS.md); until that service is deployed, runModel() says so
   instead of pretending to run them.
   ════════════════════════════════════════════════════════════════════ */

export type ModelKind = "statistical" | "machine-learning" | "forecasting" | "geospatial" | "simulation" | "optimisation";
export const KIND_WORD: Record<ModelKind, string> = {
  statistical: "Statistical", "machine-learning": "Machine learning", forecasting: "Forecasting",
  geospatial: "Geospatial", simulation: "Simulation", optimisation: "Optimisation",
};

/** The capability a model belongs to. The library is organised by family; a domain is only where a model is applied. */
export type Family = "spatial" | "estimation" | "clustering" | "forecasting" | "optimisation" | "identity";
export const FAMILIES: Family[] = ["spatial", "estimation", "clustering", "forecasting", "optimisation", "identity"];
export const FAMILY_WORD: Record<Family, string> = {
  spatial: "Spatial analysis", estimation: "Statistical estimation", clustering: "Clustering",
  forecasting: "Forecasting", optimisation: "Optimisation", identity: "Identity matching",
};

/** Where the model's code runs. */
export type Runtime =
  | { kind: "typescript" }
  | { kind: "python"; entry: string }
  | { kind: "r"; entry: string }
  | { kind: "container"; image: string }
  | { kind: "service"; name: string; where: string };
export const RUNTIME_WORD: Record<Runtime["kind"], string> = {
  typescript: "TypeScript, runs in Junewell", python: "Python", r: "R", container: "Container", service: "Junewell service",
};

/** How far the model has got. Only "in-use" means it runs in a live workspace today. */
export type Stage = "in-use" | "available" | "research" | "planned";
export const STAGE_WORD: Record<Stage, string> = {
  "in-use": "In use", available: "Available", research: "Research", planned: "Planned",
};
export const STAGE_MEANS: Record<Stage, string> = {
  "in-use": "Runs in live workspaces today.",
  available: "Runs today on data you provide; not yet part of a live workflow.",
  research: "Being built or validated; results are not for decisions yet.",
  planned: "Described, not built.",
};

/* "matrix" is rows of numbers (number[][]), "points" is a list of { x, y } with an optional weight,
   and "series" is an ordered list of numbers (number[]). */
export type FieldType = "count" | "number" | "proportion" | "text" | "list" | "date" | "boolean" | "choice" | "table" | "matrix" | "points" | "series";
export type Field = {
  key: string; label: string; type: FieldType;
  unit?: string; help?: string; optional?: boolean;
  min?: number; max?: number; choices?: string[];
  /** Columns, when type is "table". */
  columns?: Field[];
};

/** A measured property of the model, and what it was measured on. */
export type Metric = { name: string; value: number; unit?: "%" | "ratio" | "count" | "dogs" | ""; on: string; better?: "higher" | "lower" | "closer-to-95" };

export type Version = { version: string; date: string; note: string };

export type Contributor = { name: string; kind: "junewell" | "external"; licence: string; contact?: string };

export type Issue = { field: string; message: string; severity: "error" | "warning" };

export type ModelSpec<I = unknown, O = unknown> = {
  id: string;
  name: string;
  /** The real-world question, as a person would ask it. */
  question: string;
  summary: string;
  kind: ModelKind;
  /** The capability family the library files it under. */
  family?: Family;
  /** The id of the general model whose mathematics this one applies to a domain. */
  basedOn?: string;
  /** The domain a preset serves, when the model is a general method applied to one field. */
  appliedIn?: string;
  runtime: Runtime;
  stage: Stage;
  domains: string[];
  method: { name: string; reference?: string };
  inputs: Field[];
  outputs: Field[];
  assumptions: string[];
  limits: string[];
  versions: Version[];
  contributor: Contributor;
  /** What other parts of the platform can do with the result. */
  connects: {
    /** The Kaju tool name. Every model is a read-only tool: running it changes nothing. */
    kaju: string;
    /** A Chakra workflow the result can draft. Drafts are never sent without a person. */
    chakra?: string;
    /** The tool's exact input schema, when the generated one would not describe the input faithfully. */
    schema?: Record<string, unknown>;
  };
  /** A sample input that shows the model working; never presented as real data. */
  example: I;
  validate: (input: I) => Issue[];
  /** Pure and deterministic. Absent when the model runs outside TypeScript. */
  run?: (input: I) => O;
};

export type RunResult<O> =
  | { ok: true; output: O; warnings: Issue[]; version: string; ms: number }
  | { ok: false; reason: string; issues: Issue[] };
