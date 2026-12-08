"use client";

/* Chakra's opening picture: one field round, live on the painted ward.

   A team leaves the animal birth control centre, the route draws along
   the streets to three stops, evidence lands where the work was done,
   and the round's card moves from assigned to verified. The route is
   laid out in the ward's own metres and projected, so it runs down the
   painted streets. Rendered complete; it plays where motion is welcome. */

import { useRef, type CSSProperties } from "react";
import { Camera, Check, MapPin, PenLine } from "lucide-react";
import { at, projector, ring } from "../geo";
import { Painting } from "../Painting";
import { manifest, thing } from "../fx/Scene";
import { useSteps } from "./ck-steps";

const M = manifest("plate");
const P = projector(M);
const line = (pts: [number, number][]) => pts.map(([x, y], i) => `${i ? "L" : "M"}${P(x, y).join(" ")}`).join(" ");

/* metres on the ward: the cross street is x = 0, the main road is y = 0 */
const LEGS: [number, number][][] = [
  [[24, 37], [0, 37], [0, 17], [-12, 17]],
  [[-12, 17], [-12, 1], [-8, -9]],
  [[-8, -9], [0, -9], [0, -36]],
];
const STOPS: { name: string; at: [number, number]; dogs: string[]; time: string }[] = [
  { name: "Vacant plot", at: [-12, 17], dogs: ["d-mother", "d-plot-1", "d-plot-2"], time: "9:10" },
  { name: "The banyan", at: [-8, -9], dogs: ["d-banyan-1", "d-banyan-2", "d-banyan-3"], time: "10:25" },
  { name: "Market street", at: [0, -36], dogs: ["d-market-1", "d-market-2"], time: "11:40" },
];
const UNITS = STOPS.reduce((n, s) => n + s.dogs.length, 0);
const STATUS: [string, string][] = [["Assigned", ""], ["In the field", "is-blue"], ["In the field", "is-blue"], ["In the field", "is-blue"], ["Checking evidence", "is-warn"], ["Verified", "is-ok"]];
const R = ring(M, 2.6), RS = ring(M, 5);

export function CkHero() {
  const ref = useRef<HTMLDivElement>(null);
  const { step, hold } = useSteps(ref, 6, [1100, 1900, 1900, 1900, 1500, 5200], { first: 2600 });
  const reached = Math.min(step, 3);
  const done = STOPS.slice(0, reached).reduce((n, s) => n + s.dogs.length, 0);
  const [label, tone] = STATUS[step];
  const van = thing(M, "van");

  return (
    <div ref={ref} className="ck-hero" data-step={step} {...hold}>
      <div className="ck-hero-box" style={{ aspectRatio: `${M.w} / ${M.h}` }}>
        <Painting name="plate" sizes="(max-width: 960px) 110vw, 64vw" eager />
        <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
          <ellipse className="ck-base" cx={van.base[0]} cy={van.base[1]} rx={RS.rx} ry={RS.ry} />
          {LEGS.map((l, i) => <path key={`c${i}`} className={`ck-leg is-case${step > i ? " is-on" : ""}`} pathLength={1} d={line(l)} />)}
          {LEGS.map((l, i) => <path key={i} className={`ck-leg${step > i ? " is-on" : ""}`} pathLength={1} d={line(l)} />)}
          {STOPS.map((s, i) => { const [x, y] = P(...s.at); return (
            <g key={s.name} className={`ck-stop${reached > i ? " is-on" : ""}${reached === i + 1 && step < 4 ? " is-now" : ""}`}>
              {s.dogs.map((d, k) => { const t = thing(M, d); return <ellipse key={d} className="ck-unit" style={{ ["--i" as string]: k }} cx={t.base[0]} cy={t.base[1]} rx={R.rx} ry={R.ry} />; })}
              <ellipse className="ck-halo" cx={x} cy={y} rx={RS.rx} ry={RS.ry} />
              <circle className="ck-dot" cx={x} cy={y} r="9" />
            </g>
          ); })}
        </svg>
        <div className="ck-hero-pins" aria-hidden>
          <span className="sy-name" style={at(M, [thing(M, "abc").at[0] + 60, thing(M, "abc").at[1] - 8])}>Animal birth control centre</span>
          {STOPS.map((s, i) => { const p = P(...s.at); return (
            <span key={s.name} className={`sy-tag ck-pin${reached > i ? " is-on" : ""}`} style={at(M, [p[0], p[1] - 26]) as CSSProperties}>
              <Camera size={11} /><MapPin size={11} /><PenLine size={11} />{s.time}
            </span>
          ); })}
        </div>
      </div>

      <div className="sy-card ck-order" aria-live="off">
        <header><b>Vaccination round</b><em className={`sy-v ${tone}`}>{label}</em></header>
        <p className="sy-card-sub">Team 2, ward 12. {STOPS.length} stops, {UNITS} animals.</p>
        <ol>
          {STOPS.map((s, i) => (
            <li key={s.name} className={reached > i ? "is-done" : reached === i && step > 0 ? "is-next" : undefined}>
              <i aria-hidden>{reached > i ? <Check size={10} strokeWidth={3.2} /> : null}</i>
              <span>{s.name}</span>
              <small>{reached > i ? `${s.dogs.length} of ${s.dogs.length} evidenced` : `${s.dogs.length} animals`}</small>
            </li>
          ))}
        </ol>
        <p className="ck-order-foot">
          <span className="ck-meter"><i style={{ ["--v" as string]: done / UNITS }} /></span>
          <span>{step === 5 ? <><b>Every check passes.</b> Ready for the office.</> : step === 4 ? <>Checking photo, place and sign-off on {UNITS} units</> : <><b>{done} of {UNITS}</b> units with photo, place and sign-off</>}</span>
        </p>
      </div>
    </div>
  );
}
