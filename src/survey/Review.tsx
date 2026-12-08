"use client";

/* ════════════════════════════════════════════════════════════════════
   The reviewing office, demonstrated.

   A month's package from an animal birth control centre, as the ward
   office opens it: every claim already checked eight ways, the ones with
   a problem listed with the reason, and each line waiting for a person
   to accept, query, return or reject it. Choosing a claim opens its
   evidence. Deciding changes the totals at the foot.

   The checks and their wording mirror src/sp3/ai/packageCheck.ts, and
   the evidence names mirror src/lib/abc.ts (see story.ts for why those
   modules are not imported). Every record is illustrative; no municipal
   office has accepted a package on StrayPaw yet, and the sheet says so.
   ════════════════════════════════════════════════════════════════════ */

import { useState } from "react";
import { Camera, Check, FileText, MapPin, TriangleAlert } from "lucide-react";
import { CHECKS, CLAIMS, EVIDENCE, FLAGGED, PACKAGE, PASSING, RATE, rupees, type Claim } from "./story";
import "./review.css";

type Decision = "accepted" | "queried" | "returned" | "rejected";
const ACTS: { d: Decision; label: string; done: string }[] = [
  { d: "accepted", label: "Accept", done: "Accepted" },
  { d: "queried", label: "Query", done: "Queried" },
  { d: "returned", label: "Return", done: "Returned" },
  { d: "rejected", label: "Reject", done: "Rejected" },
];
const NOTE: Record<Decision, string> = {
  accepted: "Accepted by you. Accepted means approved for payment; it is not a payment.",
  queried: "Queried by you. The operator answers on the record.",
  returned: "Returned by you, with the reason. The operator corrects it and submits again.",
  rejected: "Rejected by you. The claim stays on the record, with your name and note.",
};
const EV_ICON = [Camera, FileText, Camera, Camera, MapPin];

/* the review note Kaju drafts for each exception (check_package drafts notes; it never decides) */
const draft = (c: Claim) => c.fails === 0 ? `${c.missing.join(", ")} is not on record for ${c.ref}. Please add it and submit the claim again.` : c.fails === 5 ? `${c.ref} claims ${rupees(c.amount)}. The contract rate for one sterilisation is ${rupees(RATE)}. Please correct the amount.` : c.fails === 7 ? `${c.animal} is claimed as ABC-0923 and as ${c.ref}. Please withdraw one, or attach the second animal's record.` : null;

const detail = (c: Claim) => c.fails === 5 ? `1 × ${rupees(RATE)} = ${rupees(RATE)}. Claimed: ${rupees(c.amount)}.` : c.fails === 7 ? `Animal ${c.animal} is also claimed as ABC-0923.` : c.fails === 0 ? `The other ${EVIDENCE.length - c.missing.length} pieces of evidence are on record.` : `Checked ${c.ref}: required evidence present; veterinary authorisation recorded; evidence reviewed by the coordinator; 1 × ${rupees(RATE)} = ${rupees(c.amount)}.`;

export function Review() {
  const [sel, setSel] = useState(3);
  const [dec, setDec] = useState<Record<string, Decision>>({});
  const c = CLAIMS[sel];
  const accepted = CLAIMS.filter((x) => dec[x.ref] === "accepted");
  const decided = Object.keys(dec).length;
  const cleanLeft = CLAIMS.filter((x) => !x.issue && !dec[x.ref]).length;

  const decide = (d: Decision) => setDec((m) => (m[c.ref] === d ? Object.fromEntries(Object.entries(m).filter(([k]) => k !== c.ref)) as Record<string, Decision> : { ...m, [c.ref]: d }));
  const acceptClean = () => setDec((m) => ({ ...m, ...Object.fromEntries(CLAIMS.filter((x) => !x.issue && !m[x.ref]).map((x) => [x.ref, "accepted" as Decision])) }));

  return (
    <div className="sy-rv" role="group" aria-label="A package review, demonstrated with illustrative records">
      <div className="sy-rv-top">
        <span className="sy-rv-title"><b>Package review</b><small>{PACKAGE.ref}, {PACKAGE.period}, from the {PACKAGE.from.toLowerCase()}</small></span>
        <span className="sy-st is-demo">Illustrative records</span>
      </div>

      <div className="sy-rv-bar">
        <p><b>{PASSING} of {CLAIMS.length} claims</b> pass all eight checks. {FLAGGED} have a problem, each listed with its reason.</p>
        <button type="button" className="sy-rv-all" onClick={acceptClean} disabled={cleanLeft === 0}>{cleanLeft === 0 ? `The ${PASSING} that pass are accepted` : `Accept the ${cleanLeft} that pass`}</button>
      </div>

      <div className="sy-rv-main">
        <ul className="sy-rv-list" aria-label="Claims in this package">
          {CLAIMS.map((x, k) => {
            const d = dec[x.ref];
            return (
              <li key={x.ref}>
                <button type="button" aria-pressed={sel === k} onClick={() => setSel(k)}>
                  <span className={`sy-rv-flag${x.issue ? " is-bad" : ""}`} aria-hidden>{x.issue ? <TriangleAlert size={12} /> : <Check size={12} strokeWidth={2.6} />}</span>
                  <b className="sy-code">{x.ref}</b>
                  <span className="sy-rv-animal">{x.animal}</span>
                  <span className="sy-rv-amt">{rupees(x.amount)}</span>
                  <em className={`sy-v${d === "accepted" ? " is-ok" : d ? " is-warn" : x.issue ? " is-warn" : ""}`}>{d ? ACTS.find((a) => a.d === d)?.done : x.issue ? "1 problem" : "Passes"}</em>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="sy-rv-detail" aria-live="polite">
          <header>
            <span><b className="sy-code">{c.ref}</b><small>Sterilisation, {c.date} 2026, animal {c.animal}</small></span>
            <span className="sy-rv-sum">{rupees(c.amount)}</span>
          </header>

          <ul className="sy-rv-ev" aria-label="Evidence on this claim">
            {EVIDENCE.map((e, k) => { const I = EV_ICON[k]; const none = c.missing.includes(e); return <li key={e} className={none ? "is-none" : undefined}><I size={15} aria-hidden /><span>{e}</span><small>{none ? "Not recorded" : "On record"}</small></li>; })}
          </ul>

          <ol className="sy-rv-checks" aria-label="The eight checks">
            {CHECKS.map((t, k) => <li key={t} className={c.fails === k ? "is-bad" : undefined}><span aria-hidden>{c.fails === k ? <TriangleAlert size={11} /> : <Check size={11} strokeWidth={3} />}</span>{t}</li>)}
          </ol>

          <p className={`sy-rv-issue${c.issue ? " is-bad" : ""}`}>{c.issue ? <><b>{c.issue}.</b> {detail(c)}</> : detail(c)}</p>

          <div className={`sy-rv-draft${draft(c) ? "" : " is-none"}`}>
            <p><b>Note to the operator</b>{draft(c) ? <em className="sy-v is-blue">Drafted by Kaju</em> : null}</p>
            <p>{draft(c) ?? "No note drafted. This claim passes every check."}</p>
          </div>

          <div className="sy-rv-acts" role="group" aria-label={`Your decision on ${c.ref}`}>
            {ACTS.map((a) => <button key={a.d} type="button" aria-pressed={dec[c.ref] === a.d} onClick={() => decide(a.d)}>{a.label}</button>)}
          </div>
          <p className="sy-rv-note">{dec[c.ref] ? NOTE[dec[c.ref]] : "Nothing is accepted automatically. Each line waits for a person."}</p>
        </div>
      </div>

      <div className="sy-rv-foot">
        <span><b>{accepted.length}</b> of {CLAIMS.length} accepted</span>
        <span><b>{rupees(accepted.reduce((s, x) => s + x.amount, 0))}</b> approved for payment</span>
        <span>{decided === CLAIMS.length ? "Every line decided. The package can be closed with these totals." : `${CLAIMS.length - decided} waiting for a decision`}</span>
        <span className="sy-rv-fine">StrayPaw does not process payments.</span>
      </div>
    </div>
  );
}
