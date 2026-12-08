"use client";

/* What an organisation controls, drawn as one boundary. Everything
   inside the line is the organisation's own record. People come in
   through roles (choose one to see what it opens), every change lands on
   the history along the bottom, and the record leaves through the
   export on the right whenever its owner wants. Junewell sits outside
   the line: it hosts the record and does not own it. The roles are an
   example of the permission model, which is set per organisation. */

import { useState, type CSSProperties } from "react";
import { Download, Eye, EyeOff, PenLine } from "lucide-react";
import { Reveal } from "../fx/Reveal";

type See = "edit" | "read" | "own" | "none";
const PARTS = ["Sites and assets", "Work orders", "Field evidence", "Contracts and rates", "Approvals", "Internal costs"];
const ROLES: { id: string; name: string; note: string; see: See[] }[] = [
  { id: "admin", name: "Administrator", note: "Adds each member by email and assigns the role.", see: ["edit", "edit", "edit", "edit", "edit", "edit"] },
  { id: "site", name: "Site manager", note: "Runs the work at the sites assigned to them.", see: ["edit", "edit", "read", "read", "edit", "none"] },
  { id: "field", name: "Field team", note: "Records the work and its evidence on a phone.", see: ["read", "own", "edit", "none", "none", "none"] },
  { id: "vendor", name: "Contractor", note: "Sees only the work issued to them.", see: ["none", "own", "own", "own", "none", "none"] },
  { id: "audit", name: "Auditor", note: "Reads everything. Changes nothing.", see: ["read", "read", "read", "read", "read", "read"] },
];
const LABEL: Record<See, string> = { edit: "Can change", read: "Read only", own: "Own work only", none: "Not shown" };
const TRAIL = ["Created", "Evidence added", "Verified", "Approved", "Exported"];

export function EnControl() {
  const [role, setRole] = useState(1);
  const r = ROLES[role];
  return (
    <Reveal className="en-ct">
      <div className="en-ct-roles" role="group" aria-label="Open the record as">
        <p>Open it as</p>
        {ROLES.map((x, k) => <button key={x.id} type="button" aria-pressed={k === role} onClick={() => setRole(k)}>{x.name}</button>)}
      </div>
      <div className="en-ct-box">
        <p className="en-ct-own"><b>Your organisation&apos;s record</b><span>Permission is checked in the database on every read and write.</span></p>
        <ul className="en-ct-parts" aria-live="polite" aria-label={`What ${r.name} opens`}>
          {PARTS.map((p, k) => (
            <li key={p} className={`is-${r.see[k]}`} style={{ "--i": k } as CSSProperties}>
              {r.see[k] === "none" ? <EyeOff size={15} aria-hidden /> : r.see[k] === "edit" ? <PenLine size={15} aria-hidden /> : <Eye size={15} aria-hidden />}
              <b>{p}</b><span>{LABEL[r.see[k]]}</span>
            </li>
          ))}
        </ul>
        <p className="en-ct-note">{r.note}</p>
        <div className="en-ct-trail">
          <span>Every change kept, with who and when</span>
          <ol aria-hidden>{TRAIL.map((t, k) => <li key={t} style={{ "--i": k } as CSSProperties}><i />{t}</li>)}</ol>
        </div>
      </div>
      <div className="en-ct-out">
        <Download size={18} aria-hidden />
        <b>Leaves when you say</b>
        <ul><li>Spreadsheet</li><li>CSV</li><li>PDF</li><li>GeoJSON</li></ul>
        <span>With sources attached</span>
      </div>
      <p className="en-ct-host"><i aria-hidden />Junewell hosts the record, outside this line. Hosting gives it no ownership and no right to sell or share. Kaju opens only what the person asking may open.</p>
    </Reveal>
  );
}
