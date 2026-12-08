"use client";

/* The architecture, to point at. Four platforms stand on six layers.
   Choose a platform and the layers it leans on light up, with one
   sentence on why; choose a layer and it says what of it runs today.
   Stage is a dot on each layer, read from the same list the old page
   kept: four layers run today, two are in development. */

import { useState, type CSSProperties } from "react";
import { Glyph } from "../PlatformBits";
import { FOUNDATION, PLATFORMS, type PlatformId, type Stage } from "../platforms";

const LAYER: Record<string, { stage: Stage; today: string }> = {
  "One ontology": { stage: "building", today: "The records exist in the database. The registry that defines them once, for all four platforms and for Kaju, is being built." },
  "Persistent identity": { stage: "building", today: "An animal keeps one identifier inside the organisation that records it. Recognising the same animal across organisations is research, and is not done." },
  "Events and history": { stage: "live", today: "Status changes, notes, follow-ups and reviews are kept with who made them and when. Corrections are added, not written over." },
  "Provenance": { stage: "live", today: "Imported, community-reported and operator-created records are labelled as such, down to the file and batch." },
  "Permissions": { stage: "live", today: "Row-level security in the database decides every read and write, by organisation and role." },
  "Authorised actions": { stage: "live", today: "Writes go through checked database functions and state machines. Kaju uses the same ones." },
};
/* Every platform stands on all six. These are the ones each leans on hardest. */
const LEANS: Record<PlatformId, { on: number[]; why: string }> = {
  sangam: { on: [0, 1, 3, 4], why: "Sangam resolves every source to one identity, keeps where each value came from, and delivers it under each institution's permissions." },
  drishti: { on: [0, 2, 3, 4], why: "Drishti reads governed records by place and over time, so any figure on a map opens to the events underneath it." },
  chakra: { on: [1, 2, 4, 5], why: "Chakra changes the record only through checked actions, and every one is written to history with a name on it." },
  kaju: { on: [0, 3, 4, 5], why: "Kaju reads with the permissions of the person asking, cites the source of each value, and acts through the same checked actions." },
};
const ORDER = [5, 4, 3, 2, 1, 0];   // drawn top to bottom: actions nearest the platforms, the ontology at the bottom

export function TcArch() {
  const [pf, setPf] = useState<PlatformId | null>("sangam");
  const [layer, setLayer] = useState<number | null>(null);
  const p = pf ? PLATFORMS.find((x) => x.id === pf)! : null;
  const l = layer === null ? null : FOUNDATION[layer];
  return (
    <div className="tc-arch" data-pf={pf ?? undefined}>
      <div className="tc-arch-draw">
        <div className="tc-arch-row is-top">
          <span className="tc-arch-cap">Platforms</span>
          {PLATFORMS.map((x) => (
            <button key={x.id} type="button" className="tc-tower" data-pf={x.id} aria-pressed={pf === x.id}
              onClick={() => { setPf(x.id); setLayer(null); }} onMouseEnter={() => { setPf(x.id); setLayer(null); }} onFocus={() => { setPf(x.id); setLayer(null); }}>
              <Glyph id={x.id} size={30} /><b>{x.name}</b><small>{x.role}</small>
            </button>
          ))}
        </div>
        {ORDER.map((k, row) => { const [name] = FOUNDATION[k]; const st = LAYER[name].stage; return (
          <div key={name} className={`tc-arch-row is-layer is-${st}${layer === k ? " is-open" : ""}${pf && LEANS[pf].on.includes(k) ? " is-lit" : ""}`} style={{ "--r": row } as CSSProperties}>
            <button type="button" className="tc-layer" aria-pressed={layer === k} onClick={() => setLayer(layer === k ? null : k)} onMouseEnter={() => setLayer(k)} onMouseLeave={() => setLayer(null)} onFocus={() => setLayer(k)} onBlur={() => setLayer(null)}>
              <i className="tc-dot" aria-hidden /><span>{name}</span><em>{st === "live" ? "Live" : "In development"}</em>
            </button>
            {PLATFORMS.map((x) => <span key={x.id} className={`tc-node${LEANS[x.id].on.includes(k) ? " is-on" : ""}${pf === x.id ? " is-pf" : ""}`} data-pf={x.id} aria-hidden><i /></span>)}
          </div>
        ); })}
        <p className="tc-arch-key"><span className="is-live"><i aria-hidden />Runs today</span><span className="is-building"><i aria-hidden />In development</span><span>One record underneath all four</span></p>
      </div>
      <div className="tc-arch-say" aria-live="polite">
        {l ? (
          <div key={l[0]} className="tc-say">
            <p className="fx-eyebrow">{LAYER[l[0]].stage === "live" ? "Layer, runs today" : "Layer, in development"}</p>
            <h3 className="fx-h3">{l[0]}</h3>
            <p className="fx-p">{l[1]}</p>
            <p className="tc-say-today"><b>Today</b>{LAYER[l[0]].today}</p>
          </div>
        ) : p ? (
          <div key={p.id} className="tc-say" data-pf={p.id}>
            <p className="fx-eyebrow"><Glyph id={p.id} size={20} />{p.role}</p>
            <h3 className="fx-h3">{p.verb}</h3>
            <p className="fx-p">{LEANS[p.id].why}</p>
            <ul className="tc-say-on">{LEANS[p.id].on.map((k) => <li key={k}>{FOUNDATION[k][0]}</li>)}</ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
