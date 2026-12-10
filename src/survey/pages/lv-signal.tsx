"use client";

/* Weekly reported cases by block, against the range each block would be
   expected to stay inside. One block climbs out of its range in the last
   four weeks; the map beside the chart shows where it is and which
   blocks border it. The counts and the range are invented to show the
   form of the figure. The models that would set a real expected range
   are research that has not been done. */

import { useRef, useState, type CSSProperties } from "react";
import { useInView } from "../fx/useInView";
import { StageMark } from "../PlatformBits";

const WEEKS = 20, TOP = 20;
type Block = { id: string; d: string; c: [number, number]; mid: number; cases: number[] };
const BLOCKS: Block[] = [
  { id: "A", d: "M12 20 L98 12 L112 78 L96 128 L46 104 L10 82 Z", c: [58, 56], mid: 3, cases: [2, 3, 1, 4, 3, 2, 3, 4, 2, 3, 2, 1, 3, 4, 3, 2, 3, 2, 4, 3] },
  { id: "B", d: "M98 12 L196 20 L190 84 L112 78 Z", c: [150, 48], mid: 4, cases: [4, 3, 5, 4, 2, 4, 5, 3, 4, 6, 4, 3, 5, 4, 3, 5, 4, 5, 6, 5] },
  { id: "C", d: "M112 78 L190 84 L204 150 L132 166 L96 128 Z", c: [150, 122], mid: 4, cases: [3, 4, 2, 5, 3, 4, 3, 5, 4, 3, 4, 5, 4, 6, 5, 7, 9, 12, 15, 19] },
  { id: "D", d: "M196 20 L288 30 L284 118 L204 150 L190 84 Z", c: [238, 78], mid: 5, cases: [5, 6, 4, 5, 7, 5, 4, 6, 5, 4, 6, 5, 7, 5, 4, 6, 5, 6, 7, 6] },
  { id: "E", d: "M10 82 L46 104 L96 128 L132 166 L84 208 L14 190 Z", c: [58, 156], mid: 2, cases: [1, 2, 2, 1, 3, 2, 1, 2, 3, 2, 1, 2, 2, 3, 1, 2, 2, 1, 2, 2] },
  { id: "F", d: "M132 166 L204 150 L284 118 L290 200 L176 212 L84 208 Z", c: [214, 178], mid: 3, cases: [3, 2, 4, 3, 3, 2, 4, 3, 2, 3, 4, 3, 2, 3, 4, 3, 3, 4, 4, 5] },
];
const NEAR: Record<string, string[]> = { C: ["A", "B", "D", "E", "F"] };
const r1 = (v: number) => Math.round(v * 10) / 10;
/* the expected range: a slow seasonal middle, three cases either side */
const mid = (b: Block, w: number) => b.mid + Math.sin(w / 3.2) * 0.8;
const lo = (b: Block, w: number) => Math.max(0, Math.round(mid(b, w) - 3));
const hi = (b: Block, w: number) => Math.round(mid(b, w) + 3);
const x = (w: number) => r1((w / (WEEKS - 1)) * 100);
const y = (v: number) => r1(100 - (v / TOP) * 100);
const line = (b: Block) => `M${b.cases.map((v, w) => `${x(w)} ${y(v)}`).join(" L")}`;
const band = (b: Block) => `M${b.cases.map((_, w) => `${x(w)} ${y(hi(b, w))}`).join(" L")} L${b.cases.map((_, w) => `${x(WEEKS - 1 - w)} ${y(lo(b, WEEKS - 1 - w))}`).join(" L")} Z`;
const over = (b: Block) => b.cases.map((v, w) => v > hi(b, w));
const run = (b: Block) => { const o = over(b); let n = 0; for (let w = WEEKS - 1; w >= 0 && o[w]; w--) n++; return n; };

export function LvSignal() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [sel, setSel] = useState(2);
  const b = BLOCKS[sel], o = over(b), n = run(b), last = WEEKS - 1;
  const hot = BLOCKS.filter((k) => run(k) > 0).map((k) => k.id);
  const near = hot.flatMap((h) => NEAR[h] ?? []);
  return (
    <div ref={root} className={`lv-sg${seen ? " is-in" : ""}`}>
      <div className="lv-sg-top">
        <p><b>Reported cases per week, Block {b.id}</b><span>Weeks 1 to {WEEKS}</span></p>
        <span className="lv-demo">Demo data</span>
      </div>
      <div className="lv-sg-main">
        <div className="lv-sg-chart">
          <div className="lv-sg-plot" role="img" aria-label={`Block ${b.id}: ${b.cases[last]} reported cases in week ${WEEKS}, against an expected range of ${lo(b, last)} to ${hi(b, last)}. ${n ? `Above the range for the last ${n} weeks.` : "Inside the range."}`}>
            <span className="lv-sg-y" aria-hidden>{[0, 5, 10, 15, 20].map((t) => <i key={t} style={{ top: `${y(t)}%` }}>{t}</i>)}</span>
            <span className="lv-sg-box">
              <svg key={b.id} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
                <path className="lv-sg-grid" d={[0, 5, 10, 15, 20].map((t) => `M0 ${y(t)}H100`).join("")} />
                <path className="lv-sg-band" d={band(b)} />
                <path className="lv-sg-line" d={line(b)} />
                {b.cases.map((v, w) => <path key={w} className={`lv-sg-dot${o[w] ? " is-over" : ""}`} d={`M${x(w)} ${y(v)}l0.001 0`} />)}
              </svg>
              <em className="lv-sg-lab is-band" style={{ left: "2%", top: `${y(hi(b, 1)) - 1}%` }}>Expected range</em>
              {n ? <em className="lv-sg-lab is-over" style={{ right: "3%", top: `${y(b.cases[last])}%` }}>{b.cases[last]} cases, week {WEEKS}</em> : null}
            </span>
            <span />
            <span className="lv-sg-x" aria-hidden>{[1, 5, 10, 15, 20].map((t) => <i key={t} style={{ left: `${x(t - 1)}%` }}>{t}</i>)}</span>
          </div>
          <p className="lv-sg-unit" aria-hidden>Week</p>
          <p className="lv-sg-read" aria-live="polite">
            {n ? <><b>Block {b.id} is above its expected range</b> for {n} weeks running: {b.cases[last]} cases in week {WEEKS}, where {lo(b, last)} to {hi(b, last)} would be expected.</>
              : <><b>Block {b.id} is inside its expected range.</b> {b.cases[last]} cases in week {WEEKS}, where {lo(b, last)} to {hi(b, last)} would be expected.</>}
          </p>
        </div>
        <div className="lv-sg-side">
          <svg className="lv-sg-map" viewBox="0 0 300 224" role="img" aria-label={`Map of six blocks. ${hot.length ? `Block ${hot.join(", ")} is above its expected range; the blocks that border it are outlined.` : ""}`}>
            <defs><pattern id="lv-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="6" stroke="#925b09" strokeWidth="1.3" opacity="0.55" /></pattern></defs>
            {BLOCKS.map((k) => <path key={k.id} className={`lv-sg-area${hot.includes(k.id) ? " is-hot" : near.includes(k.id) ? " is-near" : ""}`} d={k.d} />)}
            <path className="lv-sg-sel" d={b.d} />
            {BLOCKS.map((k) => <text key={k.id} className={hot.includes(k.id) ? "is-hot" : undefined} x={k.c[0]} y={k.c[1] + 5} textAnchor="middle">{k.id}</text>)}
          </svg>
          <ul className="lv-sg-mapkey" aria-hidden><li><i className="is-hot" />Above expected range</li><li><i className="is-near" />Bordering block</li></ul>
          <div className="lv-sg-list" role="group" aria-label="Choose a block">
            {BLOCKS.map((k, j) => { const up = run(k) > 0; return (
              <button key={k.id} type="button" aria-pressed={j === sel} onClick={() => setSel(j)} style={{ "--i": j } as CSSProperties}>
                <b>Block {k.id}</b>
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false"><path className="lv-sg-band" d={band(k)} /><path className={`lv-sg-line${up ? " is-over" : ""}`} d={line(k)} /></svg>
                <span className={up ? "is-over" : undefined}>{k.cases[last]}<small>{up ? "Above" : "In range"}</small></span>
              </button>
            ); })}
          </div>
        </div>
      </div>
      <p className="lv-sg-note"><StageMark stage="research" /><span>Research: surveillance models are not built yet. The expected range here is drawn by hand to show how a signal would be presented, with its range, never as an alarm on its own.</span></p>
    </div>
  );
}
