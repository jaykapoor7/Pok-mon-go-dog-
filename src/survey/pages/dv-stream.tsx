"use client";

/* Events, as a stream. Every action on the record already writes an
   event in the product; delivering those events to another system is in
   development, and the caption says so. The picture shows the intended
   shape: an event leaves the record, reaches a system the owner has
   agreed to, and the delivery is itself logged. With reduced motion the
   list stands still. */

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useInView, useMotion } from "../fx/useInView";

const EVENTS: [string, string, string][] = [
  ["animal.registered", "SP-D-4K7M2Q", "field capture"],
  ["procedure.signed_off", "SP-D-4K7M2Q", "veterinarian"],
  ["vaccination.recorded", "SP-D-4K7M2Q", "vaccination card"],
  ["evidence.attached", "ABC-0924", "release location"],
  ["claim.submitted", "PKG-2026-09", "operator"],
  ["verification.returned", "ABC-0924", "reviewing officer"],
  ["evidence.attached", "ABC-0924", "release photo"],
  ["verification.accepted", "ABC-0924", "reviewing officer"],
];
const SHOW = 5;

export function DvStream({ source }: { source: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const motion = useMotion();
  const [n, setN] = useState(SHOW);
  useEffect(() => {
    if (!seen || !motion) return;
    const t = window.setInterval(() => setN((x) => x + 1), 1900);
    return () => window.clearInterval(t);
  }, [seen, motion]);
  const rows = Array.from({ length: SHOW }, (_, i) => n - 1 - i);
  return (
    <div ref={root} className={`dv-stream${seen ? " is-in" : ""}`}>
      <div className="dv-st-end is-rec">{source}<b>The record</b><span>Every action writes an event, with who and when</span></div>
      <div className="dv-st-pipe" aria-hidden><i /><i /><i /></div>
      <ol className="dv-st-log" aria-label="An example stream of events">
        {rows.map((k, i) => { const e = EVENTS[k % EVENTS.length]; return (
          <li key={k} className={i === 0 ? "is-new" : undefined}>
            <code>{e[0]}</code><span>{e[1]}</span><span className="dv-st-by">{e[2]}</span><em>written to history</em>
          </li>
        ); })}
      </ol>
      <div className="dv-st-pipe" aria-hidden><i /><i /><i /></div>
      <div className="dv-st-end is-yours"><b>Your system</b><span>Under a contract, with the owner&apos;s permission</span></div>
    </div>
  );
}
