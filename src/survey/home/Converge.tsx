"use client";

/* ════════════════════════════════════════════════════════════════════
   The end of section 02: the scattered parts of the record (a clinic
   register, a laboratory sheet, a census table, a field survey, a
   hospital file, a vaccination log) drift together as the page scrolls
   and settle on a ring, each tied to one shared record at the centre.
   With reduced motion the finished, connected state is shown.
   ════════════════════════════════════════════════════════════════════ */

import { useRef, type CSSProperties, type ReactNode } from "react";
import { useProgress } from "../useProgress";

const Rows = ({ n = 4, w = [92, 70, 84, 60] }: { n?: number; w?: number[] }) => <span className="cv-rows">{Array.from({ length: n }, (_, i) => <i key={i} style={{ width: `${w[i % w.length]}%` }} />)}</span>;

const PARTS: { t: string; x: number; y: number; r: number; body: ReactNode }[] = [
  { t: "Clinic register", x: -36, y: -40, r: -7, body: <span className="cv-table">{Array.from({ length: 12 }, (_, i) => <i key={i} />)}</span> },
  { t: "Laboratory results", x: 34, y: -44, r: 6, body: <span className="cv-bars">{[40, 72, 28, 88, 54, 66].map((h, i) => <i key={i} style={{ height: `${h}%` }} />)}</span> },
  { t: "Livestock census", x: -40, y: -6, r: 4, body: <span className="cv-table is-wide">{Array.from({ length: 9 }, (_, i) => <i key={i} />)}</span> },
  { t: "Field survey", x: 40, y: -8, r: -5, body: <span className="cv-dots">{[[22, 30], [40, 62], [64, 40], [78, 70], [50, 22], [30, 76]].map(([l, t], i) => <i key={i} style={{ left: `${l}%`, top: `${t}%` }} />)}</span> },
  { t: "Hospital records", x: -26, y: 22, r: 8, body: <Rows /> },
  { t: "Vaccination log", x: 28, y: 24, r: -8, body: <span className="cv-ticks">{Array.from({ length: 9 }, (_, i) => <i key={i} className={i % 3 === 1 ? "is-gap" : undefined} />)}</span> },
];

export function Converge() {
  const root = useRef<HTMLDivElement>(null);
  useProgress(root, { lead: 0 });
  return (
    <div ref={root} className="cv">
      <div className="cv-pin">
        <div className="cv-parts" aria-hidden>
          {PARTS.map((p, i) => {
            const a = (i / PARTS.length) * Math.PI * 2 - Math.PI / 2;
            return (
            <div key={p.t} className="cv-part" style={{ "--x": `${p.x}vw`, "--y": `${p.y}svh`, "--r": `${p.r}deg`, "--ex": `${(Math.cos(a) * 112).toFixed(1)}px`, "--ey": `${(Math.sin(a) * 112).toFixed(1)}px` } as CSSProperties}>
              <b>{p.t}</b>
              {p.body}
            </div>
            );
          })}
          <svg className="cv-ties" viewBox="-130 -130 260 260" width="260" height="260">
            {PARTS.map((_, i) => { const a = (i / PARTS.length) * Math.PI * 2 - Math.PI / 2; return <line key={i} x1="0" y1="0" x2={(Math.cos(a) * 112).toFixed(1)} y2={(Math.sin(a) * 112).toFixed(1)} pathLength={1} />; })}
            <circle r="112" pathLength={1} />
          </svg>
          <span className="cv-one" />
        </div>
        <p className="cv-line">Understanding life requires connecting the information that describes it.</p>
      </div>
    </div>
  );
}
