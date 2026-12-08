"use client";

/* A trend, drawn two ways. "Records" is what exists: a count of records
   on file by month, solid. "Estimate" is how a population estimate would
   be reported once the method is validated: a range that narrows as more
   areas are surveyed, hatched, and marked as research. */

import { useRef, useState } from "react";
import { useInView } from "../fx/useInView";
import { BY_MONTH, MONTHS, MONTH_NAMES, UNSURVEYED } from "./rs-data";

const W = 620, H = 360, L = 44, R = 18, T = 26, B = 40;
/* two scales: the count fills the frame on its own; the estimate needs more room above it */
const TOP_R = Math.ceil(BY_MONTH[5] / 25) * 25, TOP = Math.ceil((BY_MONTH[5] * 2.3) / 60) * 60;
const x = (i: number) => Math.round(L + ((W - L - R) * (i + 0.5)) / 6);
const y = (v: number) => Math.round((T + (H - T - B) * (1 - v / TOP)) * 10) / 10;
const yr = (v: number) => Math.round((T + (H - T - B) * (1 - v / TOP_R)) * 10) / 10;
const MID = BY_MONTH.map((_, i) => Math.round(BY_MONTH[5] * (1.5 + i * 0.012)));
const SPREAD = [0.46, 0.4, 0.33, 0.28, 0.23, 0.19];
const LO = MID.map((m, i) => Math.max(BY_MONTH[i], Math.round(m * (1 - SPREAD[i]))));
const HI = MID.map((m, i) => Math.round(m * (1 + SPREAD[i])));
const BAND = `M${HI.map((v, i) => `${x(i)} ${y(v)}`).join(" L")} L${[...LO].reverse().map((v, i) => `${x(5 - i)} ${y(v)}`).join(" L")} Z`;
const LINE = `M${MID.map((v, i) => `${x(i)} ${y(v)}`).join(" L")}`;
const TICKS = [0, 0.25, 0.5, 0.75, 1];
const BW = 46;

export function RsChart() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [mode, setMode] = useState<"records" | "estimate">("records");
  const [m, setM] = useState(5);
  return (
    <div ref={root} className={`rs-ch${seen ? " is-in" : ""}`} data-mode={mode}>
      <div className="rs-ch-top">
        <div className="rs-seg" role="group" aria-label="What the chart shows">
          <button type="button" aria-pressed={mode === "records"} onClick={() => setMode("records")}>Count of records</button>
          <button type="button" aria-pressed={mode === "estimate"} onClick={() => setMode("estimate")}>Estimate<small>Research</small></button>
        </div>
        <span className="rs-ch-demo">Demo data</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={mode === "records" ? `Records on file by month, rising from ${BY_MONTH[0]} in April to ${BY_MONTH[5]} in September.` : `An illustration of a population estimate as a range, from ${LO[0]} to ${HI[0]} in April narrowing to ${LO[5]} to ${HI[5]} in September. Not available today.`}>
        <defs>
          <pattern id="rs-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><rect width="7" height="7" fill="rgba(36,87,206,0.07)" /><line x1="0" y1="0" x2="0" y2="7" stroke="rgba(36,87,206,0.42)" strokeWidth="1.4" /></pattern>
        </defs>
        {TICKS.map((t) => <g key={t} className="rs-ch-tick"><line x1={L} x2={W - R} y1={y(t * TOP)} y2={y(t * TOP)} /><text className="is-r" x={L - 8} y={y(t * TOP) + 4} textAnchor="end">{t * TOP_R}</text><text className="is-e" x={L - 8} y={y(t * TOP) + 4} textAnchor="end">{t * TOP}</text></g>)}
        <g className="rs-ch-est" aria-hidden>
          <path className="rs-ch-band" d={BAND} />
          <path className="rs-ch-mid" d={LINE} />
          {MID.map((v, i) => <g key={i} className={i === m ? "is-on" : undefined}><line className="rs-ch-whisk" x1={x(i)} x2={x(i)} y1={y(HI[i])} y2={y(LO[i])} /><circle cx={x(i)} cy={y(v)} r="4" /></g>)}
          <text className="rs-ch-stamp" x={x(1) - 26} y={y(HI[0]) - 14}>Research. Not available today.</text>
        </g>
        <g className="rs-ch-bars" aria-hidden>
          <g className="rs-ch-squash" style={{ transformOrigin: `0 ${y(0)}px`, ["--k" as string]: Math.round((TOP_R / TOP) * 1000) / 1000 }}>
            {BY_MONTH.map((v, i) => <rect key={i} className={i === m ? "is-on" : undefined} x={x(i) - BW / 2} y={yr(v)} width={BW} height={Math.round((yr(0) - yr(v)) * 10) / 10} style={{ ["--i" as string]: i }} />)}
          </g>
          {BY_MONTH.map((v, i) => <text key={i} className={i === m ? "is-on" : undefined} x={x(i)} y={yr(v) - 8} textAnchor="middle" style={{ ["--dy" as string]: `${Math.round(y(v) - yr(v))}px` }}>{v}</text>)}
        </g>
        <line className="rs-ch-base" x1={L} x2={W - R} y1={y(0)} y2={y(0)} />
      </svg>
      <div className="rs-ch-months" role="group" aria-label="Month">
        {MONTHS.map((n, i) => <button key={n} type="button" aria-pressed={i === m} aria-label={MONTH_NAMES[i]} onClick={() => setM(i)} onMouseEnter={() => setM(i)}>{n}</button>)}
      </div>
      <p className="rs-ch-read" aria-live="polite">
        {mode === "records"
          ? <><b>{BY_MONTH[m]} records</b> on file by the end of {MONTH_NAMES[m]}. Each one opens to its source. {UNSURVEYED.length} areas were not surveyed and are not counted as zero.</>
          : <><b>{LO[m]} to {HI[m]} animals</b> is how an estimate for {MONTH_NAMES[m]} would read: a range with its method, never one confident number. Junewell does not publish estimates today.</>}
      </p>
    </div>
  );
}
