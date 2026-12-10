"use client";

/* The life sciences hero: individual records over time, beside the
   areas they sit in. Each lane is one animal's record: the first dose,
   the visits that followed, when the booster fell due and whether it was
   given. Pointing at a lane (or moving to it with the keyboard) finds it
   on the map; pressing keeps it. Every value is invented for the page. */

import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useInView } from "../fx/useInView";
import { LS_AREAS } from "./ls-data";

const SPAN = 18;
type Rec = { id: string; area: number; dose: number; visits: number[]; booster?: number; event?: number; end: number; open: boolean; at: [number, number] };
const RECS: Rec[] = [
  { id: "R-0103", area: 0, dose: 0, visits: [1, 6, 15], booster: 12.4, end: 18, open: true, at: [44, 38] },
  { id: "R-0117", area: 0, dose: 0.5, visits: [2], end: 9, open: false, at: [78, 62] },
  { id: "R-0142", area: 1, dose: 1, visits: [3, 7], booster: 13, end: 18, open: true, at: [136, 34] },
  { id: "R-0168", area: 1, dose: 2, visits: [4], booster: 15.5, end: 18, open: true, at: [176, 56] },
  { id: "R-0201", area: 2, dose: 2.5, visits: [5, 9], event: 10.4, end: 11.4, open: false, at: [232, 48] },
  { id: "R-0233", area: 2, dose: 3, visits: [6], booster: 15, end: 18, open: true, at: [262, 80] },
  { id: "R-0267", area: 3, dose: 4, visits: [6, 11], booster: 16.6, end: 18, open: true, at: [40, 124] },
  { id: "R-0290", area: 3, dose: 5, visits: [8, 13], end: 18, open: true, at: [58, 170] },
  { id: "R-0311", area: 4, dose: 6, visits: [8, 13], end: 18, open: true, at: [128, 104] },
  { id: "R-0348", area: 4, dose: 7, visits: [10], end: 18, open: true, at: [176, 132] },
  { id: "R-0362", area: 5, dose: 8, visits: [9, 14], end: 18, open: true, at: [208, 152] },
  { id: "R-0390", area: 5, dose: 9, visits: [12], end: 16, open: false, at: [252, 182] },
];
const pc = (t: number) => `${Math.round((t / SPAN) * 1000) / 10}%`;
const mo = (t: number) => `month ${Math.round(t)}`;
function say(r: Rec) {
  const due = r.dose + 12;
  const parts = [`first dose in ${mo(r.dose)}`, `${r.visits.length} follow-up ${r.visits.length === 1 ? "visit" : "visits"}`];
  if (r.event != null) parts.push(`outcome event recorded in ${mo(r.event)}`);
  if (r.booster != null) parts.push(`booster given in ${mo(r.booster)}`);
  else if (due < r.end) parts.push(`booster due in ${mo(due)}, not recorded`);
  else if (due <= r.end) parts.push(`booster due in ${mo(due)}`);
  parts.push(r.open ? "still followed" : `last contact in ${mo(r.end)}`);
  return parts;
}

/* up and down arrows move between records, as well as Tab */
function step(e: KeyboardEvent<HTMLOListElement>) {
  if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
  const all = Array.from(e.currentTarget.querySelectorAll("button"));
  const k = all.indexOf(document.activeElement as HTMLButtonElement);
  if (k < 0) return;
  e.preventDefault();
  all[Math.min(all.length - 1, Math.max(0, k + (e.key === "ArrowDown" ? 1 : -1)))].focus();
}

export function LsFigure() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px");
  const [pin, setPin] = useState(4);
  const [hover, setHover] = useState<number | null>(null);
  const on = hover ?? pin;
  const r = RECS[on];
  return (
    <figure ref={root} className={`ls-fig${seen ? " is-in" : ""}`}>
      <figcaption className="ls-fig-top"><b>Twelve records, eighteen months</b><span className="ls-demo">Demo data</span></figcaption>
      <div className="ls-fig-body">
        <div className="ls-sw">
          <ol className="ls-sw-rows" aria-label="Records. Choose one to find it on the map." onKeyDown={step}>
            {RECS.map((x, k) => {
              const due = x.dose + 12;
              return (
                <li key={x.id} style={{ "--i": k } as CSSProperties}>
                  <button type="button" className={k === on ? "is-on" : undefined} aria-pressed={k === pin} aria-label={`${x.id}, Area ${LS_AREAS[x.area].name}: ${say(x).join(", ")}.`}
                    onMouseEnter={() => setHover(k)} onMouseLeave={() => setHover(null)} onFocus={() => setHover(k)} onBlur={() => setHover(null)} onClick={() => setPin(k)}>
                    <span className="ls-sw-id">{x.id}</span>
                    <span className="ls-sw-lane" aria-hidden>
                      <i className={`ls-sw-bar${x.open ? " is-open" : ""}`} style={{ left: pc(x.dose), width: pc(x.end - x.dose) }} />
                      {x.visits.map((v) => <i key={v} className="ls-m is-visit" style={{ left: pc(v) }} />)}
                      {due <= x.end ? <i className={`ls-m is-due${x.booster == null && due < x.end ? " is-missed" : ""}`} style={{ left: pc(due) }} /> : null}
                      {x.booster != null ? <i className="ls-m is-boost" style={{ left: pc(x.booster) }} /> : null}
                      {x.event != null ? <i className="ls-m is-event" style={{ left: pc(x.event) }} /> : null}
                      <i className="ls-m is-dose" style={{ left: pc(x.dose) }} />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="ls-sw-axis" aria-hidden>
            <span />
            <span className="ls-sw-ticks">{[0, 3, 6, 9, 12, 15, 18].map((t) => <i key={t} style={{ left: pc(t) }}>{t}</i>)}</span>
          </div>
          <p className="ls-sw-unit" aria-hidden>Months since the study began</p>
        </div>
        <div className="ls-map">
          <div className="ls-map-fig">
            <p className="ls-map-h">Study areas</p>
            <svg viewBox="0 0 300 220" role="img" aria-label={`Six study areas, A to F. ${r.id} is in Area ${LS_AREAS[r.area].name}.`}>
              {LS_AREAS.map((a, k) => <path key={a.name} className={`ls-map-area${k === r.area ? " is-on" : ""}`} d={a.d} />)}
              {LS_AREAS.map((a, k) => <text key={a.name} className={k === r.area ? "is-on" : undefined} x={a.c[0]} y={a.c[1] + 5} textAnchor="middle">{a.name}</text>)}
              {RECS.map((x, k) => <circle key={x.id} className={`ls-map-dot${k === on ? " is-on" : ""}`} cx={x.at[0]} cy={x.at[1]} r={k === on ? 6.5 : 3.6} />)}
              <circle className="ls-map-ring" cx={r.at[0]} cy={r.at[1]} r="13" />
              <g className="ls-map-scale"><path d="M14 212 h48" /><text x="68" y="215">5 km</text></g>
            </svg>
          </div>
          <div className="ls-read" aria-live="polite">
            <p><b className="sy-code">{r.id}</b><span>Area {LS_AREAS[r.area].name}</span></p>
            <ul>{say(r).map((s) => <li key={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</li>)}</ul>
          </div>
        </div>
      </div>
      <ul className="ls-key" aria-label="Legend">
        <li><i className="ls-m is-dose" />First dose</li>
        <li><i className="ls-m is-visit" />Follow-up visit</li>
        <li><i className="ls-m is-boost" />Booster given</li>
        <li><i className="ls-m is-due" />Booster due</li>
        <li><i className="ls-m is-due is-missed" />Due, not recorded</li>
        <li><i className="ls-m is-event" />Outcome event</li>
        <li><i className="ls-key-end" />Last contact</li>
      </ul>
    </figure>
  );
}
