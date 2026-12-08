"use client";

/* The unknown stays unknown.

   A ward as round areas, each with the number of animals on record
   there. Nine areas were never surveyed. With the switch off, the
   picture is what most maps do: the gaps are filled from their
   neighbours and added to the total, and nothing tells you which are
   guesses. With it on, those areas are hatched, carry no number and
   leave the total. It arrives switched off and turns itself on once,
   so the difference is seen; under reduced motion it is simply on. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useInView } from "../fx/useInView";

const COLS = 7, ROWS = 5, DX = 100, DY = 52, RX = 45, RY = 27.5;
const W = COLS * DX + 56, H = (ROWS - 1) * DY + 2 * RY + 10;
const GAPS = new Set(["4,0", "5,0", "4,1", "5,1", "5,2", "0,3", "0,4", "1,4", "3,4"]);
type Cell = { k: string; x: number; y: number; n: number; gap: boolean; i: number };
const CELLS: Cell[] = [];
for (let j = 0; j < ROWS; j++) for (let i = 0; i < COLS; i++) {
  const k = `${i},${j}`;
  CELLS.push({ k, x: 50 + i * DX + (j & 1 ? DX / 2 : 0), y: RY + 5 + j * DY, n: 6 + ((i * 7 + j * 13 + i * j * 3) % 23), gap: GAPS.has(k), i: i + j });
}
/* what a map that fills its gaps would print: the mean of the surveyed neighbours */
for (const c of CELLS) if (c.gap) {
  const near = CELLS.filter((o) => !o.gap && Math.hypot(o.x - c.x, o.y - c.y) < DX * 1.2);
  c.n = Math.round(near.reduce((s, o) => s + o.n, 0) / Math.max(1, near.length));
}
const KNOWN = CELLS.filter((c) => !c.gap), TOTAL = KNOWN.reduce((s, c) => s + c.n, 0), GUESSED = CELLS.reduce((s, c) => s + c.n, 0);
const level = (n: number) => (n < 13 ? 1 : n < 21 ? 2 : 3);

export function DrUnknown() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -30% 0px");
  const [on, setOn] = useState(true);
  const began = useRef(false);
  useEffect(() => { if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setOn(false); }, []);
  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setTimeout(() => setOn(true), 1700);
    return () => window.clearTimeout(id);
  }, [seen]);

  return (
    <div ref={root} className={`dr-un${on ? " is-on" : ""}${seen ? " is-in" : ""}`}>
      <div className="dr-un-side">
        <p className="dr-un-total" aria-live="polite"><b key={on ? 1 : 0}>{on ? TOTAL : GUESSED}</b><span>animals on record</span></p>
        <p className="dr-un-say">{on
          ? <>Counted in <b>{KNOWN.length} areas</b>. The other <b>{GAPS.size}</b> were never surveyed, so they carry no figure and add nothing to the total.</>
          : <>Printed across <b>all {CELLS.length} areas</b>. {GAPS.size} of them were never surveyed. Can you tell which?</>}</p>
        <button type="button" className="dr-switch" aria-pressed={on} onClick={() => { began.current = true; setOn(!on); }}><span aria-hidden />Draw the unknown as unknown</button>
        <ul className="dr-un-key" aria-hidden>
          <li><i className="is-1" />Fewer</li><li><i className="is-3" />More on record</li><li className={on ? undefined : "is-off"}><i className="is-gap" />Not surveyed</li>
        </ul>
      </div>
      <div className="dr-un-map">
        <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={on ? `${KNOWN.length} surveyed areas with their counts. ${GAPS.size} areas are hatched as not surveyed and show no number.` : `All ${CELLS.length} areas show a number, including ${GAPS.size} that were never surveyed.`}>
          <defs><pattern id="dr-un-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="7" stroke="#141a35" strokeWidth="1.6" opacity="0.42" /></pattern></defs>
          {CELLS.map((c) => (
            <g key={c.k} className={`dr-un-c is-${level(c.n)}${c.gap ? " is-gap" : ""}`} style={{ "--i": c.i } as CSSProperties}>
              <ellipse cx={c.x} cy={c.y} rx={RX} ry={RY} />
              {c.gap ? <ellipse className="dr-un-h" cx={c.x} cy={c.y} rx={RX} ry={RY} fill="url(#dr-un-hatch)" /> : null}
              <text x={c.x} y={c.y + 5.5}>{c.n}</text>
            </g>
          ))}
        </svg>
        <p className="fx-cap"><span>One city zone, by area</span><span>Demo data</span></p>
      </div>
    </div>
  );
}
