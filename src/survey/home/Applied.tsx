"use client";

/* ════════════════════════════════════════════════════════════════════
   Chapter 4, applied models: four general questions, four library models.

   Each tab runs a Model Library model on its own sample input (runModel,
   in the browser) and draws the result with the same chart the Model
   Studio uses. The laboratory bench painting sits behind the result:
   this chapter is about analysis, so it has no map of the city.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { getModel, runModel } from "@/lib/models/registry";
import { FAMILY_WORD, type ModelSpec } from "@/lib/models/types";
import type { HotspotOut } from "@/lib/models/spatial";
import type { ForecastIn, ForecastOut } from "@/lib/models/forecasting";
import type { LocateIn, LocateOut } from "@/lib/models/optimisation";
import type { ProportionOut } from "@/lib/models/estimation";
import { Crop } from "../fx/parts";
import { AutoTabs } from "../pages/cw";
import { FacilityMap, ForecastChart, HotspotMap, ProportionRows, forecastSentence, hotspotSentence, locateSentence, proportionSentence } from "../models/charts";
import "../models/models.css";
import "./applied.css";

function answer<I, O>(id: string) {
  const spec = getModel(id) as ModelSpec<I, O> | undefined;
  if (!spec) return null;
  const r = runModel(spec as ModelSpec, spec.example);
  return r.ok ? { spec, input: spec.example as I, out: r.output as O, version: r.version } : null;
}
const HOT = answer<unknown, HotspotOut>("hotspot-getis-ord");
const FC = answer<ForecastIn, ForecastOut>("holt-winters");
const LOC = answer<LocateIn, LocateOut>("facility-location-p-median");
const PROP = answer<unknown, ProportionOut>("proportion-interval");

type Tab = { key: string; q: string; spec: ModelSpec; version: string; says: string; fig: ReactNode };
const TABS = [
  HOT && { key: "hot", q: "Where do events cluster?", spec: HOT.spec as ModelSpec, version: HOT.version, says: hotspotSentence(HOT.out), fig: <HotspotMap o={HOT.out} compact /> },
  FC && { key: "forecast", q: "What should we expect next month?", spec: FC.spec as ModelSpec, version: FC.version, says: forecastSentence(FC.out), fig: <ForecastChart o={FC.out} series={FC.input.series} compact /> },
  PROP && { key: "target", q: "Which groups have reached the target?", spec: PROP.spec as ModelSpec, version: PROP.version, says: proportionSentence(PROP.out), fig: <ProportionRows o={PROP.out} compact /> },
  LOC && { key: "sites", q: "Where should new sites go?", spec: LOC.spec as ModelSpec, version: LOC.version, says: locateSentence(LOC.out), fig: <FacilityMap o={LOC.out} demand={LOC.input.demand} candidates={LOC.input.candidates} compact /> },
].filter(Boolean) as Tab[];

export function Applied() {
  const [i, setI] = useState(0);
  const t = TABS[i];
  if (!t) return null;
  return (
    <section className="cw-sec mh mh2" id="applied" data-sy-sheet="" data-sy-name="Applied models" aria-labelledby="mh-h">
      <div className="sy-wrap mh-in">
        <div className="mh-copy">
          <h2 id="mh-h" className="fx-h2">Applied models</h2>
          <p className="fx-p">The model library covers spatial analysis, statistical estimation, clustering, forecasting and optimisation. Each model documents its method, assumptions and evaluation, and returns an interval with every estimate.</p>
          <Link className="sy-link" href="/capabilities/applied-models">Model library<ArrowRight size={15} aria-hidden /></Link>
        </div>
        <div className="mh-tabs">
          <AutoTabs id="mh-q" label="Questions the models answer" on={i} set={setI} dur={9000}
            tabs={TABS.map((x) => ({ key: x.key, name: x.q, sub: FAMILY_WORD[x.spec.family ?? "estimation"] }))} />
        </div>
        <div className="mh-art">
          <Crop art="bench" focus={[0.5, 0.42]} zoom={1.05} ratio="5 / 4" />
          <div id="mh-q-panel" role="tabpanel" aria-labelledby={`mh-q-t${i}`} className="sy-card mh-fig" key={t.key}>
            <header className="mh-card-h">
              <b>{t.spec.name}</b>
              <span className="mh-ver">v{t.version}</span>
              <span className="sy-st is-demo cw-demo">Sample data</span>
            </header>
            <div className="mh-fig-body">{t.fig}</div>
            <Link className="mh-open" href={`/capabilities/applied-models/${t.spec.id}`}>Open this model<ArrowRight size={14} aria-hidden /></Link>
          </div>
        </div>
      </div>
    </section>
  );
}
