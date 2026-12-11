import type { Issue, ModelSpec } from "./types";
import { round } from "./stats";

/* Re-identification from recorded traits.

   Given a new sighting and the animals already on record nearby, ranks
   the records by how well their recorded traits and last known place
   agree with the sighting. It never merges anything: the top candidates
   go to a person, who decides. Photo similarity (AnimalID) is a separate
   model; the two are meant to be read together. */

export type Size = "small" | "medium" | "large";
export type Sex = "male" | "female" | "unknown";
export type Traits = { sex: Sex; size: Size | "unknown"; colours: string[]; earNotch: boolean | null; collar: boolean | null; x: number; y: number };
export type Candidate = Traits & { id: string; name: string; daysSince: number };
export type ReidIn = { sighting: Traits; candidates: Candidate[]; radius?: number };
export type ReidBand = "likely" | "possible" | "unlikely";
export type ReidRow = { id: string; name: string; score: number; band: ReidBand; distance: number; agrees: string[]; differs: string[] };
export type ReidOut = { rows: ReidRow[]; considered: number };

export const BAND_WORD: Record<ReidBand, string> = { likely: "Likely the same animal", possible: "Possible", unlikely: "Unlikely" };
const SIZES: Size[] = ["small", "medium", "large"];

export function reidentify({ sighting: s, candidates, radius = 600 }: ReidIn): ReidOut {
  const rows = candidates.map((c): ReidRow => {
    const agrees: string[] = [], differs: string[] = [];
    let w = 0, got = 0, veto = 1;
    const add = (weight: number, value: number, label: string) => {
      w += weight; got += weight * value;
      if (value >= 0.75) agrees.push(label); else if (value <= 0.25) differs.push(label);
    };
    if (s.sex !== "unknown" && c.sex !== "unknown") { const same = s.sex === c.sex; add(2, same ? 1 : 0, "sex"); if (!same) veto *= 0.15; }
    if (s.size !== "unknown" && c.size !== "unknown") { const d = Math.abs(SIZES.indexOf(s.size) - SIZES.indexOf(c.size)); add(1, d === 0 ? 1 : d === 1 ? 0.4 : 0, "size"); }
    if (s.colours.length && c.colours.length) {
      const A = new Set(s.colours.map((x) => x.toLowerCase())), B = new Set(c.colours.map((x) => x.toLowerCase()));
      const inter = [...A].filter((x) => B.has(x)).length, uni = new Set([...A, ...B]).size;
      add(3, inter / uni, "colour");
    }
    if (s.earNotch !== null && c.earNotch !== null) { const same = s.earNotch === c.earNotch; add(2, same ? 1 : 0, "ear notch"); if (c.earNotch && !s.earNotch) veto *= 0.3; }
    if (s.collar !== null && c.collar !== null) add(0.5, s.collar === c.collar ? 1 : 0.3, "collar");
    const distance = Math.hypot(s.x - c.x, s.y - c.y);
    add(3, Math.exp(-distance / radius), "place");
    const recency = Math.exp(-Math.max(0, c.daysSince) / 365);
    const score = round((w ? got / w : 0) * veto * (0.85 + 0.15 * recency), 3);
    const band: ReidBand = score >= 0.85 ? "likely" : score >= 0.6 ? "possible" : "unlikely";
    return { id: c.id, name: c.name, score, band, distance: Math.round(distance), agrees, differs };
  });
  rows.sort((a, b) => b.score - a.score);
  return { rows: rows.slice(0, 5), considered: candidates.length };
}

const SEXES = ["male", "female", "unknown"], SIZE_WORDS = ["small", "medium", "large", "unknown"];
function traitIssues(t: Traits, field: string, who: string): Issue[] {
  const out: Issue[] = [], bad = (k: string, message: string) => out.push({ field: `${field}.${k}`, message: `${who}: ${message}`, severity: "error" });
  if (!t || typeof t !== "object") return [{ field, message: `${who}: describe the animal.`, severity: "error" }];
  if (!SEXES.includes(t.sex)) bad("sex", "sex is male, female or unknown.");
  if (!SIZE_WORDS.includes(t.size)) bad("size", "size is small, medium, large or unknown.");
  if (!Array.isArray(t.colours) || t.colours.some((c) => typeof c !== "string")) bad("colours", "colours are a list of words.");
  if (!Number.isFinite(t.x) || !Number.isFinite(t.y)) bad("x", "the place needs two numbers, in metres.");
  if (t.earNotch != null && typeof t.earNotch !== "boolean") bad("earNotch", "ear notch is yes, no or unknown.");
  if (t.collar != null && typeof t.collar !== "boolean") bad("collar", "collar is yes, no or unknown.");
  return out;
}

function validate(i: ReidIn): Issue[] {
  if (!i.sighting) return [{ field: "sighting", message: "Describe the sighting.", severity: "error" }];
  if (!Array.isArray(i.candidates) || !i.candidates.length) return [{ field: "candidates", message: "There are no records nearby to compare with.", severity: "error" }];
  const out = traitIssues(i.sighting, "sighting", "Sighting");
  i.candidates.forEach((c, n) => {
    out.push(...traitIssues(c, `candidates.${n}`, c?.name || `Record ${n + 1}`));
    if (c && !(Number.isFinite(c.daysSince) && c.daysSince >= 0)) out.push({ field: `candidates.${n}.daysSince`, message: `${c.name || `Record ${n + 1}`}: days since last recorded is a number, zero or more.`, severity: "error" });
  });
  if (i.radius !== undefined && !(i.radius > 0)) out.push({ field: "radius", message: "The distance scale is a number of metres above zero.", severity: "error" });
  if (!out.length && !i.sighting.colours.length && i.sighting.sex === "unknown") out.push({ field: "sighting", message: "With no sex and no colours, the ranking rests on place alone.", severity: "warning" });
  return out;
}

const TRAIT_SCHEMA = {
  sex: { type: "string", enum: SEXES }, size: { type: "string", enum: SIZE_WORDS },
  colours: { type: "array", items: { type: "string" } },
  earNotch: { type: ["boolean", "null"] }, collar: { type: ["boolean", "null"] },
  x: { type: "number", description: "Metres east of any fixed point" }, y: { type: "number", description: "Metres north of the same point" },
};
const TRAIT_KEYS = ["sex", "size", "colours", "earNotch", "collar", "x", "y"];

export const REID: ModelSpec<ReidIn, ReidOut> = {
  id: "reidentification-traits",
  name: "Re-identification by traits",
  question: "Is this dog already on record?",
  summary: "Ranks the animals on record by how well their sex, size, colours, ear notch and last known place agree with a new sighting, for a person to confirm.",
  kind: "machine-learning",
  family: "identity",
  appliedIn: "Animal health",
  runtime: { kind: "typescript" },
  stage: "available",
  domains: ["Animal health", "Wildlife monitoring"],
  method: { name: "Weighted trait agreement with distance decay and hard conflicts", reference: "Hand-set weights; to be fitted on confirmed matches as they accumulate." },
  inputs: [
    { key: "sighting", label: "New sighting", type: "table", columns: [
      { key: "sex", label: "Sex", type: "choice", choices: ["male", "female", "unknown"] },
      { key: "size", label: "Size", type: "choice", choices: ["small", "medium", "large", "unknown"] },
      { key: "colours", label: "Colours", type: "list" },
      { key: "earNotch", label: "Ear notch", type: "boolean", optional: true },
      { key: "collar", label: "Collar", type: "boolean", optional: true },
    ] },
    { key: "candidates", label: "Animals on record nearby", type: "table" },
    { key: "radius", label: "Distance scale", type: "number", unit: "m", optional: true },
  ],
  outputs: [
    { key: "rows", label: "Ranked candidates", type: "table" },
    { key: "score", label: "Agreement", type: "proportion" },
    { key: "band", label: "Band", type: "choice", choices: ["Likely the same animal", "Possible", "Unlikely"] },
  ],
  assumptions: [
    "Recorded traits were noted the same way by everyone who recorded them.",
    "Animals stay within a few hundred metres of where they were last recorded.",
  ],
  limits: [
    "Many dogs share a colour and size, so traits alone cannot tell them apart. Read it with photo similarity.",
    "Weights are set by hand. They will be fitted once enough confirmed matches exist.",
    "It ranks; a person decides. Nothing is merged automatically.",
  ],
  versions: [{ version: "0.9.0", date: "2026-12-10", note: "Baseline before fitting on confirmed matches." }],
  contributor: { name: "Junewell", kind: "junewell", licence: "Apache-2.0" },
  connects: { kaju: "find_matching_animals", chakra: "Send to identity review", schema: {
    type: "object", required: ["sighting", "candidates"],
    properties: {
      sighting: { type: "object", description: "The new sighting", properties: TRAIT_SCHEMA, required: TRAIT_KEYS },
      candidates: { type: "array", description: "Animals on record nearby", items: { type: "object", required: ["id", "name", "daysSince", ...TRAIT_KEYS],
        properties: { id: { type: "string" }, name: { type: "string" }, daysSince: { type: "number", minimum: 0, description: "Days since last recorded" }, ...TRAIT_SCHEMA } } },
      radius: { type: "number", description: "Distance scale in metres" },
    },
  } },
  example: {
    sighting: { sex: "female", size: "medium", colours: ["tan", "white"], earNotch: true, collar: null, x: 420, y: 310 },
    candidates: [
      { id: "A-1042", name: "Biscuit", sex: "female", size: "medium", colours: ["tan", "white"], earNotch: true, collar: false, x: 470, y: 290, daysSince: 40 },
      { id: "A-0981", name: "Rani", sex: "female", size: "medium", colours: ["tan"], earNotch: true, collar: false, x: 900, y: 610, daysSince: 210 },
      { id: "A-1107", name: "Tiger", sex: "male", size: "medium", colours: ["tan", "white"], earNotch: true, collar: false, x: 430, y: 330, daysSince: 12 },
      { id: "A-0877", name: "Moti", sex: "female", size: "large", colours: ["black"], earNotch: false, collar: true, x: 380, y: 280, daysSince: 95 },
      { id: "A-1201", name: "Chhotu", sex: "female", size: "small", colours: ["white", "tan"], earNotch: false, collar: null, x: 560, y: 360, daysSince: 5 },
    ],
  },
  validate,
  run: reidentify,
};
