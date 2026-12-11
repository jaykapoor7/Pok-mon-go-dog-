"use client";

/* ════════════════════════════════════════════════════════════════════
   Chapter 4, applied intelligence: four real questions, four real models.

   One painted city and four questions as tabs that play by themselves.
   Each tab runs the Model Library's own model on its own sample input
   (runModel, in the browser) and shows the answer twice: as a small card
   with the model's name and version, and drawn on the painting. The
   camera moves to the part of the city the question is about: one ward
   and the route its survey walked; four wards tinted by coverage; six
   wards and where the teams go; the records nearest a new sighting.
   Every figure is the model's output on sample data, and says so.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { useRef, useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { getModel, runModel } from "@/lib/models/registry";
import { KIND_WORD, type ModelSpec } from "@/lib/models/types";
import type { PopulationOut } from "@/lib/models/population";
import type { CoverageOut } from "@/lib/models/coverage";
import type { PlanOut } from "@/lib/models/planning";
import type { ReidIn, ReidOut } from "@/lib/models/reid";
import { arc, type Pt } from "../geo";
import { AutoTabs, Pin } from "../pages/cw";
import { PanoCam, type Rect } from "../models/PanoCam";
import { AREAS, around, dogsIn, placeOf, PH, PW, reidPoints, routeAround } from "../models/pano";
import { bandClass, CoverageRows, pc, PlanView, PopulationLine, ReidList, verdictClass } from "../models/outputs";
import "./applied.css";

const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* each question, the model that answers it, and its answer on its own sample input */
function answer<O>(id: string) {
  const spec = getModel(id) as ModelSpec<unknown, O>;
  const r = runModel(spec, spec.example);
  if (!r.ok) throw new Error(`${spec.name} did not run on its example: ${r.reason}`);
  return { spec, out: r.output, version: r.version };
}
const POP = answer<PopulationOut>("population-mark-resight");
const COV = answer<CoverageOut>("vaccination-coverage");
const PLAN = answer<PlanOut>("intervention-planning");
const REID = answer<ReidOut>("reidentification-traits");

type Key = "population" | "coverage" | "planning" | "reid";
const TABS: { key: Key; q: string; spec: ModelSpec }[] = [
  { key: "population", q: "How many dogs live here?", spec: POP.spec },
  { key: "coverage", q: "Has each ward reached 70%?", spec: COV.spec },
  { key: "planning", q: "Where should teams go next?", spec: PLAN.spec },
  { key: "reid", q: "Is this dog already on record?", spec: REID.spec },
];

/* ── where each answer sits on the painting ─────────────────────────── */
const union = (names: string[], pad = 40): Rect => {
  const b = names.map((n) => AREAS[n]?.bbox).filter(Boolean) as Rect[];
  return [Math.max(0, Math.min(...b.map((x) => x[0])) - pad), Math.max(0, Math.min(...b.map((x) => x[1])) - pad), Math.min(PW, Math.max(...b.map((x) => x[2])) + pad), Math.min(PH, Math.max(...b.map((x) => x[3])) + pad)];
};
const W12 = "Ward 12";
const POP_DOGS = dogsIn(W12);
/* the label sits on the route's southern street, the part of the ward the card never covers */
const ROUTE_TAG: Pt = (() => { const b = AREAS[W12].bbox; return [b[0] + (b[2] - b[0]) * 0.5, b[1] + (b[3] - b[1]) * 0.93]; })();
const BASE = placeOf("abc").base as Pt;
const PLAN_MOST = Math.max(1, ...PLAN.out.rows.map((r) => r.teamDays));
const ex = REID.spec.example as ReidIn;
const RP = reidPoints(ex.sighting, ex.candidates);
const RANK = Object.fromEntries(REID.out.rows.map((r, i) => [r.id, i + 1]));

const VIEW: Record<Key, Rect> = {
  population: union([W12], 90),
  coverage: union(COV.out.rows.map((r) => r.area)),
  planning: union(PLAN.out.rows.map((r) => r.area), 20),
  reid: around([RP.sighting, ...Object.values(RP.records)], 150),
};
const SAY: Record<Key, string> = {
  population: "The painted city, close on Ward 12, with the route the sighting survey walked and the dogs painted there.",
  coverage: "Four wards around the market crossroads, each tinted by whether it reached 70% coverage.",
  planning: "Six wards, shaded by the team-days the plan gives them, with a line from the birth control centre to each.",
  reid: "The banyan and the market street: the new sighting and the five records on file nearby, numbered by rank.",
};

function Overlay({ k }: { k: Key }) {
  const on = (x: Key) => (k === x ? "" : " is-off");
  return <>
    {/* how many dogs: the ward, the survey route walked once, and the dogs painted there */}
    <polygon className={`fx-area mo-area is-survey${on("population")}`} points={AREAS[W12].points} />
    <path className={`fx-route is-blue${on("population")}`} pathLength={1} d={routeAround(W12)} />
    {POP_DOGS.map((d, i) => <ellipse key={d.id} className={`fx-ring${d.marked ? " is-neem" : ""}${on("population")}`} style={V(i + 4)} cx={d.at[0]} cy={d.at[1]} rx="30" ry="18" />)}

    {/* coverage: each ward tinted by its verdict */}
    {COV.out.rows.map((r, i) => AREAS[r.area] ? <polygon key={r.area} className={`fx-area mo-area ${verdictClass(r.verdict)}${on("coverage")}`} style={V(i * 4)} points={AREAS[r.area].points} /> : null)}

    {/* the plan: wards shaded by team-days, and the teams' trips from the centre */}
    {PLAN.out.rows.map((r, i) => AREAS[r.area] ? <polygon key={r.area} className={`fx-area mo-area ${r.teamDays ? "is-plan" : "is-calm"}${on("planning")}`} style={{ ...V(i * 3), "--a": r.teamDays / PLAN_MOST } as CSSProperties} points={AREAS[r.area].points} /> : null)}
    {PLAN.out.tasks.map((t, i) => AREAS[t.area] ? <path key={t.area} className={`fx-route is-blue mo-trip${on("planning")}`} style={{ ...V(i + 1), strokeWidth: `${1.4 + t.teamDays * 0.5}px` } as CSSProperties} pathLength={1} d={arc(BASE, AREAS[t.area].c, 0.22)} /> : null)}
    <ellipse className={`fx-ring is-fill${on("planning")}`} cx={BASE[0]} cy={BASE[1]} rx="16" ry="10" />

    {/* is this dog on record: the sighting, and a tie to each record by rank */}
    {REID.out.rows.map((r, i) => RP.records[r.id] ? <path key={r.id} className={`fx-route mo-tie ${bandClass(r.band)}${on("reid")}`} style={V(i)} pathLength={1} d={`M${RP.sighting[0]} ${RP.sighting[1]} L${RP.records[r.id][0]} ${RP.records[r.id][1]}`} /> : null)}
    <ellipse className={`fx-ring${on("reid")}`} style={V(1)} cx={RP.sighting[0]} cy={RP.sighting[1]} rx="40" ry="25" />
  </>;
}

function Pins({ k }: { k: Key }) {
  const is = (x: Key) => k === x;
  const mid = AREAS[W12];
  return <>
    <Pin at={[mid.label[0], mid.label[1] - 30]} w={PW} h={PH} name on={is("population")} i={1}>{W12}</Pin>
    <Pin at={ROUTE_TAG} w={PW} h={PH} tone="id" on={is("population")} i={3}>Survey route, walked once</Pin>

    {COV.out.rows.map((r, i) => AREAS[r.area] ? <Pin key={r.area} at={AREAS[r.area].label} w={PW} h={PH} on={is("coverage")} i={i + 1} className={`mo-pin ${verdictClass(r.verdict)}`}>{r.area} · {pc(r.coverage, 0)}</Pin> : null)}

    {PLAN.out.rows.map((r, i) => AREAS[r.area] ? <Pin key={r.area} at={AREAS[r.area].label} w={PW} h={PH} on={is("planning")} i={i + 1} className={`mo-pin ${r.teamDays ? "is-plan" : "is-calm"}`}>{r.area}<span className="mo-more"> · {r.teamDays ? `${r.teamDays} ${r.teamDays === 1 ? "team-day" : "team-days"}` : "at target"}</span></Pin> : null)}
    <Pin at={[BASE[0], BASE[1] - 24]} w={PW} h={PH} name on={is("planning")} i={8}>Teams start here</Pin>

    <Pin at={[RP.sighting[0], RP.sighting[1] - 34]} w={PW} h={PH} tone="id" on={is("reid")} i={1}>New sighting</Pin>
    {REID.out.rows.map((r, i) => RP.records[r.id] ? <Pin key={r.id} at={RP.records[r.id]} w={PW} h={PH} on={is("reid")} i={i + 2} className={`mo-num ${bandClass(r.band)}`}>{RANK[r.id]}</Pin> : null)}
  </>;
}

function Card({ k }: { k: Key }) {
  const t = TABS.find((x) => x.key === k)!;
  const version = { population: POP, coverage: COV, planning: PLAN, reid: REID }[k].version;
  return <>
    <header className="mh-card-h">
      <b>{t.spec.name}</b>
      <span className="mh-ver">v{version}</span>
      <span className="sy-st is-demo cw-demo">Sample data</span>
    </header>
    {k === "population" ? <PopulationLine o={POP.out} compact />
      : k === "coverage" ? <CoverageRows o={COV.out} compact />
      : k === "planning" ? <PlanView o={PLAN.out} compact />
      : <ReidList o={REID.out} compact limit={3} />}
    <Link className="mh-open" href={`/capabilities/applied-models/${t.spec.id}`}>Open in Model Studio<ArrowRight size={14} aria-hidden /></Link>
  </>;
}

export function Applied() {
  const [i, setI] = useState(0);
  const card = useRef<HTMLDivElement>(null);
  const k = TABS[i].key;
  return (
    <section className="cw-sec mh" id="applied" data-sy-sheet="" data-sy-name="Applied intelligence" aria-labelledby="mh-h">
      <div className="sy-wrap mh-in">
        <div className="mh-copy">
          <p className="fx-eyebrow">Applied intelligence</p>
          <h2 id="mh-h" className="fx-h2">Models that answer. People decide.</h2>
          <p className="fx-p">Real models answer real questions here, on sample data, each answer with its uncertainty, version and limits.</p>
          <Link className="sy-link" href="/capabilities/applied-models">The Model Library<ArrowRight size={15} aria-hidden /></Link>
        </div>
        <div className="mh-tabs">
          <AutoTabs id="mh-q" label="Questions the models answer" on={i} set={setI} dur={8000}
            tabs={TABS.map((t) => ({ key: t.key, name: t.q, sub: KIND_WORD[t.spec.kind] }))} />
        </div>
        <div className="mh-art">
          <PanoCam rect={VIEW[k]} state={k} label={SAY[k]} avoid={card} svg={<Overlay k={k} />} pins={<Pins k={k} />} />
        </div>
        <div id="mh-q-panel" role="tabpanel" aria-labelledby={`mh-q-t${i}`} className="sy-card mh-card" key={k} ref={card}>
          <Card k={k} />
        </div>
      </div>
    </section>
  );
}
