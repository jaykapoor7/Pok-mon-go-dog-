"use client";

/* One change, followed round. A sterilisation is signed off in Chakra,
   becomes an event in Sangam, moves a count in Drishti, is noticed by
   Kaju, is confirmed by a person, and returns to Chakra as a checked
   claim. One record sits on the left the whole way and gains a line at
   each stop; the window on the right is the platform it is in.

   It plays by itself once it is on screen and stops for good when a stop
   is chosen. With reduced motion nothing plays: the stops are buttons. */

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Check, Pause, Play, UserRound } from "lucide-react";
import { FxWindow } from "../fx/parts";
import { useInView, useMotion } from "../fx/useInView";
import { Glyph } from "../PlatformBits";
import type { PlatformId } from "../platforms";
import { CHECKS, DOG, PACKAGE } from "../story";

type Stop = { who: string; pf: PlatformId | null; title: string; line: string; win: string; row: [string, string] };
const STOPS: Stop[] = [
  { who: "Chakra", pf: "chakra", title: "Work is done", line: "A veterinarian records a sterilisation and signs it off.", win: "Chakra · Field operations", row: ["Sterilisation", "2 Sep, signed off by the veterinarian"] },
  { who: "Sangam", pf: "sangam", title: "It becomes a record", line: "An event is written with its source, linked to the animal, the place and the programme.", win: "Sangam · Record", row: ["Event", "Written, from the surgery register"] },
  { who: "Drishti", pf: "drishti", title: "It can be seen", line: "The ward's count of recorded procedures changes. The public map shows the area, not the address.", win: "Drishti · Ward 12", row: ["Ward 12, September", "41 procedures on record, now 42"] },
  { who: "Kaju", pf: "kaju", title: "The next step is prepared", line: "Kaju notices the release photograph is missing and drafts a note to the operator.", win: "Kaju · Draft", row: ["Release photo", "Not recorded. Note drafted by Kaju"] },
  { who: "A person", pf: null, title: "Someone decides", line: "A coordinator confirms the note. Nothing was sent before that.", win: "Kaju · Waiting for you", row: ["Note to operator", "Confirmed by a coordinator, sent"] },
  { who: "Chakra", pf: "chakra", title: "The claim is checked", line: "The unit goes into the month's package, already checked against the contract.", win: "Chakra · Package", row: ["Claim ABC-0924", `In ${PACKAGE.ref}, checked against the contract`] },
];
const BARS = [28, 33, 36, 39, 41];

function Panel({ i }: { i: number }): ReactNode {
  if (i === 0) return (
    <div className="tc-pv is-form">
      <p className="tc-pv-h">Sterilisation <span className="sy-code">{DOG.id}</span></p>
      <dl><div><dt>Procedure</dt><dd>Sterilisation surgery</dd></div><div><dt>Date</dt><dd>{DOG.sterilised}</dd></div><div><dt>Ear notch</dt><dd>Recorded</dd></div></dl>
      <p className="tc-pv-sign"><Check size={15} aria-hidden />Signed off by the veterinarian</p>
    </div>
  );
  if (i === 1) return (
    <div className="tc-pv is-event">
      <p className="tc-pv-h">New event</p>
      <pre>{"procedure.recorded\n"}<i>{"  source   "}</i>{"surgery register\n"}<i>{"  by       "}</i>{"veterinarian, operator\n"}<i>{"  at       "}</i>{"2 Sep 2026, 14:20"}</pre>
      <ul className="tc-pv-links">{["Animal", "Location", "Programme"].map((x, k) => <li key={x} style={{ "--i": k } as CSSProperties}>{x}</li>)}</ul>
    </div>
  );
  if (i === 2) return (
    <div className="tc-pv is-chart">
      <p className="tc-pv-h">Procedures on record <span>Ward 12</span></p>
      <svg viewBox="0 0 300 120" role="img" aria-label="Procedures on record in ward 12, May to September. September rises from 41 to 42.">
        {BARS.map((v, k) => <rect key={k} className={k === 4 ? "is-now" : undefined} x={20 + k * 56} y={110 - v * 2.2} width="36" height={v * 2.2} rx="2" />)}
        <rect className="tc-pv-plus" x={244} y={110 - 42 * 2.2} width="36" height="2.2" />
        {["May", "Jun", "Jul", "Aug", "Sep"].map((m, k) => <text key={m} x={38 + k * 56} y="120">{m}</text>)}
        <text className="tc-pv-n" x="262" y={110 - 42 * 2.2 - 6}>42</text>
      </svg>
      <p className="tc-pv-note">Public map: the banyan area. Never the address.</p>
    </div>
  );
  if (i === 3 || i === 4) return (
    <div className={`tc-pv is-note${i === 4 ? " is-sent" : ""}`}>
      <p className="tc-pv-h">Note to the operator <span>{i === 3 ? "Draft" : "Sent"}</span></p>
      <p className="tc-pv-msg">Release photo for ABC-0924 is not on record. Please add it before {PACKAGE.ref} is submitted.</p>
      {i === 3 ? <p className="tc-pv-wait">Prepared by Kaju. Waiting for a person.</p> : <p className="tc-pv-sign"><UserRound size={15} aria-hidden />Confirmed by a coordinator, 10:05</p>}
      <span className="tc-pv-btn" aria-hidden>{i === 3 ? "Confirm and send" : "Sent"}</span>
    </div>
  );
  return (
    <div className="tc-pv is-pkg">
      <p className="tc-pv-h">{PACKAGE.ref} <span>ABC-0924</span></p>
      <ul>{CHECKS.slice(1, 6).map((c, k) => <li key={c} style={{ "--i": k } as CSSProperties}><Check size={13} aria-hidden />{c}</li>)}</ul>
      <p className="tc-pv-note">Ready for the reviewing officer. Junewell records the decision, not a payment.</p>
    </div>
  );
}

export function TcLoop() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -30% 0px");
  const motion = useMotion();
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(true);
  const running = seen && motion && play;
  useEffect(() => {
    if (!running) return;
    const t = window.setInterval(() => setI((n) => (n + 1) % STOPS.length), 3400);
    return () => window.clearInterval(t);
  }, [running]);
  const s = STOPS[i];
  return (
    <div ref={root} className={`tc-loop${seen ? " is-in" : ""}`} data-step={i}>
      <div className="tc-loop-track">
        <svg className="tc-loop-back" viewBox="0 0 1000 60" preserveAspectRatio="none" aria-hidden focusable="false"><path d="M917 4 C 917 58, 83 58, 83 10" pathLength={1} /><path className="is-tip" d="M77 20 L83 8 L89 20" /></svg>
        <ol aria-label="One change, followed through the platforms">
          {STOPS.map((x, k) => (
            <li key={k} data-pf={x.pf ?? undefined} className={k === i ? "is-on" : k < i ? "is-past" : undefined}>
              <button type="button" aria-current={k === i ? "step" : undefined} onClick={() => { setPlay(false); setI(k); }}>
                <span className="tc-loop-ic">{x.pf ? <Glyph id={x.pf} size={22} /> : <UserRound size={20} aria-hidden />}</span>
                <b>{x.who}</b><small>{x.title}</small>
              </button>
            </li>
          ))}
        </ol>
        {motion ? <button type="button" className="tc-loop-play" onClick={() => setPlay(!play)} aria-label={play ? "Pause the loop" : "Play the loop"}>{play ? <Pause size={14} aria-hidden /> : <Play size={14} aria-hidden />}</button> : null}
      </div>
      <div className="tc-loop-stage">
        <div className="sy-card tc-loop-rec">
          <header><b className="sy-code">{DOG.id}</b><span>{DOG.what}</span></header>
          <ul>{STOPS.map((x, k) => <li key={k} className={k === i ? "is-new" : k < i ? "is-set" : "is-wait"}><span>{x.row[0]}</span><b>{k <= i ? x.row[1] : "Not yet"}</b></li>)}</ul>
          <p>The same record at every stop. Nothing is copied between systems, because there is only one.</p>
        </div>
        <div className="tc-loop-win" data-pf={s.pf ?? "kaju"}>
          <FxWindow title={s.win}>
            <div className="tc-loop-view" key={i}><Panel i={i} /></div>
          </FxWindow>
          <p className="tc-loop-line" aria-live="polite"><b>{s.title}.</b> {s.line}</p>
        </div>
      </div>
    </div>
  );
}
