"use client";

/* Weekly bite reports for an area, against a line the programme sets.

   Nothing here forecasts anything. A week at or above the line is
   flagged for a person to look at, and that is all a flag means. The
   visitor chooses the area and moves the line; the flags follow. The
   stage shown is read from platforms.ts, so it changes when the product
   does. */

import { useRef, useState } from "react";
import { useInView } from "../fx/useInView";
import { STAGE_LABEL, platform } from "../platforms";

const APP = platform("drishti").apps.find((a) => a.name === "Surveillance and Early Warning");
const WEEKS = ["6 Jul", "13 Jul", "20 Jul", "27 Jul", "3 Aug", "10 Aug", "17 Aug", "24 Aug", "31 Aug", "7 Sep", "14 Sep", "21 Sep"];
const AREAS: { name: string; n: number[] }[] = [
  { name: "Market street", n: [2, 1, 3, 2, 2, 4, 3, 2, 5, 3, 6, 7] },
  { name: "Hospital quarter", n: [0, 1, 1, 0, 2, 1, 3, 1, 2, 4, 2, 3] },
  { name: "Tank road", n: [1, 0, 1, 2, 1, 1, 0, 2, 1, 1, 2, 1] },
];
const MAX = 8;
const r2 = (n: number) => Math.round(n * 100) / 100;

export function PhSignal() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const [area, setArea] = useState(0);
  const [line, setLine] = useState(5);
  const n = AREAS[area].n;
  const flagged = n.map((v, i) => (v >= line ? i : -1)).filter((i) => i >= 0);
  const avg = n.map((_, i) => { const w = n.slice(Math.max(0, i - 3), i + 1); return w.reduce((a, b) => a + b, 0) / w.length; });

  return (
    <div ref={root} className={`ph-sig${seen ? " is-in" : ""}`}>
      <div className="ph-sig-bar">
        <div className="ph-sig-tabs" role="group" aria-label="Area">
          {AREAS.map((a, i) => <button key={a.name} type="button" aria-pressed={area === i} onClick={() => setArea(i)}>{a.name}</button>)}
        </div>
        <span className="ph-sig-stage"><i aria-hidden />{APP ? STAGE_LABEL[APP.stage] : "In staging"}, demo data</span>
      </div>

      <div className="ph-sig-plot">
        <div className="ph-sig-y" aria-hidden>{[8, 6, 4, 2, 0].map((v) => <span key={v}>{v}</span>)}</div>
        <div className="ph-sig-area">
          <svg viewBox={`0 0 ${WEEKS.length * 10} ${MAX}`} preserveAspectRatio="none" role="img" aria-label={`Bite reports a week in ${AREAS[area].name}: ${n.join(", ")}. ${flagged.length} weeks at or above ${line}.`}>
            {[2, 4, 6].map((g) => <line key={g} className="ph-sig-grid" x1="0" x2={WEEKS.length * 10} y1={MAX - g} y2={MAX - g} />)}
            {n.map((v, i) => <rect key={i} className={`ph-sig-col${v >= line ? " is-flag" : ""}`} style={{ ["--i" as string]: i, ["--v" as string]: r2(v / MAX) }} x={i * 10 + 2.2} y="0" width="5.6" height={MAX} />)}
            <polyline className="ph-sig-avg" points={avg.map((v, i) => `${i * 10 + 5},${r2(MAX - v)}`).join(" ")} />
          </svg>
          <div className="ph-sig-line" style={{ bottom: `${(line / MAX) * 100}%` }} aria-hidden><span>Review line: {line} a week</span></div>
          <div className="ph-sig-flags" aria-hidden>{n.map((v, i) => <i key={i} className={v >= line ? "is-on" : undefined} style={{ left: `${((i * 10 + 5) / (WEEKS.length * 10)) * 100}%`, bottom: `${(v / MAX) * 100}%` }}>{v}</i>)}</div>
        </div>
        <div className="ph-sig-x" aria-hidden>{WEEKS.map((w, i) => <span key={w} className={i % 3 ? "is-thin" : undefined}>{w}</span>)}</div>
      </div>

      <div className="ph-sig-foot">
        <label className="ph-sig-range">
          <span>Set the review line</span>
          <input type="range" min={2} max={8} step={1} value={line} onChange={(e) => setLine(Number(e.target.value))} aria-valuetext={`${line} reports a week`} />
          <b>{line}</b>
        </label>
        <p aria-live="polite"><b>{flagged.length === 0 ? "No weeks flagged." : `${flagged.length} ${flagged.length === 1 ? "week" : "weeks"} flagged${flagged.length <= 3 ? `: ${flagged.map((i) => WEEKS[i]).join(", ")}` : ""}.`}</b> A flag opens a review. A person decides what it means.</p>
        <p className="ph-sig-key" aria-hidden><i className="is-col" />Reports a week<i className="is-avg" />Four-week average<i className="is-flag" />At or above the line</p>
      </div>
    </div>
  );
}
