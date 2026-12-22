import { evaluationsFor, getModel } from "@/lib/models/registry";
import type { Metric } from "@/lib/models/types";
import checks from "./evaluation.json";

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
  /** What running the whole workspace on many simulated programmes showed, and so what the method may be used for. */
  verdict: Verdict;
  from: string; see: { href: string; label: string };
};
export type Verdict = { level: Level; found: string; use: string };
export type Level = "holds" | "care" | "no" | "none";
export const LEVELS: Record<Level, string> = { holds: "Holds in simulation", care: "Use with care", no: "Do not rely on it", none: "Nothing to estimate" };
/** True of every method here, and said beside each one. */
export const FIELD = "Not validated in the field";
export const CHECKED = `Each method was run on ${checks.runs} simulated programmes, where the right answer is known. In the usual setting, dogs differ in how easy they are to approach and see, as they do here. "Twice as much" doubles that difference.`;
const { usual: u, none: z, double: w } = checks;
const W = "/research/workspace";
const LEVEL = "95%";

/** A library model as used here: its card, plus this workspace's inputs, settings and extra limits. */
function library(id: string, group: Group, here: { question?: string; input: string; how: string; settings: [string, string][]; gives: string; limits?: string[]; also?: string; verdict: Verdict; see: Method["see"] }): Method {
  const m = getModel(id);
  if (!m) throw new Error(`No model ${id}`);
  const ev = evaluationsFor(id), more = here.also ? evaluationsFor(here.also) : null, v = m.versions.at(-1);
  return {
    id, group, name: m.name, question: here.question ?? m.question, input: here.input, how: `${m.method.name}. ${here.how}`, reference: m.method.reference, settings: here.settings,
    assumes: m.assumptions, gives: here.gives, limits: [...m.limits, ...(here.limits ?? [])],
    checked: ev ? { status: "Checked on simulated data", how: [ev.how, more?.how].filter(Boolean).join(" "), metrics: [...ev.metrics.slice(0, 4), ...(more?.metrics.filter((x) => /unequal/.test(x.name)) ?? [])] } : { status: "Not evaluated", how: "No evaluation has been run.", metrics: [] },
    from: `Junewell model library, ${id} version ${v?.version ?? "unversioned"} (${v?.date ?? "undated"}), written in TypeScript and run in your browser.`, see: here.see, verdict: here.verdict,
  };
}

export const METHODS: Method[] = [
  library("population-mark-resight", "statistical", {
    input: "Dogs marked in Round 2, and one sighting survey per area a few days later: dogs seen, and how many carried the mark.",
    how: "With M dogs marked, C seen and R of those marked, the estimate is (M + 1)(C + 1) / (R + 1) − 1. The programme total adds the areas with a usable survey; its interval adds their variances.",
    settings: [["Confidence level", LEVEL], ["Usable survey", "At least 30 dogs seen and 7 of them marked"], ["Surveys per area", "One pass"]],
    gives: "Dogs per surveyed area with an interval, dogs per km², and the register as a share of the estimate.",
    also: "abundance-capture-recapture",
    limits: ["One survey pass cannot test whether marked and unmarked dogs are equally easy to see. If they are not, every area is wrong in the same direction and the interval does not show it.", "The total's interval is sampling error only."],
    verdict: { level: "care", found: `An area's 95% range held the true number ${u.areaPopulationHeld}% of the time, and the programme's ${u.populationHeld}%. The total averaged ${Math.abs(u.populationError)}% low. If dogs were equally easy to see the ranges would hold ${z.areaPopulationHeld}% and ${z.populationHeld}%. If they differed twice as much, ${w.areaPopulationHeld}% and ${w.populationHeld}%.`, use: "One area at a time, to plan doses. Treat the total as a likely minimum." },
    see: { href: `${W}/population?view=areas`, label: "Population by area" },
  }),
  library("vaccination-coverage", "statistical", {
    question: "What share of dogs did the round reach in each area, and is that shown to be 70% or not?",
    input: "The same sighting survey: dogs seen, and how many carried the Round 2 mark.",
    how: "Coverage is the marked share of dogs seen. An area is called reached or not reached only when the whole interval lies on one side of the target. The programme figure averages the areas with a usable survey, weighted by the dogs estimated in each.",
    settings: [["Target", "70%"], ["Confidence level", LEVEL], ["No survey", "No coverage is given: doses alone have no valid denominator"]],
    gives: "Coverage by area with an interval, the chance the target was reached, and dogs still to vaccinate.",
    limits: ["Coverage is of dogs marked in Round 2 only. Dogs vaccinated earlier and still immune are not counted.", "Sightings are treated as independent; dogs seen in groups make the interval too narrow.", "The target is the figure widely used for campaigns, not something worked out here. Reaching it on average can hide areas far below it."],
    verdict: { level: "care", found: `An area's 95% range held the true coverage ${u.areaCoverageHeld}% of the time, and a clear verdict was wrong ${u.verdictsWrong}% of the time. The programme's range held it ${u.coverageHeld}%, and averaged ${u.coverageError} points high. If dogs differed twice as much, ${w.areaCoverageHeld}%, ${w.verdictsWrong}% and ${w.coverageHeld}%.`, use: "To say which areas are below the target. Treat the programme figure as a likely maximum." },
    see: { href: `${W}/vaccination?view=areas`, label: "Vaccination by area" },
  }),
  library("hotspot-getis-ord", "statistical", {
    input: "Recorded bites counted on a 1 km grid of 108 cells.",
    how: "Each cell and its neighbours are compared with the whole grid. The false-discovery correction allows for testing 108 cells at once.",
    settings: [["Grid", "1 km cells"], ["Neighbours", "The cell and the eight around it"], ["Level", "95%, Benjamini-Hochberg corrected"]],
    gives: "Cells with more or fewer recorded bites than chance would give.",
    limits: ["Counts, not rates: a hot cell may simply hold more dogs or people.", "Not corrected for bite returns that never arrived, so a poorly reporting area looks quieter than it is."],
    verdict: { level: "care", found: `${checks.hotRaised}% of the squares it marked were where the simulation really raised the bite rate. The rest were not, so a marked square can mean more dogs, not more risk. It marked at least one square in ${checks.hotAny}% of programmes.`, use: "To choose where to ask questions. Read it beside the bite rate." },
    see: { href: `${W}/surveillance?view=hotspots`, label: "Hotspots" },
  }),
  library("dbscan", "statistical", {
    input: "Last recorded place of each registered animal.",
    how: "Groups animals that have enough neighbours within a set distance; the rest are left ungrouped.",
    settings: [["Distance", "160 m"], ["Minimum animals", "9"]],
    gives: "Groups of registered animals recorded close together.",
    limits: ["These are clusters of records. They follow where teams work as much as where dogs live."],
    verdict: { level: "none", found: "There is no right answer to compare with: a group is whatever meets the two settings, and other settings give other groups.", use: "To describe where records lie. Not as evidence of where dogs live." },
    see: { href: `${W}/population?view=groups`, label: "Groups" },
  }),
  library("holt-winters", "statistical", {
    input: "Monthly recorded bites, each month scaled up to a full set of returns.",
    how: "Holt's linear trend, without a season because two full years are not available. Scored by forecasting repeatedly from earlier points and comparing with simply repeating the last value.",
    settings: [["Horizon", "6 months"], ["Interval", LEVEL]],
    gives: "Expected recorded bites a month with an interval, and its back-tested error beside the naive one.",
    limits: ["On this series it does not beat repeating the last month's value, so it should not be used for planning.", "Scaling up assumes areas that sent no return resemble those that did."],
    verdict: { level: "no", found: `Wrong by ${checks.forecastError} bites a month on average, against ${checks.naiveError} for repeating the last month. It did better in ${checks.forecastBeatsNaive}% of programmes.`, use: "Not for planning. Shown so that its failure is visible." },
    see: { href: `${W}/surveillance?view=forecast`, label: "Forecast" },
  }),
  library("intervention-planning", "optimisation", {
    input: "Estimated dogs and coverage in areas with a usable survey, and the teams, days and rate you choose.",
    how: "Compared on screen with two plain rules: splitting days by dog population, and going to the highest bite rate first.",
    settings: [["Teams, days, rate, target", "Set by you under Scenarios"], ["Population used", "Lower bound, estimate or upper bound"]],
    gives: "A draft split of team-days, coverage afterwards, and which areas would reach the target.",
    limits: ["Areas without a usable survey are left out, which is not the same as not needing a visit.", "It treats the estimate as the true number and stops exactly at the target, so an area with more dogs than estimated falls short.", "It assumes every dose goes to a dog not yet vaccinated in this round.", "It counts areas reaching the target. It does not estimate cases prevented: no transmission model exists here."],
    verdict: { level: "care", found: `Of the areas it planned to reach 70%, ${u.planKept}% truly did. Planned to 75%, ${u.planSpareKept}% truly reached 70%. The allocation adds up exactly; the error comes from the estimates it is given.`, use: "To compare ways of spending days. Plan above the target." },
    see: { href: `${W}/scenarios`, label: "Scenarios" },
  }),
  library("reidentification-traits", "rules", {
    input: "Sex, size, colours, ear notch, collar, place and date of register entries within 250 m of each other.",
    how: "A rule-based score with weights set by hand. No model was trained and the score is not a probability.",
    settings: [["Weights", "Colour 3, place 3, sex 2, ear notch 2, size 1, collar 0.5"], ["Shown as likely", "Score of 0.85 or more"], ["Search radius", "250 m"]],
    gives: "Pairs of entries that may be one animal, for a person to decide. Nothing is merged.",
    limits: ["Most of the pairs it suggests are different dogs: common coats repeat. It shortens the search; it does not settle identity."],
    verdict: { level: "care", found: `${checks.pairsRight}% of the pairs it suggested were one dog, and it found ${checks.pairsFound}% of the dogs entered twice.`, use: "To shorten the list a person checks. Never to merge records." },
    see: { href: `${W}/population?view=identity`, label: "Possible duplicates" },
  }),
  { id: "attention", group: "rules", name: "What needs attention", question: "Which areas should a person look at first, and why?",
    input: "Each area's survey, coverage, bite returns and suspect animals.",
    how: "Five written rules: not reached in the latest round; vaccinated but not surveyed; survey too small; coverage interval wholly below the target; fewer than three in four bite returns in, or three or more suspects untested and outnumbering those tested.",
    settings: [["Returns threshold", "75%"], ["Untested suspects", "3 or more"]], assumes: ["The thresholds are judgements, not findings. A programme would set its own."], gives: "A list of areas, each with the reason it is there.",
    limits: ["It does not weigh one reason against another beyond a simple order."], checked: { status: "Not evaluated", how: "Rules are applied exactly as written; there is nothing to estimate.", metrics: [] },
    verdict: { level: "none", found: "The rules are applied as written.", use: "To order a list for a person, not to rank risk." }, from: "Written for this workspace.", see: { href: `${W}?view=todo`, label: "To do" } },
  { id: "completeness", group: "rules", name: "Record completeness", question: "How much of what should have been recorded was?",
    input: "All records in the chosen dates and areas.", how: "Counts records that hold a value against records that should. A monthly return that did not arrive is unknown, never zero.",
    settings: [["Measures", "Six, listed on the Overview"]], assumes: ["Every area owes one bite return a month."], gives: "Six shares, each with the count behind it.",
    limits: ["Complete is not the same as correct."], checked: { status: "Not evaluated", how: "Counting only.", metrics: [] }, verdict: { level: "none", found: "Counting only.", use: "To see where records are missing." }, from: "Written for this workspace.", see: { href: `${W}?view=months`, label: "By month" } },
  { id: "ingestion", group: "rules", name: "Data ingestion", question: "Can an outside file be brought to the same fields without losing what it said?",
    input: "A CSV file with at least a date and coordinates.", how: "Read, map columns, normalise values, place each row in an area, set aside rows that cannot be used, and mark repeats: same day, within 25 m, no trait that disagrees.",
    settings: [["Dates", "Read day first"], ["Repeat", "Same day, within 25 m"], ["Largest file", "5,000 rows"]], assumes: ["Coordinates are WGS 84.", "Swapped latitude and longitude can be recognised because the two ranges do not overlap in India."],
    gives: "Clean rows, held rows with reasons, and every change with what the value was before.", limits: ["Two different dogs treated at one spot on one day, with the same coat and sex, would be read as a repeat."],
    checked: { status: "Not evaluated", how: "Covered by automated tests on an invented example file, not on a partner's real export.", metrics: [] }, verdict: { level: "none", found: "Covered by tests on an invented file, not on a partner's export.", use: "To try an outside file before trusting it." }, from: "Written for this workspace.", see: { href: `${W}/data?view=in`, label: "Bring a file in" } },
  { id: "kaju", group: "agent", name: "Kaju", question: "What does this dataset say about my question?",
    input: "Your question and this workspace's dataset, read with your own access.", how: "In this workspace Kaju matches a question to one of the analyses above by written rules and composes the answer from its result. No language model runs here, so it cannot invent a figure, and it declines questions it does not recognise.",
    settings: [["Language model", "None in this workspace"], ["Can change records", "No"]], assumes: ["The question is about this dataset."], gives: "A written answer with its table, the page it came from and what it cannot show.",
    limits: ["It understands a limited set of questions, and wording it does not expect.", "Elsewhere in Junewell a language model can be switched on by the owner. It is not used here."],
    checked: { status: "Checked against this dataset", how: "Automated tests compare the figures in its answers with the analysis functions.", metrics: [] }, verdict: { level: "none", found: "Tests compare its figures with the analysis behind the screens.", use: "To reach a figure and its limits quickly." }, from: "Written for this workspace.", see: { href: `${W}?view=ask`, label: "Ask" } },
  { id: "simulator", group: "simulation", name: "Demonstration data generator", question: "What would a programme's records look like if the truth were known?",
    input: "A fixed random seed, 20261216.", how: "Places dogs in 20 invented areas, then registers, vaccinates, surveys and reports on them imperfectly: uneven effort, areas never reached, surveys cut short, animals entered twice, returns that never arrive.",
    settings: [["Areas", "20 on a 12 by 9 km grid"], ["Built-in bias", "Approachable dogs are both vaccinated and seen more often"], ["Built-in effect of vaccination on bites or rabies", "None"]],
    assumes: ["Parameter values are illustrative choices, not fitted to any real place."], gives: "The dataset you are looking at, and the true numbers used to check the estimates.",
    limits: ["Not a model of rabies: no infection passes between animals.", "Any relation seen between vaccination and bites here is chance, because none was built in."],
    checked: { status: "Not evaluated", how: "It is not meant to match a real place.", metrics: [] }, verdict: { level: "none", found: "It is not meant to match a real place.", use: "To check methods. Never as evidence about a place." }, from: "Written for this workspace. The same seed always gives the same rows.", see: { href: `${W}/data?view=provenance`, label: "Provenance" } },
];

export const ABSENT: { id: string; name: string; why: string }[] = [
  { id: "transmission", name: "A rabies transmission model", why: "None exists, deterministic or agent-based. Nothing here predicts spread, cases prevented or time to elimination. It is the subject of a proposed study." },
  { id: "population-projection", name: "A dog population projection", why: "Described in the model library, not built. It needs birth, survival and turnover rates from repeated surveys of the same area." },
  { id: "reidentification-photo", name: "A measured photo-matching model", why: "Photo search runs in partner workspaces and is not part of this one. Its accuracy at telling dogs apart has not been measured." },
  { id: "trained", name: "Any model trained on programme data", why: "No weights, thresholds or parameters here were learned from field records." },
  { id: "field-validation", name: "Field validation", why: "Every evaluation shown was run on simulated data. None of these methods has been compared with an independent field count." },
];
