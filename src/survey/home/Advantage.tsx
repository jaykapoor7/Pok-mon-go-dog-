"use client";

/* ════════════════════════════════════════════════════════════════════
   Section 04, our data and scientific advantage: intelligence grounded in
   the real world.

   The advantage is a loop, so it is drawn as one: five stations on a
   ring, from access to data through records, models and use in the field
   back to more evidence. The reader steps round it; nothing turns by
   itself. Under it, the commercial chain in one line and the four
   conditions that make the data usable: permission, provenance, quality
   and validation.

   The dataset figure is founder-reported and includes imported records,
   and it says so.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useState, type CSSProperties } from "react";
import "./advantage.css";

const LOOP = [
  { h: "Access to real-world data", by: "Deployments and partnerships", p: "Municipal programmes, field organisations, veterinary institutions and research partners record their work in Junewell, under agreements that say who owns each record and how it may be used." },
  { h: "Connected longitudinal records", by: "Sangam", p: "Records from registers, spreadsheets, phones and laboratories are resolved to the same animals, places and events, so each one builds a history over months and years instead of a single row." },
  { h: "Model development and evaluation", by: "Drishti and Kaju", p: "Statistical, spatial and machine-learning models are built and evaluated on those histories, with their method, assumptions and error published beside every result." },
  { h: "Application and validation in the field", by: "Chakra", p: "Model outputs become assigned work: where to vaccinate, which animal to check, which claim to verify. What the field team finds is recorded against the prediction." },
  { h: "Evidence that improves the next answer", by: "The record", p: "Every confirmed visit, correction and outcome is new labelled data. The next model is trained on more, and better, evidence than the last." },
];

const TRUST = [
  { h: "Permission", p: "Data stays the property of the institution that collected it. Each use outside that institution needs its consent and a stated purpose." },
  { h: "Provenance", p: "Every value keeps its source, the person or system that recorded it, and every change since." },
  { h: "Quality", p: "Records carry their precision: an exact point, a locality or a city. Analyses state which records they could use and why." },
  { h: "Validation", p: "Models are evaluated before use and re-checked against what the field later confirms. Results on simulated data are labelled as such." },
];

const C = 300, RAD = 210;
const at = (i: number) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / LOOP.length; return [C + RAD * Math.cos(a), C + RAD * Math.sin(a)] as const; };

export function Advantage() {
  const [on, setOn] = useState(0);
  const arc = (i: number) => {
    const a0 = -Math.PI / 2 + (i * 2 * Math.PI) / LOOP.length + 0.2, a1 = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / LOOP.length - 0.2;
    return `M${C + RAD * Math.cos(a0)},${C + RAD * Math.sin(a0)} A${RAD},${RAD} 0 0 1 ${C + RAD * Math.cos(a1)},${C + RAD * Math.sin(a1)}`;
  };
  return (
    <section className="av" id="advantage" data-sy-sheet="" data-sy-name="Data and science" aria-labelledby="av-h">
      <div className="sy-wrap">
        <div className="av-head">
          <h2 id="av-h" className="fx-h2">Intelligence grounded in the real world</h2>
          <p className="fx-p">Our software is how institutions run their programmes. The records those programmes create, connected over time and used with permission, are the data network our scientific and commercial intelligence is built on.</p>
        </div>

        <div className="av-loop">
          <ol className="av-steps">
            {LOOP.map((s, i) => (
              <li key={s.h} className={on === i ? "is-on" : undefined}>
                <button type="button" aria-pressed={on === i} onClick={() => setOn(i)} onMouseEnter={() => setOn(i)}>
                  <span className="av-n">{i + 1}</span>
                  <span className="av-step-h">{s.h}</span>
                  <span className="av-by">{s.by}</span>
                </button>
                <p className="av-p" hidden={on !== i}>{s.p}</p>
              </li>
            ))}
          </ol>
          <div className="av-ring" aria-hidden>
            <svg viewBox="0 0 600 600">
              <circle cx={C} cy={C} r={RAD} className="av-track" />
              {LOOP.map((_, i) => <path key={i} d={arc(i)} className={`av-arc${i === on ? " is-on" : ""}`} markerEnd="url(#av-head)" />)}
              <defs><marker id="av-head" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,1 L9,5 L0,9" fill="none" stroke="context-stroke" strokeWidth="1.6" /></marker></defs>
              {LOOP.map((s, i) => { const [x, y] = at(i); return (
                <g key={s.h} className={`av-node${i === on ? " is-on" : ""}`} style={{ "--x": `${x}px`, "--y": `${y}px` } as CSSProperties}>
                  <circle cx={x} cy={y} r={i === on ? 30 : 22} />
                  <text x={x} y={y + 7}>{i + 1}</text>
                </g>
              ); })}
            </svg>
            <div className="av-core">
              <b>{LOOP[on].by}</b>
              <span>{LOOP[on].h}</span>
            </div>
          </div>
        </div>

        <div className="av-chain">
          <p className="av-chain-line">
            <span><b>Institutional software</b>is how we enter: governments and field organisations pay to run their programmes.</span>
            <ArrowRight size={20} aria-hidden />
            <span><b>Longitudinal data</b>accumulates with every programme, under each owner&apos;s permission.</span>
            <ArrowRight size={20} aria-hidden />
            <span><b>Scientific and commercial intelligence</b>for researchers, veterinary pharmaceutical companies and public health agencies.</span>
          </p>
          <p className="av-scale"><b>About 30,000</b> animal records across <b>28 cities</b> in the historical dataset, including imported records. Founder-reported.</p>
        </div>

        <ul className="av-trust" aria-label="What makes the data usable">
          {TRUST.map((t) => <li key={t.h}><h3>{t.h}</h3><p>{t.p}</p></li>)}
        </ul>
        <Link className="sy-link av-more" href="/data-governance">Data governance<ArrowRight size={15} aria-hidden /></Link>
      </div>
    </section>
  );
}
