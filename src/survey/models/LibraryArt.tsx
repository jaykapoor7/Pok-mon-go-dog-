"use client";

/* The Model Library's opening painting: the city, with three answers the
   library's models give about it drawn where they belong. Ward 18 tinted
   by its coverage, Ward 21 shaded where the plan sends the most teams,
   and a new sighting at the banyan tied to the record it most likely is.
   Each figure is the model's own output on its sample input, run here;
   the card names the model and version behind each. */

import { useRef, type CSSProperties } from "react";
import { getModel, runModel } from "@/lib/models/registry";
import type { ModelSpec } from "@/lib/models/types";
import type { CoverageOut } from "@/lib/models/coverage";
import type { PlanOut } from "@/lib/models/planning";
import type { ReidIn, ReidOut } from "@/lib/models/reid";
import { BAND_WORD } from "@/lib/models/reid";
import { VERDICT_WORD } from "@/lib/models/coverage";
import { Pin } from "../pages/cw";
import { PanoCam } from "./PanoCam";
import { AREAS, PH, PW, reidPoints } from "./pano";
import { bandClass, pc, verdictClass } from "./outputs";

function answer<O>(id: string) {
  const spec = getModel(id) as ModelSpec<unknown, O>;
  const r = runModel(spec, spec.example);
  if (!r.ok) throw new Error(`${spec.name} did not run on its example: ${r.reason}`);
  return { spec, out: r.output, version: r.version };
}
const COV = answer<CoverageOut>("vaccination-coverage");
const PLAN = answer<PlanOut>("intervention-planning");
const REID = answer<ReidOut>("reidentification-traits");

const short = COV.out.rows.reduce((a, b) => (b.coverage < a.coverage ? b : a));
const first = PLAN.out.tasks[0];
const firstRow = PLAN.out.rows.find((r) => r.area === first.area)!;
const best = REID.out.rows[0];
const ex = REID.spec.example as ReidIn;
const RP = reidPoints(ex.sighting, ex.candidates);
const bestAt = RP.records[best.id];

const pad = 40;
const box = [AREAS[short.area].bbox, AREAS[first.area].bbox, [RP.sighting[0], RP.sighting[1], RP.sighting[0], RP.sighting[1]]];
const RECT: [number, number, number, number] = [
  Math.min(...box.map((b) => b[0])) - pad, Math.min(...box.map((b) => b[1])) - pad,
  Math.max(...box.map((b) => b[2])) + pad, Math.max(...box.map((b) => b[3])) + pad,
];

export function LibraryArt() {
  const card = useRef<HTMLDivElement>(null);
  const svg = (
    <>
      <polygon className={`fx-area mo-area ${verdictClass(short.verdict)}`} points={AREAS[short.area].points} />
      <polygon className="fx-area mo-area is-plan" style={{ "--a": 1, "--i": 2 } as CSSProperties} points={AREAS[first.area].points} />
      {bestAt ? <path className={`fx-route mo-tie ${bandClass(best.band)}`} style={{ "--i": 3 } as CSSProperties} pathLength={1} d={`M${RP.sighting[0]} ${RP.sighting[1]} L${bestAt[0]} ${bestAt[1]}`} /> : null}
      <ellipse className="fx-ring" style={{ "--i": 3 } as CSSProperties} cx={RP.sighting[0]} cy={RP.sighting[1]} rx="40" ry="25" />
    </>
  );
  const pins = (
    <>
      <Pin at={AREAS[short.area].label} w={PW} h={PH} i={1} className={`mo-pin ${verdictClass(short.verdict)}`}>{short.area}<span className="mo-more"> · {pc(short.coverage, 0)} vaccinated</span></Pin>
      <Pin at={AREAS[first.area].label} w={PW} h={PH} i={2} className="mo-pin is-plan">{first.area}<span className="mo-more"> · {first.teamDays} team-days first</span></Pin>
      <Pin at={[RP.sighting[0], RP.sighting[1] - 34]} w={PW} h={PH} i={3} tone="id">New sighting</Pin>
    </>
  );
  return (
    <div className="mdl-art">
      <PanoCam rect={RECT} avoid={card} sizes="(max-width: 700px) 1000px, 2000px" svg={svg} pins={pins}
        label={`The painted city with three answers drawn on it: ${short.area} tinted by its coverage, ${first.area} shaded where the plan sends teams first, and a new sighting at the banyan tied to its most likely record.`} />
      <div className="sy-card mdl-card" ref={card}>
        <header className="mdl-card-h"><b>Three answers about this city</b><span className="sy-st is-demo">Sample data</span></header>
        <ul>
          <li><span>{COV.spec.name} <i>v{COV.version}</i></span><b>{short.area}: {pc(short.coverage)}, {VERDICT_WORD[short.verdict].toLowerCase()}</b></li>
          <li><span>{PLAN.spec.name} <i>v{PLAN.version}</i></span><b>{first.area} first: {first.teamDays} team-days, {firstRow.dogs} dogs</b></li>
          <li><span>{REID.spec.name} <i>v{REID.version}</i></span><b>{BAND_WORD[best.band]}: {best.name}, {best.id}</b></li>
        </ul>
      </div>
    </div>
  );
}
