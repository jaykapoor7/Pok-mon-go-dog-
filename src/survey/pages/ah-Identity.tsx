"use client";

/* One animal's record, as three people open it.

   The handler in the field, the veterinarian and the paying office read
   the same record and are each shown the part their work needs. Choosing
   a role turns the card over to that view. Lines a role may not open are
   still listed, barred, so it is plain that something is withheld and
   what kind of thing it is. */

import { useState } from "react";
import { Check, Lock, TriangleAlert } from "lucide-react";
import { Painting } from "../Painting";
import { CHECKS, CLAIMS, DOG, EVIDENCE, RATE, rupees } from "../story";

const CLAIM = CLAIMS.find((c) => c.animal === DOG.id);
type Line = [string, string, ("ok" | "warn")?];
const VIEWS: { id: string; who: string; as: string; lines: Line[]; barred: string[]; next: string }[] = [
  { id: "field", who: "Field worker", as: "Handler, on a phone",
    lines: [["Where", DOG.place], ["Status", "Sterilised, ear notched", "ok"], ["Rabies vaccine", `Due again ${DOG.due}`, "ok"], ["Released", DOG.released]],
    barred: ["Claim and amount", "Surgery notes"], next: "Add the release photo for this animal." },
  { id: "vet", who: "Veterinarian", as: "At the centre",
    lines: [["Procedure", `Sterilisation, ${DOG.sterilised}`], ["Sign-off", "Recorded on the surgery register", "ok"], ["Rabies vaccine", `Given ${DOG.vaccinated}`, "ok"], ["Recovery", "Fit for release, 4 Sep", "ok"]],
    barred: ["Contract and rate", "The office's decision"], next: "Nothing waiting. The clinical record is complete." },
  { id: "office", who: "Paying office", as: "Reviewing officer",
    lines: [["Claim", `${CLAIM?.ref ?? ""}, ${rupees(RATE)}`], ["Evidence", `${EVIDENCE.length - (CLAIM?.missing.length ?? 0)} of ${EVIDENCE.length} pieces on record`, "warn"], ["Checks", `${CHECKS.length - 1} of ${CHECKS.length} pass`, "warn"], ["Decision", "Waiting for you"]],
    barred: ["Edit the animal's record"], next: "Return the claim, or wait for the release photo." },
];

export function AhIdentity() {
  const [role, setRole] = useState(0);
  const v = VIEWS[role];
  return (
    <div className="ah-id">
      <div className="ah-id-tabs" role="group" aria-label="Open the record as">
        {VIEWS.map((x, i) => <button key={x.id} type="button" aria-pressed={role === i} onClick={() => setRole(i)}><b>{x.who}</b><span>{x.as}</span></button>)}
      </div>
      <div className="ah-id-stage">
        <div className="ah-id-card" key={v.id} aria-live="polite">
          <header>
            <span className="ah-id-photo"><Painting name="plot" sizes="420px" scale={false} /></span>
            <p><span className="sy-code">{DOG.id}</span><b>{DOG.what}</b><small>{DOG.coat}</small></p>
            <em>{v.who}</em>
          </header>
          <dl>
            {v.lines.map(([k, val, tone]) => <div key={k}><dt>{k}</dt><dd className={tone ? `is-${tone}` : undefined}>{tone === "ok" ? <Check size={13} strokeWidth={2.8} aria-hidden /> : tone === "warn" ? <TriangleAlert size={13} aria-hidden /> : null}{val}</dd></div>)}
            {v.barred.map((k) => <div key={k} className="is-barred"><dt>{k}</dt><dd><Lock size={12} aria-hidden />Not shown to this role</dd></div>)}
          </dl>
          <p className="ah-id-next"><b>Next</b>{v.next}</p>
        </div>
      </div>
    </div>
  );
}
