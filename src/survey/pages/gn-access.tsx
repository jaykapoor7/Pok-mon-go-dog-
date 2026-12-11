"use client";

/* /data-governance, the opening: one record and six kinds of reader, in
   a product window. Choose a reader and the record keeps only the parts
   that reader may open. The rules are the product's own access matrix.
   Kaju is not a reader: it opens what the person asking may open. */

import { useState } from "react";
import { FxWindow } from "../fx/parts";
import { DOG } from "../story";

type Who = "operator" | "vet" | "hospital" | "office" | "research" | "public";
type Cell = [string, "ok" | "part" | "none"];
const PARTS: [string, string][] = [
  ["Animal and care history", "Photographs, procedures, doses, outcome"],
  ["Exact location", "Where it was seen or released"],
  ["Evidence and claims", "Photographs, sign-offs, amounts"],
  ["Veterinary notes", "Clinical detail on a case"],
  ["Reporter identity", "Who reported it, and their contact"],
  ["Internal operations", "Staff, costs, source workbooks"],
];
const NO: Cell = ["Not shown", "none"];
const WHO: { id: Who; label: string; says: string; cells: Cell[] }[] = [
  { id: "operator", label: "Operator", says: "Members of the recording organisation open the whole record. Staff, cost and source-workbook detail is limited to its administrators.",
    cells: [["Full record", "ok"], ["Full record", "ok"], ["Full record", "ok"], ["Authorised members", "ok"], ["Authorised members", "ok"], ["Administrators", "ok"]] },
  { id: "vet", label: "Veterinarian", says: "Clinical staff of the recording organisation open the animal, its care and the notes they write.",
    cells: [["Full record", "ok"], ["Full record", "ok"], ["Full record", "ok"], ["Full record", "ok"], ["Only if authorised", "part"], NO] },
  { id: "hospital", label: "Hospital", says: "A hospital that reports a bite reads the vaccination status of the animal and the locality.",
    cells: [["Vaccination status", "part"], ["Locality only", "part"], NO, NO, NO, NO] },
  { id: "office", label: "Reviewing office", says: "A reviewing office opens the records inside packages that the operator has submitted to it.",
    cells: [["In submitted packages", "part"], ["In submitted packages", "part"], ["In submitted packages", "part"], NO, NO, NO] },
  { id: "research", label: "Researcher", says: "A researcher receives a de-identified extract, by area, after the owner approves the request.",
    cells: [["De-identified extract", "part"], ["Area only", "part"], NO, NO, NO, NO] },
  { id: "public", label: "Public", says: "The public page shows the animal, its care history and a locality. Exact locations and personal details are withheld.",
    cells: [["Published", "ok"], ["Locality only", "part"], NO, NO, NO, NO] },
];
export function GnAccess() {
  const [who, setWho] = useState<Who>("operator");
  const w = WHO.find((x) => x.id === who)!;
  const open = w.cells.filter((c) => c[1] !== "none").length;
  return (
    <FxWindow title="Record access by role" tag="Sample data" className="gn-acc">
      <div className="gn-acc-pick" role="group" aria-label="Choose who is reading the record">
        {WHO.map((x) => <button key={x.id} type="button" aria-pressed={who === x.id} onClick={() => setWho(x.id)}>{x.label}</button>)}
      </div>
      <div className="gn-acc-card">
        <header><b className="sy-code">{DOG.id}</b><span className="gn-count" aria-live="polite">{open} of {PARTS.length} parts open</span></header>
        <ul>{PARTS.map(([part, note], i) => { const [v, k] = w.cells[i]; return (
          <li key={part} className={`is-${k}`}><span><b>{part}</b><small>{note}</small></span><em>{v}</em></li>
        ); })}</ul>
      </div>
      <p className="gn-acc-says" aria-live="polite"><b>{w.label}.</b> {w.says}</p>
    </FxWindow>
  );
}
