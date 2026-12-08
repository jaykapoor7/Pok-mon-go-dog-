"use client";

/* The research workspace, as it is being designed: a question, the
   method that answers it, and a result that states its uncertainty.

   The three cells run in order when the panel arrives, and again on
   "Run again". The interval can be widened or narrowed, and the
   whiskers and the sentence move with it. The figures are demonstration
   data chosen to agree with the trend chart above (Ward 12). */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Play } from "lucide-react";
import { FxWindow } from "../fx/parts";
import { useInView } from "../fx/useInView";

const LEVELS = [
  { id: 50, before: [28, 34], after: [55, 62], diff: [22, 31] },
  { id: 90, before: [24, 39], after: [49, 66], diff: [15, 38] },
  { id: 95, before: [22, 41], after: [47, 68], diff: [12, 41] },
] as const;
const BEFORE = 31, AFTER = 58;
const W = 520, X0 = 96, XS = (W - X0 - 24) / 80;
const x = (v: number) => Math.round((X0 + v * XS) * 10) / 10;

export function DrResearch() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const [step, setStep] = useState(3);
  const [lv, setLv] = useState(1);
  const began = useRef(false);
  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setStep(0);
  }, [seen]);
  useEffect(() => {
    if (step >= 3) return;
    const id = window.setTimeout(() => setStep(step + 1), step === 0 ? 500 : 1100);
    return () => window.clearTimeout(id);
  }, [step]);
  const L = LEVELS[lv];
  const rows: [string, string, number, readonly [number, number]][] = [["Before", "Oct to Feb", BEFORE, L.before], ["After", "Apr to Sep", AFTER, L.after]];

  return (
    <div ref={root} className="dr-rs" data-step={step}>
      <FxWindow dark title="Research workspace" tag="In development">
        <div className={`dr-rs-cell${step >= 1 ? " is-in" : ""}`}>
          <p className="dr-rs-k">Question</p>
          <p className="dr-rs-q">Did the March vaccination round raise coverage in Ward 12?</p>
        </div>
        <div className={`dr-rs-cell${step >= 2 ? " is-in" : ""}`}>
          <p className="dr-rs-k">Method</p>
          <ul className="dr-rs-m">
            <li><b>Compare</b>Coverage among recorded animals, before and after the round</li>
            <li><b>Include</b>12 areas surveyed in both periods</li>
            <li><b>Exclude</b>4 areas not surveyed before March</li>
            <li><b>Interval</b>Resampled over areas, 2,000 draws</li>
          </ul>
        </div>
        <div className={`dr-rs-cell is-result${step >= 3 ? " is-in" : ""}`}>
          <div className="dr-rs-head">
            <p className="dr-rs-k">Result</p>
            <div className="dr-seg is-night" role="group" aria-label="Interval">
              {LEVELS.map((l, i) => <button key={l.id} type="button" aria-pressed={lv === i} onClick={() => setLv(i)}>{l.id}%</button>)}
            </div>
          </div>
          <svg className="dr-rs-svg" viewBox={`0 0 ${W} 128`} aria-hidden focusable="false">
            {[0, 20, 40, 60, 80].map((v) => <g key={v} className="dr-rs-grid"><line x1={x(v)} x2={x(v)} y1="8" y2="96" /><text x={x(v)} y="116">{v}%</text></g>)}
            {rows.map(([name, when, v, iv], i) => (
              <g key={name} className={`dr-rs-row${i ? " is-after" : ""}`} style={{ "--i": i } as CSSProperties}>
                <text className="dr-rs-name" x="0" y={30 + i * 44}>{name}</text><text className="dr-rs-when" x="0" y={45 + i * 44}>{when}</text>
                <line className="dr-rs-whisk" x1={x(iv[0])} x2={x(iv[1])} y1={32 + i * 44} y2={32 + i * 44} />
                <line className="dr-rs-cap" x1={x(iv[0])} x2={x(iv[0])} y1={25 + i * 44} y2={39 + i * 44} /><line className="dr-rs-cap" x1={x(iv[1])} x2={x(iv[1])} y1={25 + i * 44} y2={39 + i * 44} />
                <circle cx={x(v)} cy={32 + i * 44} r="6.5" />
                <text className="dr-rs-val" x={x(iv[1]) + 10} y={36 + i * 44}>{v}%</text>
              </g>
            ))}
          </svg>
          <p className="dr-rs-say" aria-live="polite">Coverage among recorded animals rose by <b>{AFTER - BEFORE} points</b>, {L.id}% interval <b>{L.diff[0]} to {L.diff[1]}</b>. Recorded animals are not the whole population, so this says nothing about animals never recorded.</p>
        </div>
        <div className="dr-rs-foot">
          <span>Ward 12 programme records, as of 30 Sep 2026. Demo data.</span>
          <button type="button" onClick={() => setStep(0)}><Play size={12} aria-hidden />Run again</button>
        </div>
      </FxWindow>
    </div>
  );
}
