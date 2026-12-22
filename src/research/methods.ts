import { evaluationsFor, getModel } from "@/lib/models/registry";
import type { Metric } from "@/lib/models/types";

/* Every method the workspace uses, described the same way: what goes in, how it works, its settings here, what it assumes,
   what comes out, where it fails, how far it has been checked and where it came from. Text about a library model is read
   from the model's own card, so the two cannot disagree; what is added is only how this workspace sets and uses it.

   Grouped by what a method IS, not by the library's label: the trait comparison is filed there as machine learning, but
   its weights were set by hand and nothing was trained, so here it is a rule. */

export type Group = "statistical" | "optimisation" | "rules" | "agent" | "simulation";
export const GROUPS: { id: Group; name: string; means: string }[] = [
  { id: "statistical", name: "Statistical and spatial models", means: "Estimate something not directly observed, or test a pattern against chance." },
  { id: "optimisation", name: "Optimisation", means: "Search for the allocation that does best against a stated goal." },
  { id: "rules", name: "Deterministic rules", means: "Written conditions. The same record always gives the same result; nothing is estimated or learned." },
  { id: "agent", name: "AI agent", means: "Kaju, the assistant that answers questions in this workspace." },
  { id: "simulation", name: "Simulation", means: "Made the demonstration data. It does not predict anything." },
];
export type Method = {
  id: string; name: string; group: Group; question: string; input: string; how: string; reference?: string;
  settings: [string, string][]; assumes: string[]; gives: string; limits: string[];
  checked: { status: "Checked on simulated data" | "Not evaluated" | "Checked against this dataset"; how: string; metrics: Metric[] };
  from: string; see: { href: string; label: string };
};
const W = "/research/workspace";
const LEVEL = "95%";

/** A library model as used here: its card, plus this workspace's inputs, settings and extra limits. */
function library(id: string, group: Group, here: { question?: string; input: string; how: string; settings: [string, string][]; gives: string; limits?: string[]; also?: string; see: Method["see"] }): Method {
  const m = getModel(id);
  if (!m) throw new Error(`No model ${id}`);
  const ev = evaluationsFor(id), more = here.also ? evaluationsFor(here.also) : null, v = m.versions.at(-1);
  return {
    id, group, name: m.name, question: here.question ?? m.question, input: here.input, how: `${m.method.name}. ${here.how}`, reference: m.method.reference, settings: here.settings,
    assumes: m.assumptions, gives: here.gives, limits: [...m.limits, ...(here.limits ?? [])],
    checked: ev ? { status: "Checked on simulated data", how: [ev.how, more?.how].filter(Boolean).join(" "), metrics: [...ev.metrics.slice(0, 4), ...(more?.metrics.filter((x) => /unequal/.test(x.name)) ?? [])] } : { status: "Not evaluated", how: "No evaluation has been run.", metrics: [] },
    from: `Junewell model library, ${id} version ${v?.version ?? "unversioned"} (${v?.date ?? "undated"}), written in TypeScript and run in your browser.`, see: here.see,
  };
}

export const METHODS: Method[] = [
  library("population-mark-resight", "statistical", {
    input: "Dogs marked in Round 2, and one sighting survey per area a few days later: dogs seen, and how many carried the mark.",
    how: "With M dogs marked, C seen and R of those marked, the estimate is (M + 1)(C + 1) / (R + 1) − 1. The programme total adds the areas; its interval adds their variances.",
    settings: [["Confidence level", LEVEL], ["Usable survey", "At least 30 dogs seen and 7 of them marked"], ["Surveys per area", "One pass"]],
    gives: "Dogs per surveyed area with an interval, dogs per km², and the register as a share of the estimate.",
    also: "abundance-capture-recapture",
    limits: ["One survey pass cannot test whether marked and unmarked dogs are equally easy to see. If they are not, every area is wrong in the same direction and the interval does not show it.", "The total's interval is sampling error only."],
    see: { href: `${W}/population`, label: "Population" },
  }),
  library("vaccination-coverage", "statistical", {
    question: "What share of dogs did the round reach in each area, and is that shown to be 70% or not?",
    input: "The same sighting survey: dogs seen, and how many carried the Round 2 mark.",
    how: "Coverage is the marked share of dogs seen. An area is called reached or not reached only when the whole interval lies on one side of the target.",
    settings: [["Target", "70%"], ["Confidence level", LEVEL], ["No survey", "No coverage is given: doses alone have no valid denominator"]],
    gives: "Coverage by area with an interval, the chance the target was reached, and dogs still to vaccinate.",
    limits: ["Coverage is of dogs marked in Round 2 only. Dogs vaccinated earlier and still immune are not counted.", "The pooled figure treats sightings as independent; dogs seen in groups make its interval too narrow."],
    see: { href: `${W}/vaccination`, label: "Vaccination" },
  }),
  library("hotspot-getis-ord", "statistical", {
    input: "Recorded bites counted on a 1 km grid of 108 cells.",
    how: "Each cell and its neighbours are compared with the whole grid. The false-discovery correction allows for testing 108 cells at once.",
    settings: [["Grid", "1 km cells"], ["Neighbours", "The cell and the eight around it"], ["Level", "95%, Benjamini-Hochberg corrected"]],
    gives: "Cells with more or fewer recorded bites than chance would give.",
    limits: ["Counts, not rates: a hot cell may simply hold more dogs or people.", "Not corrected for bite returns that never arrived, so a poorly reporting area looks quieter than it is."],
    see: { href: `${W}/surveillance`, label: "Surveillance" },
  }),
  library("dbscan", "statistical", {
    input: "Last recorded place of each registered animal.",
    how: "Groups animals that have enough neighbours within a set distance; the rest are left ungrouped.",
    settings: [["Distance", "160 m"], ["Minimum animals", "9"]],
    gives: "Groups of registered animals recorded close together.",
    limits: ["These are clusters of records. They follow where teams work as much as where dogs live."],
    see: { href: `${W}/population`, label: "Population" },
  }),
  library("holt-winters", "statistical", {
    input: "Monthly recorded bites, each month scaled up to a full set of returns.",
    how: "Holt's linear trend, without a season because two full years are not available. Scored by forecasting repeatedly from earlier points and comparing with simply repeating the last value.",
    settings: [["Horizon", "6 months"], ["Interval", LEVEL]],
    gives: "Expected recorded bites a month with an interval, and its back-tested error beside the naive one.",
    limits: ["On this series it does not beat repeating the last month's value, so it should not be used for planning.", "Scaling up assumes areas that sent no return resemble those that did."],
    see: { href: `${W}/surveillance#forecast`, label: "Forecast" },
  }),
  library("intervention-planning", "optimisation", {
    input: "Estimated dogs and coverage in areas with a usable survey, and the teams, days and rate you choose.",
    how: "Compared on screen with two plain rules: splitting days by dog population, and going to the highest bite rate first.",
    settings: [["Teams, days, rate, target", "Set by you under Scenarios"], ["Population used", "Lower bound, estimate or upper bound"]],
    gives: "A draft split of team-days, coverage afterwards, and which areas would reach the target.",
    limits: ["Areas without a usable survey are left out, which is not the same as not needing a visit.", "It counts areas reaching the target. It does not estimate cases prevented: no transmission model exists here."],
    see: { href: `${W}/scenarios`, label: "Scenarios" },
  }),
  library("reidentification-traits", "rules", {
    input: "Sex, size, colours, ear notch, collar, place and date of register entries within 250 m of each other.",
    how: "A rule-based score with weights set by hand. No model was trained and the score is not a probability.",
    settings: [["Weights", "Colour 3, place 3, sex 2, ear notch 2, size 1, collar 0.5"], ["Shown as likely", "Score of 0.85 or more"], ["Search radius", "250 m"]],
    gives: "Pairs of entries that may be one animal, for a person to decide. Nothing is merged.",
    limits: ["Most of the pairs it suggests are different dogs: common coats repeat. It shortens the search; it does not settle identity."],
    see: { href: `${W}/population#identity`, label: "Possible duplicates" },
  }),
  { id: "attention", group: "rules", name: "What needs attention", question: "Which areas should a person look at first, and why?",
    input: "Each area's survey, coverage, bite returns and suspect animals.",
    how: "Five written rules: not reached in the latest round; vaccinated but not surveyed; survey too small; coverage interval wholly below the target; fewer than three in four bite returns in, or three or more suspects untested and outnumbering those tested.",
    settings: [["Returns threshold", "75%"], ["Untested suspects", "3 or more"]], assumes: ["The thresholds are judgements, not findings. A programme would set its own."], gives: "A list of areas, each with the reason it is there.",
    limits: ["It does not weigh one reason against another beyond a simple order."], checked: { status: "Not evaluated", how: "Rules are applied exactly as written; there is nothing to estimate.", metrics: [] },
    from: "Written for this workspace.", see: { href: W, label: "Overview" } },
  { id: "completeness", group: "rules", name: "Record completeness", question: "How much of what should have been recorded was?",
    input: "All records in the chosen dates and areas.", how: "Counts records that hold a value against records that should. A monthly return that did not arrive is unknown, never zero.",
    settings: [["Measures", "Six, listed on the Overview"]], assumes: ["Every area owes one bite return a month."], gives: "Six shares, each with the count behind it.",
    limits: ["Complete is not the same as correct."], checked: { status: "Not evaluated", how: "Counting only.", metrics: [] }, from: "Written for this workspace.", see: { href: `${W}/data`, label: "Data" } },
  { id: "ingestion", group: "rules", name: "Data ingestion", question: "Can an outside file be brought to the same fields without losing what it said?",
    input: "A CSV file with at least a date and coordinates.", how: "Read, map columns, normalise values, place each row in an area, set aside rows that cannot be used, and mark repeats: same day, within 25 m, no trait that disagrees.",
    settings: [["Dates", "Read day first"], ["Repeat", "Same day, within 25 m"], ["Largest file", "5,000 rows"]], assumes: ["Coordinates are WGS 84.", "Swapped latitude and longitude can be recognised because the two ranges do not overlap in India."],
    gives: "Clean rows, held rows with reasons, and every change with what the value was before.", limits: ["Two different dogs treated at one spot on one day, with the same coat and sex, would be read as a repeat."],
    checked: { status: "Not evaluated", how: "Covered by automated tests on an invented example file, not on a partner's real export.", metrics: [] }, from: "Written for this workspace.", see: { href: `${W}/data`, label: "Data" } },
  { id: "kaju", group: "agent", name: "Kaju", question: "What does this dataset say about my question?",
    input: "Your question and this workspace's dataset, read with your own access.", how: "In this workspace Kaju matches a question to one of the analyses above by written rules and composes the answer from its result. No language model runs here, so it cannot invent a figure, and it declines questions it does not recognise.",
    settings: [["Language model", "None in this workspace"], ["Can change records", "No"]], assumes: ["The question is about this dataset."], gives: "A written answer with its table, the page it came from and what it cannot show.",
    limits: ["It understands a limited set of questions, and wording it does not expect.", "Elsewhere in Junewell a language model can be switched on by the owner. It is not used here."],
    checked: { status: "Checked against this dataset", how: "Automated tests compare the figures in its answers with the analysis functions.", metrics: [] }, from: "Written for this workspace.", see: { href: W, label: "Overview" } },
  { id: "simulator", group: "simulation", name: "Demonstration data generator", question: "What would a programme's records look like if the truth were known?",
    input: "A fixed random seed, 20261216.", how: "Places dogs in 20 invented areas, then registers, vaccinates, surveys and reports on them imperfectly: uneven effort, areas never reached, surveys cut short, animals entered twice, returns that never arrive.",
    settings: [["Areas", "20 on a 12 by 9 km grid"], ["Built-in bias", "Approachable dogs are both vaccinated and seen more often"], ["Built-in effect of vaccination on bites or rabies", "None"]],
    assumes: ["Parameter values are illustrative choices, not fitted to any real place."], gives: "The dataset you are looking at, and the true numbers used to check the estimates.",
    limits: ["Not a model of rabies: no infection passes between animals.", "Any relation seen between vaccination and bites here is chance, because none was built in."],
    checked: { status: "Not evaluated", how: "It is not meant to match a real place.", metrics: [] }, from: "Written for this workspace. The same seed always gives the same rows.", see: { href: `${W}/data#provenance`, label: "Provenance" } },
];

export const ABSENT: { id: string; name: string; why: string }[] = [
  { id: "transmission", name: "A rabies transmission model", why: "None exists, deterministic or agent-based. Nothing here predicts spread, cases prevented or time to elimination. It is the subject of a proposed study." },
  { id: "population-projection", name: "A dog population projection", why: "Described in the model library, not built. It needs birth, survival and turnover rates from repeated surveys of the same area." },
  { id: "reidentification-photo", name: "A measured photo-matching model", why: "Photo search runs in partner workspaces and is not part of this one. Its accuracy at telling dogs apart has not been measured." },
  { id: "trained", name: "Any model trained on programme data", why: "No weights, thresholds or parameters here were learned from field records." },
  { id: "field-validation", name: "Field validation", why: "Every evaluation shown was run on simulated data. None of these methods has been compared with an independent field count." },
];
