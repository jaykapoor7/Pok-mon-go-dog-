"use client";

/* Lineage: point at any value on a record and see where it came from.

   The record is on the left. Hovering, focusing or choosing a value
   draws a line to its source on the right: the document or device, the
   moment, and the role that entered it. A corrected value shows the
   value it replaced. A value no source holds says so, and is hatched. */

import { useState, type CSSProperties } from "react";
import { BookOpen, History, Smartphone, Syringe } from "lucide-react";
import { DOG } from "../story";

type Kind = "register" | "card" | "phone" | "history" | "none";
type Val = { k: string; v: string; kind: Kind; src: string; who: string; when: string; note: string; was?: [string, string] };
const VALS: Val[] = [
  { k: "Sterilised", v: DOG.sterilised, kind: "register", src: "Surgery register, line 3", who: "Clinical staff, animal birth control centre", when: "2 Sep 2026, 4:10 pm", note: "Read from the register and signed off by a veterinarian." },
  { k: "Rabies vaccine", v: `${DOG.vaccinated}, next due ${DOG.due}`, kind: "card", src: "Vaccination card", who: "Clinical staff, animal birth control centre", when: "2 Sep 2026, 4:12 pm", note: "The due date is worked out from the dose date, and says so." },
  { k: "Where", v: DOG.place, kind: "phone", src: "Phone capture, on the street", who: "Field team", when: "28 Aug 2026, 7:42 am", note: "Photograph, place and time recorded together by the device." },
  { k: "Coat", v: DOG.coat, kind: "history", src: "Corrected at the centre", who: "A coordinator, with a reason", when: "2 Sep 2026, 3:55 pm", note: "The earlier value stays in the record's history.", was: ["Brown", "Field team, 28 Aug 2026"] },
  { k: "Release photo", v: "Not recorded", kind: "none", src: "No source holds this", who: "Nobody has entered it", when: "No time to show", note: "Sangam does not fill a gap. The value stays not recorded until a source supplies it." },
];
const ROW = 58;
const ICON = { register: BookOpen, card: Syringe, phone: Smartphone, history: History, none: null } as const;

export function SgLineage() {
  const [n, setN] = useState(0);
  const v = VALS[n], I = ICON[v.kind];
  const y = n * ROW + ROW / 2, mid = (VALS.length * ROW) / 2;
  return (
    <div className="sg-ln" style={{ "--rows": VALS.length, "--row": `${ROW}px` } as CSSProperties}>
      <div className="sg-ln-rec">
        <p className="sg-ln-h"><b className="sy-code">{DOG.id}</b><span>{DOG.what}</span></p>
        <ul aria-label="Values on this record. Choose one to see its source.">
          {VALS.map((x, j) => (
            <li key={x.k}>
              <button type="button" aria-pressed={n === j} onMouseEnter={() => setN(j)} onFocus={() => setN(j)} onClick={() => setN(j)}>
                <span>{x.k}</span><b className={x.kind === "none" ? "is-none" : undefined}>{x.v}</b>
              </button>
            </li>
          ))}
        </ul>
      </div>
      <svg className="sg-ln-wire" viewBox={`0 0 80 ${VALS.length * ROW}`} preserveAspectRatio="none" aria-hidden focusable="false">
        <path key={n} pathLength={1} d={`M0 ${y} C 44 ${y}, 36 ${mid}, 80 ${mid}`} className={v.kind === "none" ? "is-none" : undefined} />
      </svg>
      <div className={`sg-ln-src is-${v.kind}`} key={n} aria-live="polite">
        <div className="sg-ln-fig" aria-hidden>
          {v.kind === "register" ? <><i /><i /><i className="is-hit" /><i /><i /></> : null}
          {v.kind === "card" ? <><b>Rabies</b><i /><i className="is-hit" /><i /></> : null}
          {v.kind === "phone" ? <><span /><em /></> : null}
          {v.kind === "history" && v.was ? <><s>{v.was[0]}</s><b>{DOG.coat}</b></> : null}
        </div>
        <p className="sg-ln-t">{I ? <I size={15} aria-hidden /> : null}{v.src}</p>
        <dl>
          <div><dt>Entered by</dt><dd>{v.who}</dd></div>
          <div><dt>When</dt><dd>{v.when}</dd></div>
          {v.was ? <div><dt>Before</dt><dd>{v.was[0]} <small>{v.was[1]}</small></dd></div> : null}
        </dl>
        <p className="sg-ln-note">{v.note}</p>
      </div>
      <p className="fx-cap sg-ln-cap"><span>Hover or tab through the values</span><span>Demo data</span></p>
    </div>
  );
}
