"use client";

/* /data-governance, the opening picture: one record and six kinds of
   reader. Choose a reader; the ward dims except for the places that
   reader's access reaches, and the record card keeps only the parts they
   may open. The rules are the product's own (the matrix the previous
   page printed, and the hospital's reading from story.ts). Kaju is not a
   reader: it opens what the person asking may open. */

import { useRef, useState, type CSSProperties } from "react";
import { at, arc } from "../geo";
import { manifest, thing } from "../fx/Scene";
import { Painting } from "../Painting";
import { useInView } from "../fx/useInView";
import { DOG } from "../story";

const W = manifest("ward");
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
const WHO: { id: Who; label: string; says: string; lit: string[]; cells: Cell[]; mark?: string }[] = [
  { id: "operator", label: "Operator", says: "The organisation that recorded it opens all of it. Internal detail stays with its administrators.", lit: ["abc", "plot", "banyan"],
    cells: [["Full record", "ok"], ["Full record", "ok"], ["Full record", "ok"], ["Authorised members", "ok"], ["Authorised members", "ok"], ["Administrators", "ok"]] },
  { id: "vet", label: "Veterinarian", says: "Clinical staff of the recording organisation open the animal, its care and the notes they write.", lit: ["abc"],
    cells: [["Full record", "ok"], ["Full record", "ok"], ["Full record", "ok"], ["Full record", "ok"], ["Only if authorised", "part"], NO] },
  { id: "hospital", label: "Hospital", says: "A hospital reports the bite and reads whether the animal is vaccinated. It never sees a claim.", lit: ["hospital"],
    cells: [["Vaccination status", "part"], ["Locality only", "part"], NO, NO, NO, NO] },
  { id: "office", label: "Reviewing office", says: "A reviewing office sees a record only inside a package the operator submitted to it.", lit: ["office"], mark: "Package submitted",
    cells: [["In submitted packages", "part"], ["In submitted packages", "part"], ["In submitted packages", "part"], NO, NO, NO] },
  { id: "research", label: "Researcher", says: "A researcher receives a de-identified extract, by area, after the owner approves the request.", lit: ["banyan", "plot"], mark: "Extract approved by the owner",
    cells: [["De-identified extract", "part"], ["Area only", "part"], NO, NO, NO, NO] },
  { id: "public", label: "Public", says: "The public sees the animal, its care and a locality. Never an exact place, and never a person.", lit: ["banyan"],
    cells: [["Published", "ok"], ["Locality only", "part"], NO, NO, NO, NO] },
];
const PLACES: { id: string; name: string; rx: number; ry: number; dy: number }[] = [
  { id: "abc", name: "Birth control centre", rx: 330, ry: 230, dy: 60 },
  { id: "plot", name: "Field team", rx: 220, ry: 150, dy: 20 },
  { id: "banyan", name: "The banyan", rx: 250, ry: 190, dy: 120 },
  { id: "hospital", name: "Hospital", rx: 360, ry: 250, dy: 90 },
  { id: "office", name: "Ward office", rx: 300, ry: 200, dy: 70 },
];
const P = (id: string) => thing(W, id);

export function GnAccess() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px");
  const [who, setWho] = useState<Who>("operator");
  const w = WHO.find((x) => x.id === who)!;
  const open = w.cells.filter((c) => c[1] !== "none").length;
  return (
    <div ref={root} className={`gn-acc${seen ? " is-in" : ""}`} data-who={who}>
      <div className="gn-acc-pick" role="group" aria-label="Choose who is reading the record">
        {WHO.map((x) => <button key={x.id} type="button" aria-pressed={who === x.id} onClick={() => setWho(x.id)}>{x.label}</button>)}
      </div>
      <div className="gn-acc-stage">
        <div className="gn-acc-box" style={{ aspectRatio: `${W.w} / ${W.h}` }}>
          <Painting name="ward" sizes="(max-width: 960px) 110vw, 62vw" eager />
          <svg viewBox={`0 0 ${W.w} ${W.h}`} aria-hidden focusable="false">
            <defs>
              <radialGradient id="gn-hole"><stop offset="0.55" stopColor="#000" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
              <mask id="gn-dim" maskUnits="userSpaceOnUse" x="0" y="0" width={W.w} height={W.h}>
                <rect width={W.w} height={W.h} fill="#fff" />
                {PLACES.map((p) => <ellipse key={p.id} className={`gn-hole${w.lit.includes(p.id) ? " is-on" : ""}`} cx={P(p.id).at[0]} cy={P(p.id).at[1] + p.dy} rx={p.rx} ry={p.ry} fill="url(#gn-hole)" />)}
              </mask>
            </defs>
            <rect className="gn-veil" width={W.w} height={W.h} mask="url(#gn-dim)" />
            {PLACES.map((p) => <ellipse key={p.id} className={`gn-ring${w.lit.includes(p.id) ? " is-on" : ""}${who === "research" || who === "public" ? " is-area" : ""}`} cx={P(p.id).at[0]} cy={P(p.id).at[1] + p.dy} rx={p.rx * 0.62} ry={p.ry * 0.62} />)}
            <path className={`gn-send${who === "office" ? " is-on" : ""}`} pathLength={1} d={arc(P("abc").at, P("office").base, 0.2)} />
            <path className={`gn-send${who === "hospital" ? " is-on" : ""}`} pathLength={1} d={arc(P("hospital").base, P("banyan").base, 0.2)} />
          </svg>
          <div className="gn-acc-pins" aria-hidden>
            {PLACES.map((p) => <span key={p.id} className={`sy-name${w.lit.includes(p.id) ? " is-on" : ""}`} style={at(W, [P(p.id).at[0], P(p.id).at[1] - 14]) as CSSProperties}>{p.name}</span>)}
            {w.mark ? <span key={who} className="sy-tag is-id gn-mark" style={at(W, who === "office" ? [(P("abc").at[0] + P("office").base[0]) / 2, (P("abc").at[1] + P("office").base[1]) / 2 - 150] : [P("banyan").at[0] + 60, P("banyan").at[1] - 70]) as CSSProperties}>{w.mark}</span> : null}
          </div>
        </div>
        <div className="sy-card gn-acc-card">
          <header><b className="sy-code">{DOG.id}</b><span className="gn-count" aria-live="polite">{open} of {PARTS.length} parts open</span></header>
          <ul>{PARTS.map(([part, note], i) => { const [v, k] = w.cells[i]; return (
            <li key={part} className={`is-${k}`}><span><b>{part}</b><small>{note}</small></span><em>{v}</em></li>
          ); })}</ul>
        </div>
      </div>
      <p className="gn-acc-says" aria-live="polite"><b>{w.label}.</b> {w.says}</p>
    </div>
  );
}
