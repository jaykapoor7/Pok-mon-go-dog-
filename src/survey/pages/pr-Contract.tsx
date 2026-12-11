"use client";

/* A contract, and a claim read against it.

   Each clause of the contract becomes one or more of the eight checks
   every claim is put through. Pointing at a clause (or focusing it, or
   pressing it) draws a line to the checks it becomes and lights them on
   the claim. The claim is the one the rest of the site follows, so one
   check fails and says why. Lines are measured from the page, so they
   are drawn only where the two documents sit side by side. */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, TriangleAlert } from "lucide-react";
import { CHECKS, CLAIMS, DOG, EVIDENCE, RATE, rupees } from "../story";

const CLAIM = CLAIMS.find((c) => c.animal === DOG.id) ?? CLAIMS[3];
const CLAUSES: { n: string; name: string; text: string; checks: number[] }[] = [
  { n: "1", name: "Unit of work", text: "One sterilisation of one animal, identified on the record.", checks: [3, 6] },
  { n: "2", name: "Rate", text: `${rupees(RATE)} for each unit.`, checks: [4, 5] },
  { n: "3", name: "Evidence", text: `Each unit carries ${EVIDENCE.length} pieces: ${EVIDENCE.map((e) => e.toLowerCase()).join(", ")}.`, checks: [0] },
  { n: "4", name: "Sign-off", text: "A veterinarian authorises each procedure, by name. A coordinator reviews the evidence before it is submitted.", checks: [1, 2] },
  { n: "5", name: "Billing", text: "A unit is claimed once.", checks: [7] },
];
const FOUND = [
  `${EVIDENCE.length - CLAIM.missing.length} of ${EVIDENCE.length}. ${CLAIM.missing.join(", ")} not recorded.`,
  "Recorded on the surgery register",
  "Reviewed before submission",
  DOG.id,
  `${rupees(RATE)} for sterilisation`,
  `1 × ${rupees(RATE)} = ${rupees(CLAIM.amount)}`,
  "First sterilisation for this animal",
  `Appears once in ${"PKG-2026-09"}`,
];
const useIso = typeof window === "undefined" ? useEffect : useLayoutEffect;

export function PrContract() {
  const root = useRef<HTMLDivElement>(null);
  const clauseEl = useRef<(HTMLElement | null)[]>([]);
  const checkEl = useRef<(HTMLElement | null)[]>([]);
  const [on, setOn] = useState(2);
  const [lines, setLines] = useState<{ d: string; bad: boolean }[]>([]);
  const [box, setBox] = useState<[number, number]>([0, 0]);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setTick((t) => t + 1));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useIso(() => {
    const el = root.current, from = clauseEl.current[on];
    if (!el || !from) return;
    const r = el.getBoundingClientRect(), a = from.getBoundingClientRect();
    const side = (checkEl.current[0]?.getBoundingClientRect().left ?? 0) > a.right;
    if (!side) { setLines([]); return; }
    const x1 = Math.round(a.right - r.left), y1 = Math.round(a.top + a.height / 2 - r.top);
    setBox([Math.round(r.width), Math.round(r.height)]);
    setLines(CLAUSES[on].checks.map((k) => {
      const b = checkEl.current[k]?.getBoundingClientRect();
      if (!b) return { d: "", bad: false };
      const x2 = Math.round(b.left - r.left), y2 = Math.round(b.top + b.height / 2 - r.top), g = Math.round((x2 - x1) * 0.5);
      return { d: `M${x1} ${y1}C${x1 + g} ${y1} ${x2 - g} ${y2} ${x2} ${y2}`, bad: CLAIM.fails === k };
    }));
  }, [on, tick]);

  const lit = CLAUSES[on].checks;
  return (
    <div ref={root} className="pr-doc">
      <div className="pr-doc-contract">
        <p className="pr-doc-kind">Contract</p>
        <h3>Animal birth control programme</h3>
        <p className="pr-doc-parties">Between a ward office and the operator it funds, for one ward and one year.</p>
        <ol>
          {CLAUSES.map((c, i) => (
            <li key={c.n}>
              <button type="button" ref={(e) => { clauseEl.current[i] = e; }} aria-pressed={on === i} onMouseEnter={() => setOn(i)} onFocus={() => setOn(i)} onClick={() => setOn(i)}>
                <i aria-hidden>{c.n}</i>
                <span><b>{c.name}</b>{c.text}</span>
                <em>{c.checks.length === 1 ? "1 check" : `${c.checks.length} checks`}</em>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <div className="pr-doc-claim" aria-live="polite">
        <header>
          <p><span className="sy-code">{CLAIM.ref}</span><b>Sterilisation, 1 unit</b><small>{CLAIM.date} 2026, animal {CLAIM.animal}</small></p>
          <strong>{rupees(CLAIM.amount)}</strong>
        </header>
        <ol>
          {CHECKS.map((t, k) => { const bad = CLAIM.fails === k; return (
            <li key={t} ref={(e) => { checkEl.current[k] = e; }} className={`${lit.includes(k) ? "is-lit" : ""}${bad ? " is-bad" : ""}`}>
              <i aria-hidden>{bad ? <TriangleAlert size={12} /> : <Check size={12} strokeWidth={3} />}</i>
              <span><b>{t}</b><small>{FOUND[k]}</small></span>
            </li>
          ); })}
        </ol>
        <p className="pr-doc-sum"><b>{CHECKS.length - 1} of {CHECKS.length} checks pass.</b> The claim goes to the reviewing officer with the failed check attached.</p>
      </div>

      {lines.length ? (
        <svg className="pr-doc-lines" key={`${on}-${tick}`} viewBox={`0 0 ${box[0]} ${box[1]}`} aria-hidden focusable="false">
          {lines.map((l, i) => l.d ? <path key={i} className={l.bad ? "is-bad" : undefined} d={l.d} pathLength={1} /> : null)}
        </svg>
      ) : null}
    </div>
  );
}
