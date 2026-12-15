"use client";

/* The record a package leaves behind: who submitted, what was checked,
   who decided, and what was answered, in order, with a name and a date.

   Entries from the operator sit above the line and entries from the
   office below it. Choosing an entry shows the state of the package at
   that moment. The first time the ledger is seen it steps through once.
   Payment is drawn past the end of the line, because it is made in the
   office's own system and is not recorded here. */

import { useEffect, useRef, useState } from "react";
import { useInView } from "../fx/useInView";
import { CLAIMS, PACKAGE, PASSING, RATE, rupees } from "../story";

type Entry = { date: string; lane: "operator" | "kaju" | "office"; verb: string; what: string; who: string; accepted: number; open: number };
const N = CLAIMS.length;
const LEDGER: Entry[] = [
  { date: "1 Oct", lane: "operator", verb: "Submitted", what: `${PACKAGE.ref}, ${N} claims`, who: "A. Thomas, coordinator", accepted: 0, open: N },
  { date: "1 Oct", lane: "kaju", verb: "Checked", what: `Eight checks on each claim: ${PASSING} pass and ${N - PASSING} are flagged`, who: "The agent, for the officer", accepted: 0, open: N },
  { date: "3 Oct", lane: "office", verb: "Accepted", what: `The ${PASSING} claims that pass`, who: "R. Nair, reviewing officer", accepted: PASSING, open: N - PASSING },
  { date: "3 Oct", lane: "office", verb: "Queried and returned", what: "ABC-0927 queried. ABC-0924 and ABC-0931 returned.", who: "R. Nair, reviewing officer", accepted: PASSING, open: N - PASSING },
  { date: "5 Oct", lane: "operator", verb: "Answered", what: `ABC-0927 corrected to ${rupees(RATE)}`, who: "A. Thomas, coordinator", accepted: PASSING, open: N - PASSING },
  { date: "6 Oct", lane: "operator", verb: "Resubmitted", what: "ABC-0924 with its release photo. ABC-0931 withdrawn.", who: "A. Thomas, coordinator", accepted: PASSING, open: 2 },
  { date: "7 Oct", lane: "office", verb: "Accepted", what: "ABC-0924 and ABC-0927", who: "R. Nair, reviewing officer", accepted: PASSING + 2, open: 0 },
];

export function PrLedger() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const [at, setAt] = useState(LEDGER.length - 1);
  const [auto, setAuto] = useState(false);
  const began = useRef(false);

  useEffect(() => {
    if (!seen || began.current) return;
    began.current = true;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setAt(0); setAuto(true);
  }, [seen]);
  useEffect(() => {
    if (!auto) return;
    const id = window.setTimeout(() => { if (at < LEDGER.length - 1) setAt(at + 1); else setAuto(false); }, 1150);
    return () => window.clearTimeout(id);
  }, [auto, at]);

  const e = LEDGER[at];
  const pick = (i: number) => { setAuto(false); setAt(i); };
  return (
    <div ref={root} className={`pr-led${seen ? " is-in" : ""}`} style={{ ["--n" as string]: LEDGER.length + 1, ["--at" as string]: at }}>
      <div className="pr-led-lanes" aria-hidden><span>Operator</span><span>Ward office</span></div>
      <ol className="pr-led-track">
        {LEDGER.map((x, i) => (
          <li key={i} className={`is-${x.lane}${i === at ? " is-on" : i < at ? " is-past" : ""}`} style={{ ["--i" as string]: i }}>
            <button type="button" aria-pressed={i === at} onClick={() => pick(i)} onFocus={() => pick(i)} onMouseEnter={() => pick(i)}>
              <time>{x.date}</time>
              <b>{x.verb}</b>
              <span>{x.what}</span>
              <small>{x.who}</small>
            </button>
            <i aria-hidden />
          </li>
        ))}
        <li className="is-out" style={{ ["--i" as string]: LEDGER.length }}>
          <div><time>Later</time><b>Paid</b><span>In the office&apos;s treasury system</span></div>
          <i aria-hidden />
        </li>
      </ol>
      <dl className="pr-led-state" aria-live="polite">
        <div><dt>After this entry</dt><dd>{e.date}, {e.verb.toLowerCase()}</dd></div>
        <div><dt>Accepted</dt><dd><b>{e.accepted}</b> of {N}</dd></div>
        <div><dt>Still open</dt><dd><b>{e.open}</b></dd></div>
        <div><dt>Approved for payment</dt><dd><b>{rupees(e.accepted * RATE)}</b></dd></div>
      </dl>
    </div>
  );
}
