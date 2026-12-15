"use client";

/* What a check catches: three small cases, each played through.

   A missing photograph, an amount that is not units times the rate, and
   one animal claimed twice. Each begins with the problem as submitted,
   is flagged, and ends resolved by the people involved. They play once
   when first seen and can be replayed. Without motion they rest on the
   resolved state. */

import { useEffect, useRef, useState } from "react";
import { Camera, Check, FileText, MapPin, RotateCcw, TriangleAlert } from "lucide-react";
import { useInView } from "../fx/useInView";
import { EVIDENCE, RATE, rupees } from "../story";

const STEPS = ["Submitted", "Flagged", "Resolved"];
const EV_ICON = [Camera, FileText, Camera, Camera, MapPin];
const CASES: { id: string; title: string; line: string; said: string[] }[] = [
  { id: "photo", title: "A missing photograph", line: "The contract requires five pieces of evidence, and the check names the absent one.",
    said: ["ABC-0924 arrives with four of its five pieces.", "The release photo is not on record, and the officer returns the claim with a note drafted by the agent.", "The operator adds the photo, and all five pieces are on record."] },
  { id: "amount", title: "A wrong amount", line: "The claimed amount must equal the number of units multiplied by the contract rate.",
    said: [`ABC-0927 claims ${rupees(1800)} for one unit.`, `One unit at ${rupees(RATE)} is ${rupees(RATE)}. The claim is ${rupees(1800 - RATE)} over, and the officer queries it.`, `The operator corrects the amount to ${rupees(RATE)}.`] },
  { id: "twice", title: "A duplicate claim", line: "A sterilisation can be claimed once for each animal.",
    said: ["Two claims arrive a fortnight apart.", "Both name SP-D-9T3HXA for the same procedure, and the second is returned.", "The operator withdraws ABC-0931 and the first claim stands."] },
];

function Stage({ id, p }: { id: string; p: number }) {
  if (id === "photo") return (
    <div className="pr-c-photo">
      {EVIDENCE.map((e, i) => { const I = EV_ICON[i], gap = i === 3; return (
        <span key={e} className={gap ? "is-gap" : undefined}><i>{gap && p < 2 ? (p === 1 ? <TriangleAlert size={16} aria-hidden /> : null) : <I size={16} aria-hidden />}</i><small>{e.replace(" photo", "").replace(" record", "").replace("Release location", "Place")}</small></span>
      ); })}
    </div>
  );
  if (id === "amount") return (
    <div className="pr-c-amount">
      <p><span>1 unit</span><i aria-hidden>×</i><span>{rupees(RATE)}</span><i aria-hidden>=</i><b>{rupees(RATE)}</b></p>
      <p className="is-claimed"><span>Claimed</span><b><s>{rupees(1800)}</s><em>{rupees(RATE)}</em></b><small>{rupees(1800 - RATE)} over the rate</small></p>
    </div>
  );
  return (
    <div className="pr-c-twice">
      <p><span className="sy-code">ABC-0923</span><b>SP-D-9T3HXA</b><small>2 Sep</small><i aria-hidden><Check size={12} strokeWidth={3} /></i></p>
      <p className="is-second"><span className="sy-code">ABC-0931</span><b>SP-D-9T3HXA</b><small>16 Sep</small><em>Withdrawn</em></p>
      <svg viewBox="0 0 20 60" aria-hidden focusable="false"><path d="M2 12h10v36H2" pathLength={1} /></svg>
    </div>
  );
}

export function PrCases() {
  const root = useRef<HTMLUListElement>(null);
  const seen = useInView(root, "0px 0px -20% 0px");
  const [phase, setPhase] = useState<number[]>([2, 2, 2]);
  const timers = useRef<number[]>([]);
  const began = useRef(false);

  const run = (i: number, lead = 0) => {
    setPhase((p) => p.map((v, k) => (k === i ? 0 : v)));
    [1, 2].forEach((ph) => timers.current.push(window.setTimeout(() => setPhase((p) => p.map((v, k) => (k === i ? ph : v))), lead + ph * 1700)));
  };
  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    CASES.forEach((_, i) => run(i, i * 700));
  }, [seen]);
  useEffect(() => { const t = timers.current; return () => t.forEach((id) => window.clearTimeout(id)); }, []);

  return (
    <ul ref={root} className={`sy-wrap pr-cases${seen ? " is-in" : ""}`}>
      {CASES.map((c, i) => (
        <li key={c.id} data-phase={phase[i]} style={{ ["--i" as string]: i }}>
          <div className={`pr-c-stage is-${c.id}`}>
            <Stage id={c.id} p={phase[i]} />
            <ol className="pr-c-steps" aria-hidden>{STEPS.map((s, k) => <li key={s} className={phase[i] >= k ? "is-on" : undefined}>{s}</li>)}</ol>
          </div>
          <h3 className="fx-h3">{c.title}</h3>
          <p className="pr-c-line">{c.line}</p>
          <p className="pr-c-said" aria-live="polite">{c.said[phase[i]]}</p>
          <button type="button" onClick={() => run(i)}><RotateCcw size={14} aria-hidden />Replay</button>
        </li>
      ))}
    </ul>
  );
}
