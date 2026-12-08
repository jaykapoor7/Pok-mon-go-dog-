"use client";

/* ════════════════════════════════════════════════════════════════════
   The ontology, to open. Thirteen object types: what each holds, what it
   is linked to, and the actions that may change it. Choose a type, or
   follow a link to the type at its other end.

   This is the model the foundation is built toward, written out. The
   records it names are in the product today; the registry that states
   them in one place is in development (platforms.ts, Ontology Manager),
   and the panel says so.
   ════════════════════════════════════════════════════════════════════ */

import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { StageMark } from "../PlatformBits";

type TypeId = "animal" | "organisation" | "location" | "procedure" | "vaccination" | "evidence" | "programme" | "contract" | "claim" | "verification" | "user" | "event" | "dataset";
type ObjectType = { id: TypeId; name: string; is: string; holds: string[]; links: [string, TypeId][]; actions: [string, string][] };

const TYPES: ObjectType[] = [
  { id: "animal", name: "Animal", is: "One individual, with one identity across every visit, procedure and organisation that records it.",
    holds: ["Identifier", "Species and description", "Photographs", "Sterilisation status", "Last recorded area"],
    links: [["seen at", "location"], ["underwent", "procedure"], ["received", "vaccination"], ["shown in", "evidence"], ["history of", "event"]],
    actions: [["Register animal", "Field staff of the recording organisation"], ["Merge duplicates", "A coordinator, with a reason. Both histories are kept"]] },
  { id: "organisation", name: "Organisation", is: "An institution that records, funds, reviews or studies work: an operator, a municipal office, a hospital, a laboratory, a university.",
    holds: ["Name and kind", "City", "Members and their roles", "Programmes it takes part in"],
    links: [["runs", "programme"], ["party to", "contract"], ["has members", "user"], ["owns", "dataset"]],
    actions: [["Invite member", "An administrator of that organisation"], ["Join programme", "By invitation from the programme lead"]] },
  { id: "location", name: "Location", is: "A place, kept at the precision it was recorded: a point, a ward, or an area cell. Public views only ever see the area.",
    holds: ["Recorded position", "Accuracy, where the device gave one", "Ward or area", "Rounded public area"],
    links: [["where", "animal"], ["site of", "event"], ["covered by", "programme"]],
    actions: [["Correct location", "The recording organisation. The earlier value stays in history"]] },
  { id: "procedure", name: "Procedure", is: "A surgery or treatment carried out on one animal, by a named veterinarian, under a programme.",
    holds: ["Kind and date", "Veterinarian", "Outcome", "Veterinary sign-off"],
    links: [["performed on", "animal"], ["under", "programme"], ["shown in", "evidence"], ["claimed in", "claim"]],
    actions: [["Record procedure", "Clinical staff"], ["Sign off", "A veterinarian only"]] },
  { id: "vaccination", name: "Vaccination", is: "One dose given to one animal, on a date, by a person.",
    holds: ["Vaccine and date", "Given by", "Batch, where recorded", "Next dose due"],
    links: [["given to", "animal"], ["under", "programme"], ["given at", "location"], ["shown in", "evidence"]],
    actions: [["Record dose", "Field or clinical staff"], ["Schedule follow-up", "Kaju may prepare it. A person confirms"]] },
  { id: "evidence", name: "Evidence", is: "A photograph, a sign-off or a document that supports a record, with who captured it, when and where.",
    holds: ["Kind", "Captured at, and by whom", "Place", "The file itself"],
    links: [["shows", "animal"], ["supports", "procedure"], ["supports", "claim"]],
    actions: [["Attach evidence", "The organisation that did the work"], ["Mark insufficient", "A reviewer, with a reason"]] },
  { id: "programme", name: "Programme", is: "A funded body of work with a place and a period: animal birth control, a vaccination round, a surveillance programme.",
    holds: ["Name and kind", "Areas covered", "Period", "Lead and partners"],
    links: [["run by", "organisation"], ["governed by", "contract"], ["includes", "procedure"], ["includes", "vaccination"], ["released as", "dataset"]],
    actions: [["Start programme", "The lead organisation"], ["Add partner", "The programme lead"]] },
  { id: "contract", name: "Contract", is: "What an office pays for, at what rate, and the evidence each unit must carry.",
    holds: ["Parties", "Rate for each unit", "Required evidence", "Period and terms"],
    links: [["between", "organisation"], ["governs", "programme"], ["checked against", "claim"]],
    actions: [["Record terms", "The paying office and the operator, together"]] },
  { id: "claim", name: "Claim", is: "One unit of work submitted for acceptance, tied to the procedure it is for.",
    holds: ["Unit and rate", "Amount", "Status", "Package it belongs to"],
    links: [["for", "procedure"], ["under", "contract"], ["supported by", "evidence"], ["decided by", "verification"]],
    actions: [["Submit package", "The operator"], ["Withdraw and resubmit", "The operator, after a return"]] },
  { id: "verification", name: "Verification", is: "A decision on a claim, made by a named officer, with a reason. Junewell records the decision, not a payment.",
    holds: ["Decision", "Decided by", "Reason", "Date"],
    links: [["decides", "claim"], ["made by", "user"], ["cites", "evidence"]],
    actions: [["Accept", "A reviewing officer of the paying office"], ["Return with a reason", "A reviewing officer. Never Kaju"]] },
  { id: "user", name: "User", is: "A person, with one role in one organisation. Roles are assigned by an administrator, never chosen.",
    holds: ["Name", "Role", "Organisation", "Sign-in by emailed code"],
    links: [["member of", "organisation"], ["performed", "event"], ["made", "verification"]],
    actions: [["Assign role", "An administrator of that organisation"], ["Remove member", "An administrator. Their past events stay"]] },
  { id: "event", name: "Event", is: "Something that happened, in order: what changed, when, who did it and from which source. Events are never edited.",
    holds: ["What changed", "When", "Who", "Source: person, register or device", "Value before and after"],
    links: [["about", "animal"], ["by", "user"], ["at", "location"]],
    actions: [["None of its own", "An event is written by an action on another record"]] },
  { id: "dataset", name: "Dataset", is: "A governed set of records released for analysis, with its holder, coverage, licence and limits stated.",
    holds: ["Holder", "Coverage in place and time", "Licence", "Provenance", "Stated limits"],
    links: [["owned by", "organisation"], ["drawn from", "programme"], ["made of", "event"]],
    actions: [["Request access", "A researcher, with a stated purpose"], ["Approve extract", "The organisation that owns the records"]] },
];
const by = (id: TypeId) => TYPES.find((t) => t.id === id) as ObjectType;

export function Ontology() {
  const [sel, setSel] = useState<TypeId>("animal");
  const t = by(sel);
  return (
    <div className="sy-pn sy-onpaper sy-og" role="group" aria-label="Object types in the shared ontology, an illustrative model">
      <div className="sy-pn-top">
        <p className="sy-pn-title"><b>Object types</b><small>{TYPES.length} types, their links and the actions that may change them</small></p>
        <span className="sy-st is-demo">Illustrative model</span>
      </div>
      <div className="sy-og-main">
        <ul className="sy-og-types" aria-label="Choose an object type">
          {TYPES.map((x) => <li key={x.id}><button type="button" aria-pressed={sel === x.id} onClick={() => setSel(x.id)}>{x.name}<small>{x.links.length} links</small></button></li>)}
        </ul>
        <div className="sy-og-detail" key={t.id} aria-live="polite">
          <header><h3>{t.name}</h3><p>{t.is}</p></header>
          <div className="sy-og-cols">
            <div>
              <p className="sy-pn-h">Holds</p>
              <ul>{t.holds.map((h) => <li key={h}>{h}</li>)}</ul>
            </div>
            <div>
              <p className="sy-pn-h">Linked to</p>
              <ul>{t.links.map(([verb, to], i) => <li key={to + i} className="sy-og-link"><i>{verb}</i><button type="button" onClick={() => setSel(to)} aria-label={`${t.name} ${verb} ${by(to).name}. Open ${by(to).name}`}>{by(to).name}<ArrowRight size={12} aria-hidden /></button></li>)}</ul>
            </div>
            <div>
              <p className="sy-pn-h">Authorised actions</p>
              <ul>{t.actions.map(([a, who]) => <li key={a}><b>{a}</b><small>{who}</small></li>)}</ul>
            </div>
          </div>
        </div>
      </div>
      <div className="sy-pn-foot"><span>Every value on every type carries its source. Every action writes an event.</span><StageMark stage="building" /></div>
    </div>
  );
}
