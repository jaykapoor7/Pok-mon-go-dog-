"use client";

/* The same export, read by four kinds of reader. Switch the reader and
   the fields they may not open drop out of the file. The rules are the
   ones the product enforces today (see /data-governance): they are
   checked in the database on every read, by session, not by key. */

import { useState, type ReactNode } from "react";

type Who = "op" | "office" | "research" | "public";
const WHO: { id: Who; label: string; as: string }[] = [
  { id: "op", label: "Recording organisation", as: "An administrator of the operator that recorded it" },
  { id: "office", label: "Reviewing office", as: "An officer, for a package submitted to their office" },
  { id: "research", label: "Approved researcher", as: "A researcher, after the owner approves an extract" },
  { id: "public", label: "Public", as: "Anyone, on the public map" },
];
type Line = { k: string; v: Partial<Record<Who, ReactNode>>; group: string };
const s = (x: string) => <span className="dv-s">&quot;{x}&quot;</span>;
const LINES: Line[] = [
  { group: "Animal and care history", k: "id", v: { op: s("SP-D-4K7M2Q"), office: s("SP-D-4K7M2Q"), research: s("de-identified"), public: s("SP-D-4K7M2Q") } },
  { group: "Animal and care history", k: "sterilisation", v: { op: s("sterilised, 2 Sep 2026"), office: s("sterilised, 2 Sep 2026"), research: s("sterilised, 2026-09"), public: s("sterilised") } },
  { group: "Animal and care history", k: "vaccination", v: { op: s("vaccinated, due Sep 2027"), office: s("vaccinated, due Sep 2027"), research: s("vaccinated"), public: s("vaccinated") } },
  { group: "Exact location", k: "location", v: { op: <>[<span className="dv-n">lng, lat</span>]</>, office: <>[<span className="dv-n">lng, lat</span>]</>, research: s("area only"), public: s("locality only") } },
  { group: "Evidence and claims", k: "evidence", v: { op: s("4 of 5 pieces"), office: s("4 of 5 pieces") } },
  { group: "Evidence and claims", k: "claim", v: { op: s("ABC-0924, ₹1,650"), office: s("ABC-0924, ₹1,650") } },
  { group: "Veterinary notes", k: "veterinary_notes", v: { op: s("post-operative check, 4 Sep") } },
  { group: "Reporter identity", k: "reported_by", v: { op: s("name and contact") } },
  { group: "Internal operations", k: "staff_and_costs", v: { op: s("administrators only") } },
];

export function DvRoles() {
  const [who, setWho] = useState<Who>("op");
  const w = WHO.find((x) => x.id === who)!;
  const shown = LINES.filter((l) => l.v[who] !== undefined).length;
  return (
    <div className="dv-roles">
      <div className="dv-roles-pick" role="group" aria-label="Who is reading">
        {WHO.map((x) => <button key={x.id} type="button" aria-pressed={who === x.id} onClick={() => setWho(x.id)}>{x.label}</button>)}
      </div>
      <div className="dv-roles-file">
        <div className="dv-pane-bar"><b>animal.json</b><span aria-live="polite">{shown} of {LINES.length} fields</span></div>
        <div className="dv-code dv-roles-code">
          <p className="dv-c"># {w.as}</p>
          <ul>{LINES.map((l) => { const v = l.v[who]; return (
            <li key={l.k} className={v === undefined ? "is-out" : undefined}>
              <span className="dv-roles-l"><span className="dv-k">&quot;{l.k}&quot;</span>: {v ?? <span className="dv-c">not shown</span>}</span>
              <em>{l.group}</em>
            </li>
          ); })}</ul>
        </div>
      </div>
    </div>
  );
}
