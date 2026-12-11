"use client";

/* ════════════════════════════════════════════════════════════════════
   Section 05, applied intelligence: questions we're working to answer.

   Five questions, one open at a time. Each names the data it needs, the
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
import EVAL from "@/lib/models/evaluations.json";
import { HotspotMap } from "../models/charts";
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
    q: "How can individual animals be reliably identified without physical tags?",
    why: "Every count, coverage estimate and outcome study depends on knowing whether two sightings are the same animal.",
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
    q: "How do diseases spread across animal and human populations?",
    why: "Bites, animal cases and human cases are recorded by different institutions, so spread is rarely seen across both.",
    data: "Bite records from hospitals, animal case reports and laboratory confirmations, by place and date",
    method: "Spatial clustering (Getis-Ord Gi*) and space-time analysis over linked records",
    work: "Surveillance teams follow up the areas where cases cluster",
    domains: ["Epidemiology", "Public health", "Animal welfare"],
    status: "sample",
    model: "hotspot-getis-ord",
    fig: HOT ? <div className="qa-chart"><p className="qa-fig-h">Hotspot detection on a sample grid of counts</p><HotspotMap o={HOT.out} compact /></div> : undefined,
  },
  {
    q: "Where are populations most vulnerable to disease?",
    why: "A city that has vaccinated 70% of its dogs on average can still have localities far below it.",
    data: "Vaccination and survey records per locality, with population estimates",
    method: "Coverage per area with a confidence interval, against the 70% threshold",
    work: "Programme managers send the next vaccination round to the areas below target",
    domains: ["Public health", "Animal welfare", "Government"],
    status: "sample",
    model: "vaccination-coverage",
    fig: COV ? <div className="qa-chart"><p className="qa-fig-h">Coverage by area against a 70% target, sample surveys</p><CoverageRows o={COV.out} compact /></div> : undefined,
  },
  {
    q: "Which interventions produce better long-term health outcomes?",
    why: "Sterilisation, vaccination and treatment are usually judged by how many were done, not by what changed afterwards.",
    data: "Longitudinal records of the same animals and places before and after each intervention",
    method: "Cohort comparison and causal inference over repeated observations",
    work: "Funders and municipalities choose which programmes to scale",
    domains: ["Animal welfare", "Government", "Research"],
    status: "research",
  },
  {
    q: "How can longitudinal animal health data inform pharmaceutical and vaccine research?",
    why: "Vaccine and veterinary product research needs real-world evidence of exposure, coverage and outcomes over time.",
    data: "Permissioned, de-identified longitudinal records with provenance and consent terms attached",
    method: "Real-world evidence studies, cohort construction and post-market surveillance",
    work: "Research partners define cohorts; data owners approve each use",
    domains: ["Life sciences", "Livestock", "Epidemiology"],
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
          <p className="fx-p">Each question needs a particular dataset, a method and an institution ready to act on the answer. Some already have a working model; others are research we are setting up with partners.</p>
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
