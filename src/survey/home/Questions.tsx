"use client";

/* ════════════════════════════════════════════════════════════════════
   Section 05, applied intelligence: questions we're working to answer.

   Six questions across epidemiology, population science, livestock,
   public health, animal welfare and pharmaceutical research, one open at
   a time. Each names the data it needs, the
   method, the work it serves, the domains it reaches and an honest
   status. Where a model exists, its output is drawn from the model
   library: either a run on the model's sample input, in the browser, or
   its published evaluation on simulated data. Research directions carry
   no figure.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { useState, type ReactNode } from "react";
import { getModel, runModel } from "@/lib/models/registry";
import type { ModelSpec } from "@/lib/models/types";
import type { HotspotOut } from "@/lib/models/spatial";
import type { CoverageOut } from "@/lib/models/coverage";
import type { ForecastIn, ForecastOut } from "@/lib/models/forecasting";
import type { AbundanceOut } from "@/lib/models/estimation";
import EVAL from "@/lib/models/evaluations.json";
import { AbundanceLine, ForecastChart, HotspotMap } from "../models/charts";
import { CoverageRows } from "../models/outputs";
import "../models/models.css";
import "./questions.css";

function run<O>(id: string) {
  const spec = getModel(id) as ModelSpec | undefined;
  if (!spec) return null;
  const r = runModel(spec, spec.example);
  return r.ok ? { spec, out: r.output as O } : null;
}
const HOT = run<HotspotOut>("hotspot-getis-ord");
const COV = run<CoverageOut>("vaccination-coverage");
const FC = run<ForecastOut>("holt-winters");
const AB = run<AbundanceOut>("abundance-capture-recapture");
type Metric = { name: string; value: number; unit: string };
const REID = (EVAL as Record<string, { how: string; metrics: Metric[] }>)["reidentification-traits"];

type Status = "sample" | "simulated" | "research";
const STATUS: Record<Status, string> = {
  sample: "Model runs on sample data",
  simulated: "Evaluated on simulated data",
  research: "Research direction",
};

type Q = { q: string; why: string; data: string; method: string; work: string; domains: string[]; status: Status; fig?: ReactNode; model?: string };

const QUESTIONS: Q[] = [
  {
    q: "Where is a disease clustering, across animals and people?",
    why: "Animal cases, human cases and laboratory confirmations are reported to different institutions, so a cluster that spans them is rarely seen as one.",
    data: "Veterinary case reports, hospital records and laboratory confirmations, by place and date",
    method: "Spatial clustering (Getis-Ord Gi*) and space-time analysis over linked records",
    work: "Surveillance teams in both sectors follow up the same areas",
    domains: ["Epidemiology", "Public health", "Livestock"],
    status: "sample",
    model: "hotspot-getis-ord",
    fig: HOT ? <div className="qa-chart"><p className="qa-fig-h">Hotspot detection on a sample grid of counts</p><HotspotMap o={HOT.out} compact /></div> : undefined,
  },
  {
    q: "How many animals live in a place, and how is that changing?",
    why: "Vaccination targets, disease models and welfare programmes all start from a population size that is usually guessed.",
    data: "Two or more independent counts or registers of the same area, matched to the same animals",
    method: "Capture-recapture estimation with a confidence interval",
    work: "Programme managers size campaigns and track change between rounds",
    domains: ["Population science", "Animal welfare", "Wildlife"],
    status: "sample",
    model: "abundance-capture-recapture",
    fig: AB ? <div className="qa-chart"><p className="qa-fig-h">Population estimate from two sample counts</p><AbundanceLine o={AB.out} compact /></div> : undefined,
  },
  {
    q: "How many livestock cases should a district expect next season?",
    why: "Vaccine stock and veterinary staff are planned a season ahead, usually from last year's totals.",
    data: "Monthly case and treatment records from veterinary services, by district",
    method: "Seasonal exponential smoothing with prediction intervals, checked against its own history",
    work: "Livestock departments plan stock and vaccination rounds before the peak",
    domains: ["Livestock", "Epidemiology", "Government"],
    status: "sample",
    model: "holt-winters",
    fig: FC ? <div className="qa-chart"><p className="qa-fig-h">Twelve-month forecast on a sample monthly series</p><ForecastChart o={FC.out} series={(FC.spec.example as ForecastIn).series} compact /></div> : undefined,
  },
  {
    q: "Which populations fall below the coverage that stops transmission?",
    why: "A district can meet its vaccination target on average while many localities stay far below it.",
    data: "Vaccination and survey records per locality, with population estimates",
    method: "Coverage per area with a confidence interval, against a set threshold",
    work: "Public health and veterinary teams send the next round to the areas below target",
    domains: ["Public health", "Livestock", "Animal welfare"],
    status: "sample",
    model: "vaccination-coverage",
    fig: COV ? <div className="qa-chart"><p className="qa-fig-h">Coverage by area against a 70% target, sample surveys</p><CoverageRows o={COV.out} compact /></div> : undefined,
  },
  {
    q: "Can individual animals be followed over time without physical tags?",
    why: "Welfare outcomes, treatment histories and population counts depend on knowing whether two sightings are the same animal.",
    data: "Sightings with photographs, recorded traits, place and time, linked to known animals",
    method: "Trait matching ranked by distance today; photograph re-identification in development",
    work: "Field teams confirm or reject a suggested match before it joins a record",
    domains: ["Animal welfare", "Livestock", "Research"],
    status: "simulated",
    model: "reidentification-traits",
    fig: REID ? (
      <div className="qa-eval">
        <p className="qa-fig-h">Trait matching, evaluated on simulated sightings</p>
        <ul>{REID.metrics.slice(0, 2).map((m) => <li key={m.name}><b>{m.value}{m.unit}</b><span>{m.name}</span></li>)}</ul>
        <p className="qa-fig-note">{REID.how}</p>
      </div>
    ) : undefined,
  },
  {
    q: "How can longitudinal animal health data inform vaccine and drug research?",
    why: "Veterinary vaccine and drug research needs real-world evidence of exposure, coverage, resistance and outcomes over time.",
    data: "Permissioned, de-identified longitudinal records with provenance and consent terms attached",
    method: "Real-world evidence studies, cohort construction and post-market surveillance",
    work: "Research partners define cohorts; data owners approve each use",
    domains: ["Pharmaceutical research", "Livestock", "Epidemiology"],
    status: "research",
  },
];


export function Questions() {
  const [open, setOpen] = useState(0);
  return (
    <section className="qa" id="questions" data-sy-sheet="" data-sy-name="Applied intelligence" aria-labelledby="qa-h">
      <div className="sy-wrap qa-in">
        <div className="qa-head">
          <h2 id="qa-h" className="fx-h2">Questions we&apos;re working to answer</h2>
          <p className="fx-p">Across epidemiology, population science, livestock, public health, animal welfare and pharmaceutical research. Each needs a dataset, a method and an institution ready to act. Five have a working model; one is research we are setting up with partners.</p>
          <Link className="sy-link" href="/capabilities/applied-models">Model library<ArrowRight size={15} aria-hidden /></Link>
        </div>
        <ol className="qa-list">
          {QUESTIONS.map((x, i) => {
            const on = open === i;
            return (
              <li key={x.q} className={`qa-item${on ? " is-open" : ""}`}>
                <h3 className="qa-q">
                  <button type="button" aria-expanded={on} aria-controls={`qa-p${i}`} id={`qa-b${i}`} onClick={() => setOpen(on ? -1 : i)}>
                    <span>{x.q}</span>
                    <span className={`qa-status is-${x.status}`}>{STATUS[x.status]}</span>
                    {on ? <Minus size={18} aria-hidden /> : <Plus size={18} aria-hidden />}
                  </button>
                </h3>
                <div className="qa-panel" id={`qa-p${i}`} role="region" aria-labelledby={`qa-b${i}`} hidden={!on}>
                  <div className="qa-text">
                    <p className="qa-why">{x.why}</p>
                    <dl className="qa-dl">
                      <div><dt>Data</dt><dd>{x.data}</dd></div>
                      <div><dt>Method</dt><dd>{x.method}</dd></div>
                      <div><dt>Who acts on it</dt><dd>{x.work}</dd></div>
                      <div><dt>Domains</dt><dd>{x.domains.join(", ")}</dd></div>
                    </dl>
                    {x.model ? <Link className="sy-link" href={`/capabilities/applied-models/${x.model}`}>Open the model<ArrowRight size={15} aria-hidden /></Link> : <Link className="sy-link" href="/research">Research and partnerships<ArrowRight size={15} aria-hidden /></Link>}
                  </div>
                  {x.fig ? <div className="qa-fig">{x.fig}</div> : null}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
