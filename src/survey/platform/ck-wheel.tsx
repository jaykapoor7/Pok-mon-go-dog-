"use client";

/* The wheel, as a diagram that works.

   Five segments of one ring, in the order work moves through Chakra.
   Point at a segment (or use the buttons) and it lights, the hand turns
   to it, and the panel says what Chakra does there and which of its
   applications do it. On arrival the wheel turns once on its own. */

import { useRef } from "react";
import { useSteps } from "./ck-steps";

const STEPS: { name: string; title: string; line: string; apps: string[] }[] = [
  { name: "Plan", title: "Set the work and the proof.", line: "A programme is set up step by step: what is to be done, at what rate, and which evidence every unit must carry.", apps: ["Programme Management", "Contract Management", "Tenders", "Resource Allocation and Budget Tracking"] },
  { name: "Dispatch", title: "Send the right team.", line: "Visits, rescues and follow-ups reach a team's phones as assignments, with the place and the animal attached.", apps: ["Field Operations", "Work Orders and Contractor Management"] },
  { name: "Capture", title: "Record it where it happens.", line: "Photographs, places and sign-offs are captured as the work is done, with or without signal.", apps: ["Field Operations", "Evidence Verification"] },
  { name: "Verify", title: "Check every unit, every time.", line: "Eight checks run on each claim before a person sees it. Problems arrive listed, each with its reason.", apps: ["Evidence Verification", "Compliance and Auditing"] },
  { name: "Decide", title: "Accept or return, by name.", line: "An officer decides each line. Returned work goes round again with its reason. What was learned shapes the next plan.", apps: ["Government Procurement", "Approvals", "Command Centre", "Decision Rooms and Outcome Monitoring"] },
];

const C = 220, R = 204, r = 122, GAP = 1.6, N = STEPS.length;
const pt = (rad: number, deg: number) => { const a = (deg * Math.PI) / 180; return `${Math.round((C + rad * Math.cos(a)) * 10) / 10} ${Math.round((C + rad * Math.sin(a)) * 10) / 10}`; };
const seg = (k: number) => { const a0 = -90 + k * (360 / N) + GAP, a1 = -90 + (k + 1) * (360 / N) - GAP; return `M${pt(R, a0)} A${R} ${R} 0 0 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 0 0 ${pt(r, a0)} Z`; };
const mid = (k: number) => -90 + (k + 0.5) * (360 / N);

export function CkWheel() {
  const ref = useRef<HTMLDivElement>(null);
  const { step, go, hold } = useSteps(ref, N, 2600, { loop: false, first: 900 });
  const s = STEPS[step];
  return (
    <div ref={ref} className="ck-wheel" {...hold}>
      <div className="ck-wheel-fig">
        <svg viewBox="0 0 440 440" aria-hidden focusable="false">
          <circle className="ck-wheel-rim" cx={C} cy={C} r={R + 12} />
          <g className="ck-wheel-hand" style={{ rotate: `${mid(step) + 90}deg` }}>
            <path d={`M${C} ${C} V${C - r + 10}`} /><circle cx={C} cy={C - R - 12} r="5" />
          </g>
          {STEPS.map((x, k) => { const [tx, ty] = pt((R + r) / 2, mid(k)).split(" ").map(Number); return (
            <g key={x.name} className={`ck-seg${step === k ? " is-on" : ""}`} onMouseEnter={() => go(k)} onClick={() => go(k)}>
              <path d={seg(k)} />
              <text x={tx} y={ty - 6} textAnchor="middle" className="ck-seg-n">{`0${k + 1}`}</text>
              <text x={tx} y={ty + 14} textAnchor="middle">{x.name}</text>
            </g>
          ); })}
          {STEPS.map((x, k) => <path key={x.name} className="ck-wheel-arrow" d="M-5 -6 L6 0 L-5 6 Z" transform={`translate(${pt(R + 12, -90 + k * (360 / N))}) rotate(${k * (360 / N)})`} />)}
          <circle className="ck-wheel-hub" cx={C} cy={C} r="7" />
        </svg>
        <p className="ck-wheel-mid" aria-hidden><b>Chakra</b><span>and round again</span></p>
      </div>
      <div className="ck-wheel-panel">
        <div className="ck-wheel-tabs" role="group" aria-label="The steps of the wheel">
          {STEPS.map((x, k) => <button key={x.name} type="button" aria-pressed={step === k} onClick={() => go(k)}>{x.name}</button>)}
        </div>
        <div className="ck-wheel-text" key={step}>
          <p className="fx-h3">{s.title}</p>
          <p className="fx-p">{s.line}</p>
          <p className="ck-wheel-apps"><span>Done by</span>{s.apps.map((a) => <b key={a}>{a}</b>)}</p>
        </div>
      </div>
    </div>
  );
}
