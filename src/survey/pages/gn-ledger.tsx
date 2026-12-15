"use client";

/* The audit trail, as a ledger that is only ever added to. Entries
   arrive in order when the ledger comes on screen. "Correct an entry"
   shows what a correction is here: a new line that points at the old
   one. The old line stays, marked, and nothing is written over. */

import { useRef, useState, type CSSProperties } from "react";
import { CornerDownRight, Plus } from "lucide-react";
import { useInView } from "../fx/useInView";
import { DOG } from "../story";

const ROWS: [string, string, string][] = [
  ["Record created", "Imported from a register, batch 12", "2 Sep, 08:31"],
  ["Surgery signed off", "Veterinarian, operator", "2 Sep, 14:20"],
  ["Follow-up scheduled", "Prepared by the agent, confirmed by a coordinator", "3 Sep, 10:05"],
  ["Post-operative check recorded", "Veterinarian, operator", "4 Sep, 16:40"],
  ["Status changed to Released", "Field staff, operator", "6 Sep, 09:12"],
];

export function GnLedger() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -22% 0px");
  const [fixed, setFixed] = useState(false);
  return (
    <div ref={root} className={`gn-led${seen ? " is-in" : ""}${fixed ? " is-fixed" : ""}`}>
      <div className="gn-led-bar"><b><span className="sy-code">{DOG.id}</span> history</b><span>Sample data</span></div>
      <ol>
        {ROWS.map(([t, who, when], i) => (
          <li key={t} style={{ "--i": i } as CSSProperties} className={fixed && i === 4 ? "is-old" : undefined}>
            <i aria-hidden>{String(i + 1).padStart(2, "0")}</i>
            <span><b>{t}</b><small>{who}</small></span>
            <time>{when}</time>
            {fixed && i === 4 ? <em>Corrected by entry 06</em> : null}
          </li>
        ))}
        {fixed ? (
          <li className="is-fix">
            <i aria-hidden>06</i>
            <span><b><CornerDownRight size={14} aria-hidden />Correction to 05: release date is 5 Sep</b><small>Coordinator, operator</small></span>
            <time>7 Sep, 11:02</time>
          </li>
        ) : null}
      </ol>
      <div className="gn-led-foot">
        <span aria-live="polite">{fixed ? "6 entries, including the corrected entry 05" : "5 entries in the order they were made"}</span>
        <button type="button" onClick={() => setFixed(!fixed)}>{fixed ? "Reset the example" : <><Plus size={15} aria-hidden />Correct an entry</>}</button>
      </div>
    </div>
  );
}
