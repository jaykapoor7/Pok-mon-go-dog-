"use client";

/* How restricted data is released, drawn on the ward.

   The records sit with the organisation that made them (the centre, in
   the middle of the painting). A request arrives from outside; the owner
   reviews it; an agreement is signed; and what leaves is an extract in
   which every exact point has become an area. Four stations along the
   top choose the moment; the first time it is seen it walks through them
   once. With reduced motion it rests on the last station. */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Check, FileText, Minus, X } from "lucide-react";
import { arc, at, lattice, ring } from "../geo";
import { Painting } from "../Painting";
import { dogs, manifest, thing } from "../fx/Scene";
import { useInView } from "../fx/useInView";

const W = manifest("ward");
const DOGS = dogs(W);
const DOT = ring(W, 1.7);
const GRID = lattice(W, DOGS, 12, [-9, -15]);
const AREAS = [...GRID.cells.values()].filter((a) => a.n > 0);
const OWNER = thing(W, "abc");
const POLY = (OWNER.poly ?? []).map((p) => p.join(",")).join(" ");
const HOME = [OWNER.at[0] + 40, OWNER.at[1] + 30];
const AWAY = [2140, 640];
const pts = (p: number[]) => ({ cx: Math.round(p[0] * 10) / 10, cy: Math.round(p[1] * 10) / 10 });

const STEPS = [
  { name: "Request", line: "A researcher names the question, the fields and the period." },
  { name: "Owner review", line: "The organisation that recorded the data approves, narrows or declines." },
  { name: "Agreement", line: "A data-sharing agreement is signed. Ethics approval is needed where people are involved." },
  { name: "Access", line: "A de-identified extract leaves, with its provenance and stated limits attached." },
];

export function RsAccess() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -30% 0px");
  const [step, setStep] = useState(3);
  const [auto, setAuto] = useState(false);
  const began = useRef(false);
  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setStep(0); setAuto(true);
  }, [seen]);
  useEffect(() => {
    if (!auto) return;
    if (step >= 3) { setAuto(false); return; }
    const id = window.setTimeout(() => setStep((s) => s + 1), 2600);
    return () => window.clearTimeout(id);
  }, [auto, step]);
  const pick = (i: number) => { setAuto(false); setStep(i); };
  return (
    <div ref={root} className={`rs-ac${seen ? " is-in" : ""}`} data-step={step}>
      <ol className="rs-ac-rail" style={{ "--at": step } as CSSProperties}>
        {STEPS.map((s, i) => (
          <li key={s.name} className={i < step ? "is-done" : i === step ? "is-on" : undefined}>
            <button type="button" aria-current={i === step ? "step" : undefined} onClick={() => pick(i)}>
              <i aria-hidden>{i < step ? <Check size={13} /> : i + 1}</i><b>{s.name}</b><span>{s.line}</span>
            </button>
          </li>
        ))}
      </ol>
      <div className="rs-ac-map">
        <div className="rs-ac-view"><div className="rs-ac-canvas" style={{ aspectRatio: `${W.w} / ${W.h}` }}>
          <Painting name="ward" sizes="(max-width: 960px) 190vw, 1320px" />
          <svg viewBox={`0 0 ${W.w} ${W.h}`} aria-hidden focusable="false">
            <polygon className="rs-ac-own" points={POLY} />
            <path className="rs-ac-in" pathLength={1} d={arc(AWAY, HOME, 0.2)} />
            <path className="rs-ac-out" pathLength={1} d={arc(HOME, AWAY, -0.12)} />
            <g className="rs-ac-areas">{AREAS.map((a) => <g key={a.key}><ellipse cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} /><text x={a.c[0]} y={a.c[1] + 11} textAnchor="middle">{a.n}</text></g>)}</g>
            <g className="rs-ac-dots">{DOGS.map((d, i) => <ellipse key={d.id} style={{ "--i": i } as CSSProperties} {...pts(d.base)} rx={DOT.rx * 1.5} ry={DOT.ry * 1.5} />)}</g>
            <ellipse className="rs-ac-ask" {...pts(AWAY)} rx="20" ry="12.4" />
          </svg>
          <div className="rs-ac-tags" aria-hidden>
            <span className="sy-tag is-id rs-ac-t-own" style={at(W, [OWNER.at[0] + 180, OWNER.at[1] + 20])}>The organisation that recorded it</span>
            <span className="sy-tag rs-ac-t-ask" style={at(W, [AWAY[0], AWAY[1] - 18])}>Research institution</span>
          </div>
        </div></div>
        <div className="rs-ac-card" aria-live="polite">
          {step === 0 ? <>
            <header><FileText size={15} aria-hidden /><b>Access request</b></header>
            <dl><div><dt>Question</dt><dd>Does the place of release predict whether a follow-up visit happens?</dd></div><div><dt>Fields</dt><dd>Procedure, month, area</dd></div><div><dt>Period</dt><dd>April to September 2026</dd></div></dl>
          </> : step === 1 ? <>
            <header><FileText size={15} aria-hidden /><b>The owner&apos;s decision</b></header>
            <ul className="rs-ac-dec"><li className="is-ok"><Check size={13} aria-hidden />Procedure, month and area</li><li className="is-cut"><Minus size={13} aria-hidden />Exact location, narrowed to area</li><li className="is-no"><X size={13} aria-hidden />Reporter details, never released</li></ul>
            <p>Junewell hosts these records. It cannot release them on its own.</p>
          </> : step === 2 ? <>
            <header><FileText size={15} aria-hidden /><b>Agreement</b></header>
            <ul className="rs-ac-dec"><li className="is-ok"><Check size={13} aria-hidden />Purpose stated and limited</li><li className="is-ok"><Check size={13} aria-hidden />Signed by owner and researcher</li><li className="is-ok"><Check size={13} aria-hidden />Ethics approval, where people are involved</li></ul>
          </> : <>
            <header><FileText size={15} aria-hidden /><b>De-identified extract</b></header>
            <dl><div><dt>Contains</dt><dd>{DOGS.length} records as {AREAS.length} areas</dd></div><div><dt>Attached</dt><dd>Provenance and stated limits</dd></div><div><dt>Left out</dt><dd>Exact locations, reporter details</dd></div></dl>
          </>}
          <small>Demo data</small>
        </div>
      </div>
    </div>
  );
}
