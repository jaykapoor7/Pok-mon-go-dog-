"use client";

/* Sangam's opening picture: a confluence.

   Four sources that already exist (an operator's spreadsheet, a
   photograph from the field, a line in a hospital register, a claim
   sheet) run across the painted tank as four drawn streams and meet at
   the one animal they are all about. Each arrival fills one part of
   that animal's record, and the record says which source filled it.

   It loops gently and can be paused. Choosing a source stops the loop
   and shows what that source contributed. The first paint, and the
   picture under reduced motion, is the finished record. */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Pause, Play } from "lucide-react";
import { at } from "../geo";
import { Painting } from "../Painting";
import { manifest, thing } from "../fx/Scene";
import { useInView } from "../fx/useInView";
import { CHECKS, CLAIMS, RATE, rupees } from "../story";

const M = manifest("tank");
const DOG = thing(M, "d-bund-1").base;
const CLAIM = CLAIMS[1];
const END = `${DOG[0]} ${DOG[1] - 4}`;

type Src = { id: string; name: string; p: [number, number]; d: string; k: string; v: string; tone?: "warn"; doc: ReactNode };
const SOURCES: Src[] = [
  { id: "sheet", name: "Operator spreadsheet", p: [262, 236], d: `M262 236 C 500 300, 760 540, ${END}`, k: "Animal", v: "Dog, male, adult. Sterilised 1 Sep",
    doc: <span className="sg-doc-sheet"><i>A</i><i>B</i><i>C</i><b>{CLAIM.animal}</b><b>M</b><b>1 Sep</b></span> },
  { id: "photo", name: "Field photograph", p: [800, 196], d: `M800 196 C 800 400, 910 620, ${END}`, k: "Last seen", v: "Tank bund, 3 Sep, 6:58 am",
    doc: <span className="sg-doc-photo"><span className="sg-doc-thumb"><Painting name="tank" sizes="420px" scale={false} /></span><span><b>6:58 am</b><small>Place and time, from the phone</small></span></span> },
  { id: "register", name: "Hospital register", p: [1296, 392], d: `M1296 392 C 1200 540, 1100 700, ${END}`, k: "Bite report", v: "30 Aug. A coordinator confirms", tone: "warn",
    doc: <span className="sg-doc-reg"><em>30/8 &nbsp;dog bite, nr tank</em><em>day 0 dose given</em></span> },
  { id: "claim", name: "Claim sheet", p: [176, 566], d: `M176 566 C 420 500, 840 640, ${END}`, k: "Claim", v: `${CLAIM.ref}, ${rupees(RATE)}. ${CHECKS.length} of ${CHECKS.length} checks`,
    doc: <span className="sg-doc-claim"><b>{CLAIM.ref}</b><span>Sterilisation × 1</span><span>{rupees(RATE)}</span></span> },
];
/* how long each beat of the loop lasts: four arrivals, a rest on the finished record, a clearing */
const BEAT = [1500, 1500, 1500, 1500, 4600, 800];

export function SgConfluence() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px");
  const [t, setT] = useState(4);
  const [run, setRun] = useState(false);
  const [sel, setSel] = useState<number | null>(null);
  const began = useRef(false), first = useRef(true);

  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) setRun(true);
  }, [seen]);
  useEffect(() => {
    if (!run) return;
    const id = window.setTimeout(() => { first.current = false; setT((x) => (x + 1) % BEAT.length); }, first.current ? 1700 : BEAT[t]);
    return () => window.clearTimeout(id);
  }, [run, t]);

  const filled = sel !== null ? 4 : t === 5 ? 0 : Math.min(4, t === 4 ? 4 : t);
  const live = sel !== null ? -1 : run && t < 4 ? t : -1;
  const pick = (i: number) => { setRun(false); setT(4); setSel(sel === i ? null : i); };

  return (
    <div ref={root} className={`sg-cf${seen ? " is-in" : ""}${run ? " is-run" : ""}`}>
      <div className="sg-cf-box" style={{ aspectRatio: `${M.w} / ${M.h}` }}>
        <Painting name="tank" eager sizes="(max-width: 960px) 110vw, 62vw" />
        <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
          {SOURCES.map((s, i) => (
            <g key={s.id} className={`sg-cf-stream${live === i ? " is-live" : ""}${sel === i ? " is-sel" : ""}${i < filled ? " is-done" : ""}`} style={{ "--i": i } as CSSProperties}>
              <path className="sg-cf-bed" d={s.d} />
              <path className="sg-cf-flow" d={s.d} pathLength={1} />
              <path className="sg-cf-pulse" d={s.d} pathLength={1} />
              <circle cx={s.p[0]} cy={s.p[1]} r="9" />
            </g>
          ))}
          <path className="sg-cf-tie" d={`M${DOG[0]} ${DOG[1]} L${DOG[0] - 110} ${DOG[1] + 34}`} />
          <ellipse className="sg-cf-ring" cx={DOG[0]} cy={DOG[1]} rx="40" ry="24.8" />
          <ellipse className={`sg-cf-ring is-core${live >= 0 ? " is-live" : ""}`} cx={DOG[0]} cy={DOG[1]} rx="15" ry="9.3" />
        </svg>
        <button type="button" className="sg-cf-play" onClick={() => { setSel(null); setRun(!run); }} aria-label={run ? "Pause the animation" : "Play the animation"}>{run ? <Pause size={13} aria-hidden /> : <Play size={13} aria-hidden />}</button>
      </div>
      <div className="sg-cf-docs" style={{ aspectRatio: `${M.w} / ${M.h}` }} role="group" aria-label="Sources. Choose one to see what it adds to the record.">
        {SOURCES.map((s, i) => (
          <button key={s.id} type="button" className={`sg-doc is-${s.id}${live === i ? " is-live" : ""}`} style={at(M, s.p)} aria-pressed={sel === i} onClick={() => pick(i)}>
            <span className="sg-doc-h">{s.name}</span>
            {s.doc}
          </button>
        ))}
      </div>

      <article className="sy-card sg-rec" aria-label="The record these sources make">
        <header><b className="sy-code">{CLAIM.animal}</b><span className="sg-rec-live"><i aria-hidden />One record</span></header>
        <dl>
          {SOURCES.map((s, i) => (
            <div key={s.id} className={`${i < filled ? "is-in" : ""}${sel === i ? " is-sel" : ""}`}>
              <dt>{s.k}</dt>
              <dd><span className={s.tone ? `is-${s.tone}` : undefined}>{s.v}</span><small><i className={`is-${s.id}`} aria-hidden />{s.name}</small></dd>
            </div>
          ))}
        </dl>
        <p className="sg-rec-foot"><span><b>{filled}</b> of {SOURCES.length} sources joined</span><em>Demo data</em></p>
      </article>
    </div>
  );
}
