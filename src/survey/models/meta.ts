/* What the library's pages say about a model beyond its spec: the
   colour of its stage, the painted place its question is asked about,
   and where it runs, in one plain line. */

import type { ModelSpec, Stage } from "@/lib/models/types";
import type { ArtName } from "../art";

export const STAGE_CLASS: Record<Stage, string> = { "in-use": "is-live", available: "is-demo", research: "is-research", planned: "is-ahead" };

/** The painted place each question is asked about. */
export const ART_FOR: Record<string, { art: ArtName; focus: [number, number]; zoom: number }> = {
  "population-mark-resight": { art: "plot", focus: [0.5, 0.52], zoom: 1.15 },
  "vaccination-coverage": { art: "ward", focus: [0.52, 0.5], zoom: 1.5 },
  "intervention-planning": { art: "centre", focus: [0.5, 0.5], zoom: 1.12 },
  "reidentification-traits": { art: "banyan", focus: [0.52, 0.5], zoom: 1.15 },
  "reidentification-photo": { art: "hospital", focus: [0.5, 0.5], zoom: 1.12 },
  "population-projection": { art: "lab", focus: [0.5, 0.5], zoom: 1.12 },
};

/** Where a model runs, in one plain line. */
export function whereItRuns(spec: ModelSpec): string {
  if (spec.run) return "Runs on its page, in your browser, on sample data or figures you type.";
  if (spec.runtime.kind === "service") return `Runs inside signed-in workspaces (${spec.runtime.name}), switched on per organisation.`;
  return "Described, not built. It will run through the model runner, which is planned.";
}

