import type { Issue, ModelSpec } from "./types";
import { isCount } from "./stats";
import { abundance } from "./estimation";

/* Population estimation by mark–resight.

   Dogs already marked by a programme (an ear notch, a collar or a paint
   mark) are counted as M. A later sighting survey along fixed routes sees
   C dogs, R of them marked. Chapman's form of the Lincoln–Petersen
   estimator gives the population; the interval is Chao's log-transformed
   interval, which never falls below the number of dogs actually known. */

export type PopulationIn = { marked: number; seen: number; markedSeen: number; level?: number };
export type PopulationOut = {
  estimate: number; lower: number; upper: number; se: number;
  /** Dogs known to exist: every marked dog plus every unmarked dog seen. */
  known: number;
  level: number;
};

/** The general two-sample estimator (estimation.ts), with the first sample read as the marked dogs. */
export function chapman({ marked, seen, markedSeen, level = 0.95 }: PopulationIn): PopulationOut {
  const e = abundance({ marked, caught: seen, recaptured: markedSeen, level });
  return { estimate: e.estimate, lower: e.lower, upper: e.upper, se: e.se, known: e.known, level: e.level };
}

function validate(i: PopulationIn): Issue[] {
  const out: Issue[] = [];
  if (!isCount(i.marked) || i.marked < 1) out.push({ field: "marked", message: "Enter how many dogs carry a mark, a whole number above zero.", severity: "error" });
  if (!isCount(i.seen) || i.seen < 1) out.push({ field: "seen", message: "Enter how many dogs the survey saw, a whole number above zero.", severity: "error" });
  if (!isCount(i.markedSeen)) out.push({ field: "markedSeen", message: "Enter how many of the dogs seen were marked.", severity: "error" });
  if (out.length) return out;
  if (i.markedSeen > i.seen) out.push({ field: "markedSeen", message: "Marked dogs seen cannot be more than all dogs seen.", severity: "error" });
  if (i.markedSeen > i.marked) out.push({ field: "markedSeen", message: "Marked dogs seen cannot be more than the dogs marked.", severity: "error" });
  if (!out.length && i.markedSeen < 7) out.push({ field: "markedSeen", message: "Fewer than 7 marked dogs were seen, so the estimate is unstable and its interval wide. Survey again or for longer.", severity: "warning" });
  return out;
}

export const POPULATION: ModelSpec<PopulationIn, PopulationOut> = {
  id: "population-mark-resight",
  name: "Population estimate",
  question: "How many free-roaming dogs live in this area?",
  summary: "Estimates the number of dogs in an area from how many carry a programme mark and how many of a later sighting survey were marked.",
  kind: "statistical",
  family: "estimation",
  basedOn: "abundance-capture-recapture",
  appliedIn: "Animal health",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Animal health", "Wildlife", "Any marked population"],
  method: { name: "Chapman mark–resight estimator with Chao's log-transformed interval", reference: "Chapman 1951; Chao 1987, Biometrics 43:783–791" },
  inputs: [
    { key: "marked", label: "Dogs marked", type: "count", unit: "dogs", help: "Dogs in the area carrying an ear notch, collar or paint mark when the survey starts." },
    { key: "seen", label: "Dogs seen in the survey", type: "count", unit: "dogs" },
    { key: "markedSeen", label: "Of those, marked", type: "count", unit: "dogs" },
    { key: "level", label: "Confidence level", type: "proportion", optional: true, min: 0.8, max: 0.99 },
  ],
  outputs: [
    { key: "estimate", label: "Estimated dogs", type: "count", unit: "dogs" },
    { key: "lower", label: "Lower bound", type: "count", unit: "dogs" },
    { key: "upper", label: "Upper bound", type: "count", unit: "dogs" },
    { key: "known", label: "Dogs known to exist", type: "count", unit: "dogs" },
  ],
  assumptions: [
    "The population does not change between marking and the survey: no births, deaths or movement in or out.",
    "Marks stay visible and are read correctly.",
    "Marked and unmarked dogs are equally likely to be seen.",
    "Each sighting is of a different dog: the survey route is walked once.",
  ],
  limits: [
    "Marked dogs that died or left the area make the estimate too high.",
    "Dogs that hide from people are undercounted by every sighting method, this one included.",
  ],
  versions: [{ version: "1.0.0", date: "2026-12-10", note: "First release." }, { version: "1.0.1", date: "2026-12-11", note: "Calls the general two-sample abundance model. Results are unchanged." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "estimate_population", chakra: "Plan a sighting survey" },
  example: { marked: 148, seen: 212, markedSeen: 61 },
  validate,
  run: chapman,
};
