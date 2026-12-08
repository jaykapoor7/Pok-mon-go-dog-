"use client";

/* The ontology as a diagram that answers back.

   Thirteen object types, the same thirteen the product's registry names
   (src/lib/ontology/registry.ts), drawn as a graph. Choosing a type
   lights the links it takes part in, names each link along its line,
   and opens what the type holds and which actions may change it.
   The wording follows the fuller model on /platform. */

import { useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "../fx/Reveal";

type Id = "animal" | "organisation" | "location" | "procedure" | "vaccination" | "evidence" | "programme" | "contract" | "claim" | "verification" | "user" | "event" | "dataset";
type T = { id: Id; name: string; p: [number, number]; is: string; holds: string[]; links: [string, Id][]; act: [string, string] };
const TYPES: T[] = [
  { id: "animal", name: "Animal", p: [480, 250], is: "One individual, with one identity across every visit, procedure and organisation that records it.", holds: ["Identifier", "Description", "Photographs", "Sterilisation status"], links: [["seen at", "location"], ["underwent", "procedure"], ["received", "vaccination"], ["shown in", "evidence"], ["history of", "event"]], act: ["Merge duplicates", "A coordinator, with a reason. Both histories are kept."] },
  { id: "event", name: "Event", p: [480, 62], is: "Something that happened, in order: what changed, when, who did it and from which source. Events are never edited.", holds: ["What changed", "When", "Who", "Source", "Value before and after"], links: [["about", "animal"], ["by", "user"], ["at", "location"]], act: ["None of its own", "An event is written by an action on another record."] },
  { id: "location", name: "Location", p: [238, 150], is: "A place, kept at the precision it was recorded. Public views only ever see the area.", holds: ["Recorded position", "Accuracy", "Ward or area", "Rounded public area"], links: [["where", "animal"], ["site of", "event"], ["covered by", "programme"]], act: ["Correct location", "The recording organisation. The earlier value stays in history."] },
  { id: "vaccination", name: "Vaccination", p: [282, 352], is: "One dose given to one animal, on a date, by a person.", holds: ["Vaccine and date", "Given by", "Batch, where recorded", "Next dose due"], links: [["given to", "animal"], ["under", "programme"], ["given at", "location"], ["shown in", "evidence"]], act: ["Schedule follow-up", "Kaju may prepare it. A person confirms."] },
  { id: "procedure", name: "Procedure", p: [690, 168], is: "A surgery or treatment carried out on one animal, by a named veterinarian, under a programme.", holds: ["Kind and date", "Veterinarian", "Outcome", "Veterinary sign-off"], links: [["performed on", "animal"], ["under", "programme"], ["shown in", "evidence"], ["claimed in", "claim"]], act: ["Sign off", "A veterinarian only."] },
  { id: "evidence", name: "Evidence", p: [672, 338], is: "A photograph, a sign-off or a document that supports a record, with who captured it, when and where.", holds: ["Kind", "Captured at, and by whom", "Place", "The file itself"], links: [["shows", "animal"], ["supports", "procedure"], ["supports", "claim"]], act: ["Mark insufficient", "A reviewer, with a reason."] },
  { id: "programme", name: "Programme", p: [480, 446], is: "A funded body of work with a place and a period: birth control, a vaccination round, a surveillance programme.", holds: ["Name and kind", "Areas covered", "Period", "Lead and partners"], links: [["run by", "organisation"], ["governed by", "contract"], ["includes", "procedure"], ["includes", "vaccination"], ["released as", "dataset"]], act: ["Add partner", "The programme lead."] },
  { id: "claim", name: "Claim", p: [880, 300], is: "One unit of work submitted for acceptance, tied to the procedure it is for.", holds: ["Unit and rate", "Amount", "Status", "Package"], links: [["for", "procedure"], ["under", "contract"], ["supported by", "evidence"], ["decided by", "verification"]], act: ["Submit package", "The operator."] },
  { id: "verification", name: "Verification", p: [892, 112], is: "A decision on a claim, made by a named officer, with a reason. Junewell records the decision, not a payment.", holds: ["Decision", "Decided by", "Reason", "Date"], links: [["decides", "claim"], ["made by", "user"], ["cites", "evidence"]], act: ["Return with a reason", "A reviewing officer. Never Kaju."] },
  { id: "user", name: "User", p: [706, 40], is: "A person, with one role in one organisation. Roles are assigned by an administrator, never chosen.", holds: ["Name", "Role", "Organisation"], links: [["member of", "organisation"], ["performed", "event"], ["made", "verification"]], act: ["Assign role", "An administrator of that organisation."] },
  { id: "contract", name: "Contract", p: [770, 462], is: "What an office pays for, at what rate, and the evidence each unit must carry.", holds: ["Parties", "Rate for each unit", "Required evidence", "Period and terms"], links: [["between", "organisation"], ["governs", "programme"], ["checked against", "claim"]], act: ["Record terms", "The paying office and the operator, together."] },
  { id: "organisation", name: "Organisation", p: [196, 462], is: "An institution that records, funds, reviews or studies work: an operator, a municipal office, a hospital, a university.", holds: ["Name and kind", "City", "Members and roles", "Programmes"], links: [["runs", "programme"], ["party to", "contract"], ["has members", "user"], ["owns", "dataset"]], act: ["Invite member", "An administrator of that organisation."] },
  { id: "dataset", name: "Dataset", p: [86, 286], is: "A governed set of records released for analysis, with its holder, coverage, licence and limits stated.", holds: ["Holder", "Coverage", "Licence", "Provenance", "Stated limits"], links: [["owned by", "organisation"], ["drawn from", "programme"], ["made of", "event"]], act: ["Approve extract", "The organisation that owns the records."] },
];
const BY = Object.fromEntries(TYPES.map((t) => [t.id, t])) as Record<Id, T>;
const W = 980, H = 510;
/* every pair that is linked in either direction, once */
const PAIRS: [Id, Id][] = [];
for (const t of TYPES) for (const [, to] of t.links) if (!PAIRS.some(([a, b]) => (a === t.id && b === to) || (a === to && b === t.id))) PAIRS.push([t.id, to]);
const pct = (n: number, of: number) => `${Math.round((n / of) * 1000) / 10}%`;

export function SgOntology() {
  const [sel, setSel] = useState<Id>("animal");
  const t = BY[sel];
  const near = new Set(t.links.map((l) => l[1]));
  return (
    <Reveal className="sg-og">
      <div className="sg-og-map">
        <div className="sg-og-box" style={{ aspectRatio: `${W} / ${H}` }}>
          <svg viewBox={`0 0 ${W} ${H}`} aria-hidden focusable="false">
            {PAIRS.map(([a, b], n) => { const A = BY[a].p, B = BY[b].p, on = (a === sel && near.has(b)) || (b === sel && near.has(a)); return <path key={a + b} pathLength={1} className={on ? "is-on" : undefined} style={{ "--i": n } as CSSProperties} d={`M${A[0]} ${A[1]} L${B[0]} ${B[1]}`} />; })}
            {t.links.map(([verb, to]) => { const A = t.p, B = BY[to].p; return <text key={verb + to} x={Math.round(A[0] + (B[0] - A[0]) * 0.56)} y={Math.round(A[1] + (B[1] - A[1]) * 0.56) - 6}>{verb}</text>; })}
          </svg>
          <ul aria-label="Object types. Choose one.">
            {TYPES.map((x, n) => <li key={x.id} style={{ left: pct(x.p[0], W), top: pct(x.p[1], H), "--i": n } as CSSProperties}><button type="button" aria-pressed={sel === x.id} className={near.has(x.id) ? "is-near" : undefined} onClick={() => setSel(x.id)}>{x.name}</button></li>)}
          </ul>
        </div>
      </div>
      <article className="sg-og-card" key={t.id} aria-live="polite">
        <p className="sg-og-k">Object type</p>
        <h3>{t.name}</h3>
        <p className="sg-og-is">{t.is}</p>
        <p className="sg-og-k">Holds</p>
        <ul className="sg-og-holds">{t.holds.map((h) => <li key={h}>{h}</li>)}</ul>
        <p className="sg-og-k">Linked to</p>
        <ul className="sg-og-links">{t.links.map(([verb, to], n) => <li key={to + n}><i>{verb}</i><button type="button" onClick={() => setSel(to)} aria-label={`${t.name} ${verb} ${BY[to].name}. Open ${BY[to].name}`}>{BY[to].name}<ArrowRight size={12} aria-hidden /></button></li>)}</ul>
        <p className="sg-og-k">An authorised action</p>
        <p className="sg-og-act"><b>{t.act[0]}</b>{t.act[1]}</p>
      </article>
    </Reveal>
  );
}
