/* ════════════════════════════════════════════════════════════════════
   The Model Library: every model Junewell can run or has described, in
   one list. Drishti's Model Studio, Kaju's tools and Chakra's workflow
   drafts all read from here, so a model added here appears in all three.

   Evaluations are computed by scripts/models-evaluate.ts and stored in
   evaluations.json, so every number shown can be reproduced.
   ════════════════════════════════════════════════════════════════════ */

import type { Family, Field, Issue, Metric, ModelSpec, RunResult } from "./types";
import { POPULATION } from "./population";
import { COVERAGE } from "./coverage";
import { PLANNING } from "./planning";
import { REID } from "./reid";
import { DENSITY, HOTSPOTS } from "./spatial";
import { ABUNDANCE, MEAN, PROPORTION } from "./estimation";
import { DBSCAN, KMEANS } from "./clustering";
import { FORECAST } from "./forecasting";
import { ALLOCATION, LOCATION } from "./optimisation";
import EVALUATIONS from "./evaluations.json";

const noRun = () => [] as Issue[];

/** Photo similarity already runs inside NGO workspaces (src/lib/animalid.ts); it is described here, not reimplemented. */
const ANIMALID: ModelSpec<null, null> = {
  id: "reidentification-photo",
  name: "Re-identification by photo",
  question: "Which animals on record look like the one in this photo?",
  summary: "Compares a new photo with the indexed photos of an organisation's animals and returns the most similar, for a person to confirm or reject.",
  kind: "machine-learning",
  family: "identity",
  appliedIn: "Animal health",
  runtime: { kind: "service", name: "AnimalID", where: "Python worker (services/animalid), queued jobs, results in the organisation's workspace" },
  stage: "research",
  domains: ["Animal health"],
  method: { name: "DINOv2 ViT-B/14 image features, cosine similarity in pgvector", reference: "Similarity is shown as similarity, never as a probability of a match." },
  inputs: [{ key: "photo", label: "Photo", type: "text", help: "A clear side or face photo." }],
  outputs: [
    { key: "candidates", label: "Most similar animals", type: "table" },
    { key: "similarity", label: "Similarity", type: "proportion" },
  ],
  assumptions: ["The organisation's own photos have been indexed.", "The photo passes the quality check."],
  limits: ["Searches only the organisation's own animals.", "Switched on per organisation; identity accuracy has not been measured yet.", "Every match is decided by a person; decisions can be reversed and are recorded."],
  versions: [{ version: "dinov2-vitb14", date: "2026-11-10", note: "Search, decide and reverse in NGO workspaces, behind a feature switch." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Proprietary" },
  connects: { kaju: "search_by_photo", chakra: "Send to identity review" },
  example: null,
  validate: noRun,
};

const PROJECTION: ModelSpec<null, null> = {
  id: "population-projection",
  name: "Population projection",
  question: "How will the dog population change under different sterilisation and vaccination rates?",
  summary: "Projects population, sterilised share and vaccinated share year by year under a chosen programme, to compare options before committing to one.",
  kind: "simulation",
  family: "forecasting",
  appliedIn: "Animal health",
  runtime: { kind: "python", entry: "Not yet contributed" },
  stage: "planned",
  domains: ["Animal health", "Public health"],
  method: { name: "Age-structured population model" },
  inputs: [
    { key: "population", label: "Starting population", type: "count" },
    { key: "sterilisedPerYear", label: "Sterilisations a year", type: "count" },
    { key: "vaccinatedPerYear", label: "Vaccinations a year", type: "count" },
  ],
  outputs: [{ key: "years", label: "Year-by-year projection", type: "table" }],
  assumptions: ["Birth, survival and turnover rates come from the area's own survey history."],
  limits: ["Described only. It will be built with a research partner and validated before use."],
  versions: [],
  contributor: { name: "Open to collaborators", kind: "external", licence: "To be agreed" },
  connects: { kaju: "project_population" },
  example: null,
  validate: noRun,
};

/* General models first, family by family; then the models that apply them, or stand alone, in animal health. */
export const MODELS: ModelSpec<any, any>[] = [
  HOTSPOTS, DENSITY,
  PROPORTION, ABUNDANCE, MEAN,
  DBSCAN, KMEANS,
  FORECAST,
  ALLOCATION, LOCATION,
  POPULATION, COVERAGE, PLANNING, REID, ANIMALID, PROJECTION,
];

/** The models of one capability family, general models before domain presets. */
export const modelsIn = (family: Family) => MODELS.filter((m) => m.family === family);

/** The domain presets built on a general model. */
export const presetsOf = (id: string) => MODELS.filter((m) => m.basedOn === id);

export const getModel = (id: string) => MODELS.find((m) => m.id === id) ?? null;

export const evaluationsFor = (id: string): { metrics: Metric[]; how: string } | null =>
  (EVALUATIONS as Record<string, { metrics: Metric[]; how: string }>)[id] ?? null;

/** Runs a model on an input. Validation errors stop the run; warnings travel with the result. */
export function runModel<I, O>(spec: ModelSpec<I, O>, input: I): RunResult<O> {
  const issues = spec.validate(input);
  const errors = issues.filter((i) => i.severity === "error");
  if (errors.length) return { ok: false, reason: errors[0].message, issues };
  if (!spec.run) {
    const where = spec.runtime.kind === "service" ? `${spec.runtime.name} runs inside signed-in workspaces` : `${spec.runtime.kind === "r" ? "R" : spec.runtime.kind === "python" ? "Python" : "Container"} models run through the model runner, which is not deployed yet`;
    return { ok: false, reason: `${spec.name} cannot run here: ${where}.`, issues: [] };
  }
  const t = typeof performance !== "undefined" ? performance.now() : Date.now();
  const output = spec.run(input);
  const ms = (typeof performance !== "undefined" ? performance.now() : Date.now()) - t;
  return { ok: true, output, warnings: issues.filter((i) => i.severity === "warning"), version: spec.versions.at(-1)?.version ?? "unversioned", ms };
}

/** A model as a Kaju tool definition (JSON Schema). Every model tool reads only: running it changes no record. */
export function kajuTool(spec: ModelSpec): { name: string; description: string; level: 0; input_schema: Record<string, unknown> } {
  const schemaOf = (f: Field): Record<string, unknown> => {
    switch (f.type) {
      case "count": return { type: "integer", minimum: 0, description: f.label };
      case "number": return { type: "number", description: f.label };
      case "proportion": return { type: "number", minimum: f.min ?? 0, maximum: f.max ?? 1, description: f.label };
      case "boolean": return { type: ["boolean", "null"], description: f.label };
      case "choice": return { type: "string", enum: f.choices, description: f.label };
      case "series": return { type: "array", items: { type: "number" }, description: f.label };
      case "matrix": return { type: "array", items: { type: "array", items: { type: "number" } }, description: `${f.label}: an array of rows, each an array of numbers` };
      case "points": return { type: "array", description: f.label, items: { type: "object", properties: { x: { type: "number" }, y: { type: "number" }, weight: { type: "number" } }, required: ["x", "y"] } };
      case "list": return { type: "array", items: { type: "string" }, description: f.label };
      case "table": return f.columns
        ? { type: "array", description: f.label, items: { type: "object", properties: Object.fromEntries(f.columns.map((c) => [c.key, schemaOf(c)])), required: f.columns.filter((c) => !c.optional).map((c) => c.key) } }
        : { type: "array", description: f.label, items: { type: "object" } };
      default: return { type: "string", description: f.label };
    }
  };
  return {
    name: spec.connects.kaju,
    description: `${spec.question} ${spec.summary}`,
    level: 0,
    input_schema: spec.connects.schema ?? { type: "object", properties: Object.fromEntries(spec.inputs.map((f) => [f.key, schemaOf(f)])), required: spec.inputs.filter((f) => !f.optional).map((f) => f.key) },
  };
}
