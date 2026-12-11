/* What the library's pages say about a model beyond its spec: the line
   each capability family is introduced with, the hero art slot, and where
   a model runs. */

import type { Family, ModelSpec } from "@/lib/models/types";
import type { ArtName } from "../art";

/** What each family computes, in one sentence. */
export const FAMILY_LINE: Record<Family, string> = {
  spatial: "Tests where values on a map are higher or lower than chance would give, and estimates continuous surfaces from point locations.",
  estimation: "Turns a sample into an estimate with an interval: a share against a target, the size of a partly observed population, a mean.",
  clustering: "Finds groups in point data, either by local density with unassigned noise or as a fixed number of compact clusters.",
  forecasting: "Projects a regularly spaced series forward with prediction intervals and reports the error measured on its own history.",
  optimisation: "Chooses how to split a fixed budget or where to place a fixed number of sites against a stated objective.",
  identity: "Ranks existing records by how closely their recorded attributes and location agree with a new observation.",
};

/** The single painted slot on the library page. A dedicated modelling illustration replaces `lab` when it is registered. */
export const HERO_ART: { art: ArtName; focus: [number, number]; zoom: number } = { art: "bench", focus: [0.5, 0.5], zoom: 1.04 };

/** Where a model runs, in one plain line. */
export function whereItRuns(spec: ModelSpec): string {
  if (spec.run) return "Runs in the browser on this site.";
  if (spec.runtime.kind === "service") return `Runs in signed-in workspaces through the ${spec.runtime.name} service.`;
  return "Specification only. It has no implementation yet.";
}
