"use client";

/* The wheel, as the way into what Chakra does.

   Four segments of one ring, in the order work moves: plan, coordinate,
   verify, decide, and what is decided shapes the next plan. Each segment
   is a real button. Choosing one turns the marker on the rim to it, says
   what Chakra does there, lists the applications that do it with the
   stage each has really reached (read from platforms.ts), and brings up
   that step's own picture. Nothing moves on its own.

   The pictures (ck-figs.tsx) animate from one switch, `--on`, which
   chakra.css turns off for a picture that is not the one open, so every
   picture is complete without script or with reduced motion. */

import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useInView, useMotion } from "../fx/useInView";
import { StageMark } from "../PlatformBits";
import { platform } from "../platforms";
import { CkDecide, CkDispatch, CkPlan, CkVerify } from "./ck-figs";

type Step = { name: string; title: string; line: string; apps: string[]; fig: ReactNode };
const STEPS: Step[] = [
  { name: "Plan", title: "Set the terms and the evidence.", line: "What is to be done, on what basis, and the evidence every unit of work must carry. Everything after is checked against the same terms.", apps: ["Programme Management", "Contract Management", "Tenders", "Resource Allocation and Budget Tracking"], fig: <CkPlan /> },
  { name: "Coordinate", title: "Send the right team.", line: "Assignments reach each team with the place and the subject attached, and evidence is recorded where the work happens. The plan lives on the map, not in a message thread.", apps: ["Field Operations", "Work Orders and Contractor Management"], fig: <CkDispatch /> },
  { name: "Verify", title: "Check every unit, every time.", line: "Each unit of work is tested against its evidence, its sign-offs and its terms before anyone reads it. Problems arrive listed, each with its reason.", apps: ["Evidence Verification", "Compliance and Auditing"], fig: <CkVerify /> },
  { name: "Decide", title: "Accept or return, by name.", line: "A named person decides each line. Returned work comes round again with its reason, and what was learned shapes the next plan.", apps: ["Government Procurement", "Approvals", "Command Centre", "Decision Rooms and Outcome Monitoring"], fig: <CkDecide /> },
];

const C = 220, R = 204, r = 122, GAP = 1.6, N = STEPS.length;
const xy = (rad: number, deg: number) => { const a = (deg * Math.PI) / 180; return [Math.round((C + rad * Math.cos(a)) * 10) / 10, Math.round((C + rad * Math.sin(a)) * 10) / 10]; };
const pt = (rad: number, deg: number) => xy(rad, deg).join(" ");
const seg = (k: number) => { const a0 = -90 + k * (360 / N) + GAP, a1 = -90 + (k + 1) * (360 / N) - GAP; return `M${pt(R, a0)} A${R} ${R} 0 0 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 0 0 ${pt(r, a0)} Z`; };
const mid = (k: number) => -90 + (k + 0.5) * (360 / N);
const at = (k: number): CSSProperties => { const [x, y] = xy((R + r) / 2 - 6, mid(k)); return { left: `${(x / (2 * C)) * 100}%`, top: `${(y / (2 * C)) * 100}%` }; };

export function CkDoes() {
  const [step, setStep] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const seen = useInView(ref), motion = useMotion();
  const all = platform("chakra").apps;
  const s = STEPS[step];
  return (
    <div ref={ref} className={`sy-wrap ck-does${motion && !seen ? " is-wait" : ""}`}>
      <div className="ck-does-nav">
        <div className="ck-wheel-fig">
          <svg viewBox="0 0 440 440" aria-hidden focusable="false">
            <circle className="ck-wheel-rim" cx={C} cy={C} r={R + 12} />
            {STEPS.map((x, k) => (
              <path key={x.name} className={`ck-seg${step === k ? " is-on" : ""}${hover === k ? " is-hover" : ""}`} d={seg(k)} onClick={() => setStep(k)} />
            ))}
            {STEPS.map((x, k) => <path key={x.name} className="ck-wheel-arrow" d="M-5 -6 L6 0 L-5 6 Z" transform={`translate(${pt(R + 12, -90 + k * (360 / N))}) rotate(${k * (360 / N)})`} />)}
            <g className="ck-wheel-hand" style={{ rotate: `${mid(step) + 90}deg` }}><circle cx={C} cy={C - R - 12} r="6" /></g>
          </svg>
          <p className="ck-wheel-mid" aria-hidden><b>Chakra</b><span>and round again</span></p>
          <div className="ck-wheel-btns" role="group" aria-label="What Chakra does, in four steps">
            {STEPS.map((x, k) => (
              <button key={x.name} type="button" style={at(k)} aria-pressed={step === k} onClick={() => setStep(k)} onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)}>
                <b>{`0${k + 1}`}</b>{x.name}
              </button>
            ))}
          </div>
        </div>

        <div className="ck-does-text" key={step}>
          <h3 className="fx-h3">{s.title}</h3>
          <p className="fx-p">{s.line}</p>
          <ul className="ck-does-apps" aria-label={`Applications that ${s.name.toLowerCase()}, and the stage each has reached`}>
            {s.apps.map((n) => { const a = all.find((x) => x.name === n); return a ? <li key={n}><span>{n}</span><StageMark stage={a.stage} /></li> : null; })}
          </ul>
        </div>
      </div>

      <div className="ck-does-stage">
        {STEPS.map((x, k) => <div key={x.name} className={`ck-does-fig${step === k ? " is-on" : step > k ? " is-past" : ""}`} inert={step !== k}>{x.fig}</div>)}
      </div>
    </div>
  );
}
