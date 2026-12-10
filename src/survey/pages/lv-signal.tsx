"use client";

/* Weekly reported cases by block, against the range each block would be
   expected to stay inside. One block climbs out of its range in the last
   five weeks; the map beside the chart shows where it is and which
   blocks border it. The counts and the range are invented to show the
   form of the figure. The models that would set a real expected range
   are research that has not been done. */

import { useRef, useState, type CSSProperties } from "react";
import { useInView } from "../fx/useInView";
import { StageMark } from "../PlatformBits";

const WEEKS = 20, TOP = 20, SPREAD = 2.8;
type Block = { id: string; d: string; c: [number, number]; mid: number; cases: number[] };
/* six blocks of one invented district, in a 300 by 224 frame */
const BLOCKS: Block[] = [
  { id: "A", d: "M12 34 L98 16 L92 60 L100 108 L56 100 L8 112 Z", c: [50, 70], mid: 3, cases: [2, 3, 1, 4, 3, 2, 3, 4, 2, 3, 2, 1, 3, 4, 3, 2, 3, 2, 4, 3] },
  { id: "B", d: "M98 16 L200 22 L210 62 L204 98 L184 104 L122 118 L100 108 L92 60 Z", c: [150, 66], mid: 4, cases: [4, 3, 5, 4, 2, 4, 5, 3, 4, 6, 4, 3, 5, 4, 3, 5, 4, 5, 6, 5] },
  { id: "C", d: "M184 104 L204 98 L250 110 L292 118 L282 204 L185 212 L196 158 Z", c: [240, 162], mid: 4, cases: [3, 4, 2, 5, 3, 4, 3, 5, 4, 3, 4, 5, 4, 6, 5, 7, 9, 12, 15, 19] },
  { id: "D", d: "M200 22 L288 40 L292 118 L250 110 L204 98 L210 62 Z", c: [250, 72], mid: 5, cases: [5, 6, 4, 5, 7, 5, 4, 6, 5, 4, 6, 5, 7, 5, 4, 6, 5, 6, 7, 6] },
  { id: "E", d: "M8 112 L56 100 L100 108 L122 118 L112 160 L120 208 L16 196 Z", c: [62, 158], mid: 2, cases: [1, 2, 2, 1, 3, 2, 1, 2, 3, 2, 1, 2, 2, 3, 1, 2, 2, 1, 2, 2] },
  { id: "F", d: "M122 118 L184 104 L196 158 L185 212 L120 208 L112 160 Z", c: [154, 162], mid: 3, cases: [3, 2, 4, 3, 3, 2, 4, 3, 2, 3, 4, 3, 2, 3, 4, 3, 3, 4, 4, 5] },
];
/* which blocks share a boundary with which */
const NEAR: Record<string, string[]> = { A: ["B", "E"], B: ["A", "C", "D", "E", "F"], C: ["B", "D", "F"], D: ["B", "C"], E: ["A", "B", "F"], F: ["B", "C", "E"] };
const OUTLINE = "M12 34 L98 16 L200 22 L288 40 L292 118 L282 204 L185 212 L120 208 L16 196 L8 112 Z";
const RIVER = "M-8 70 C40 64 74 94 108 128 S172 156 204 178 S262 200 306 186";

const r1 = (v: number) => Math.round(v * 10) / 10;
/* the expected range, drawn by hand: a slow seasonal middle, a fixed spread either side */
const mid = (b: Block, w: number) => b.mid + Math.sin(w / 3.2) * 0.8;
const lo = (b: Block, w: number) => Math.max(0, mid(b, w) - SPREAD);
const hi = (b: Block, w: number) => mid(b, w) + SPREAD;
const x = (w: number) => r1((w / (WEEKS - 1)) * 100);
const y = (v: number) => r1(100 - (v / TOP) * 100);
const line = (b: Block) => `M${b.cases.map((v, w) => `${x(w)} ${y(v)}`).join(" L")}`;
const FINE = Array.from({ length: (WEEKS - 1) * 2 + 1 }, (_, k) => k / 2);
const band = (b: Block) => `M${FINE.map((w) => `${x(w)} ${y(hi(b, w))}`).join(" L")} L${[...FINE].reverse().map((w) => `${x(w)} ${y(lo(b, w))}`).join(" L")} Z`;
const over = (b: Block) => b.cases.map((v, w) => v > hi(b, w));
const run = (b: Block) => { const o = over(b); let n = 0; for (let w = WEEKS - 1; w >= 0 && o[w]; w--) n++; return n; };
const TICKS = [0, 5, 10, 15, 20];

export function LvSignal() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [sel, setSel] = useState(2);
  const b = BLOCKS[sel], o = over(b), n = run(b), last = WEEKS - 1, at = WEEKS - n, first = at + 1;
  const range = `${Math.round(lo(b, last))} to ${Math.round(hi(b, last))}`;
  const hot = BLOCKS.filter((k) => run(k) > 0).map((k) => k.id);
  const near = hot.flatMap((h) => NEAR[h] ?? []).filter((k) => !hot.includes(k));
  return (
    <div ref={root} className={`lv-sg${seen ? " is-in" : ""}`}>
      <div className="lv-sg-top">
        <p><b>Weekly cases, Block {b.id}</b><span>Reported cases, weeks 1 to {WEEKS}</span></p>
        <span className="lv-demo">Demo data</span>
      </div>
      <div className="lv-sg-main">
        <div className="lv-sg-chart">
          <div className="lv-sg-plot" role="img" aria-label={`Block ${b.id}: ${b.cases[last]} reported cases in week ${WEEKS}, against an expected range of ${range}. ${n ? `Above the range since week ${first}.` : "Inside the range."}`}>
            <span className="lv-sg-y" aria-hidden>{TICKS.map((t) => <i key={t} style={{ top: `${y(t)}%` }}>{t}</i>)}</span>
            <span className="lv-sg-box">
              <svg key={b.id} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
                <path className="lv-sg-grid" d={TICKS.map((t) => `M0 ${y(t)}H100`).join("")} />
                <path className="lv-sg-band" d={band(b)} />
                {n ? <path className="lv-sg-mark" d={`M${x(at)} 0V100`} /> : null}
                <path className="lv-sg-line" d={line(b)} />
                {b.cases.map((v, w) => <path key={w} className={`lv-sg-dot${o[w] ? " is-over" : ""}`} d={`M${x(w)} ${y(v)}l0.001 0`} />)}
              </svg>
              <em className="lv-sg-lab is-band" style={{ left: "2%", top: `${y(hi(b, 1))}%` }}>Expected range</em>
              {n ? <em className="lv-sg-lab is-first" style={{ left: `${x(at)}%` }}>Week {first}: first above range</em> : null}
              {n ? <em className="lv-sg-lab is-over" style={{ right: "3%", top: `${y(b.cases[last])}%` }}>{b.cases[last]} cases, week {WEEKS}</em> : null}
            </span>
            <span />
            <span className="lv-sg-x" aria-hidden>{[1, 5, 10, 15, 20].map((t) => <i key={t} style={{ left: `${x(t - 1)}%` }}>{t}</i>)}</span>
          </div>
          <p className="lv-sg-unit" aria-hidden>Week</p>
          <p className="lv-sg-read" aria-live="polite">
            {n ? <><b>Block {b.id} has been above its expected range since week {first}.</b> {b.cases[last]} cases in week {WEEKS}, where {range} would be expected.</>
              : <><b>Block {b.id} is inside its expected range.</b> {b.cases[last]} cases in week {WEEKS}, where {range} would be expected.</>}
          </p>
        </div>
        <div className="lv-sg-side">
          <div className="lv-sg-list" role="group" aria-label="Choose a block">
            {BLOCKS.map((k, j) => { const up = run(k) > 0; return (
              <button key={k.id} type="button" aria-pressed={j === sel} onClick={() => setSel(j)} style={{ "--i": j } as CSSProperties}>
                <b>Block {k.id}</b>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false"><path className="lv-sg-band" d={band(k)} /><path className={`lv-sg-line${up ? " is-over" : ""}`} d={line(k)} /></svg>
                <span className={up ? "is-over" : undefined}>{k.cases[last]}<small>{up ? "Above" : "In range"}</small></span>
              </button>
            ); })}
          </div>
          <div className="lv-sg-inset">
            <svg className="lv-sg-map" viewBox="0 0 300 224" role="img" aria-label={`Map of the district's six blocks. ${hot.length ? `Block ${hot.join(", ")} is above its expected range. Bordering blocks: ${near.join(", ")}.` : "No block is above its expected range."} Block ${b.id} is selected.`}>
              <defs><pattern id="lv-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="6" stroke="#8a5a12" strokeWidth="1.2" opacity="0.5" /></pattern><clipPath id="lv-district"><path d={OUTLINE} /></clipPath></defs>
              {BLOCKS.map((k) => <path key={k.id} className={`lv-sg-area${hot.includes(k.id) ? " is-hot" : near.includes(k.id) ? " is-near" : ""}`} d={k.d} />)}
              <path className="lv-sg-river" clipPath="url(#lv-district)" d={RIVER} />
              {BLOCKS.map((k) => <path key={k.id} className="lv-sg-edge" d={k.d} />)}
              <path className="lv-sg-outline" d={OUTLINE} />
              <path className="lv-sg-sel" d={b.d} />
              {BLOCKS.map((k) => <text key={k.id} className={hot.includes(k.id) ? "is-hot" : undefined} x={k.c[0]} y={k.c[1] + 5} textAnchor="middle">{k.id}</text>)}
              <g className="lv-sg-scale"><path d="M12 218h40" /><text x="58" y="221">10 km</text></g>
            </svg>
            <ul className="lv-sg-mapkey" aria-hidden><li><i className="is-hot" />Above expected range</li><li><i className="is-near" />Bordering block</li><li><i className="is-sel" />Shown in chart</li></ul>
          </div>
        </div>
      </div>
      <p className="lv-sg-note"><StageMark stage="research" /><span>Research: surveillance models are not built yet. The expected range here is drawn by hand to show how a signal would be presented, with its range, never as an alarm on its own.</span></p>
    </div>
  );
}
