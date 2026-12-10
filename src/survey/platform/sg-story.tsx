"use client";

/* From raw source to governed record, in four pictures on one stage.

   The four capabilities are the same in any field; the pictures use the
   first deployment, animal health, and the page says so once.
   Ingest: a paper register read row by row into structured fields.
   Resolve: two entries recognised as one animal, with the reasons shown,
   and a person who confirms. Link: the record's graph growing outward.
   Govern: the same record, read by four institutions.

   Each picture's resting state is its finished state, so it is whole on
   a phone and under reduced motion. Inside the sticky story the picture
   plays from the start when its step arrives (sangam.css reads the
   spine's `is-on`). */

import { useState, type CSSProperties } from "react";
import { Building2, Check, FileText, Landmark, Lock, MapPin, Minus, PawPrint, Zap } from "lucide-react";
import type { ArtName } from "../art";
import { Crop, FxWindow } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { CLAIMS, DOG, RATE, ROLES, rupees, type Role } from "../story";

const i = (n: number) => ({ "--i": n }) as CSSProperties;

/* ── 1. Ingest ─────────────────────────────────────────────────────── */
const REG: { date: string; hand: string; what: string; vet: string | null; out: [string, string, string] }[] = [
  { date: "1/9", hand: "Brown F, banyan", what: "spay", vet: "Dr R.", out: ["1 Sep 2026", "Brown female, the banyan", "Sterilisation"] },
  { date: "1/9", hand: "Black M, tank bund", what: "castr.", vet: "Dr R.", out: ["1 Sep 2026", "Black male, tank bund", "Sterilisation"] },
  { date: "2/9", hand: "Brown F, wh. chest", what: "spay", vet: "Dr R.", out: ["2 Sep 2026", "Brown female, white chest", "Sterilisation"] },
  { date: "4/9", hand: "Tan M, bus stand", what: "castr.", vet: null, out: ["4 Sep 2026", "Tan male, bus stand", "Sterilisation"] },
];
function Ingest() {
  return (
    <FxWindow title="A paper register, read into records" className="sg-in">
      <div className="sg-in-grid">
        <div className="sg-in-paper" aria-hidden>
          <p>Surgery register, Sept.</p>
          {REG.map((r, n) => <div key={n} style={i(n)}><span>{r.date}</span><span>{r.hand}</span><span>{r.what}</span><span>{r.vet ?? ""}</span></div>)}
        </div>
        <ol className="sg-in-out" aria-label="The four rows of the register, as structured fields">
          {REG.map((r, n) => (
            <li key={n} style={i(n)}>
              <span className="sg-in-line">Line {n + 1}</span>
              <dl>
                <div><dt>Date</dt><dd>{r.out[0]}</dd></div>
                <div><dt>Animal, as written</dt><dd>{r.out[1]}</dd></div>
                <div><dt>Procedure</dt><dd>{r.out[2]}</dd></div>
                <div><dt>Signed by</dt><dd>{r.vet ?? <em className="sy-v is-none">Not recorded</em>}</dd></div>
              </dl>
            </li>
          ))}
        </ol>
      </div>
      <p className="sg-foot"><span><b>4</b> rows read</span><span><b>15</b> values, each labelled with its line</span><span><b>1</b> left as not recorded</span></p>
    </FxWindow>
  );
}

/* ── 2. Resolve ────────────────────────────────────────────────────── */
const SIGNALS: [boolean, string, string][] = [
  [true, "Coat", "Brown, white chest, in both"],
  [true, "Sex and age", "Female, adult, in both"],
  [true, "Place", "Both recorded at the banyan"],
  [true, "Dates", "Seen 28 Aug, operated 2 Sep"],
  [false, "Ear-notch photo", "The register does not hold one"],
];
function Resolve() {
  const [done, setDone] = useState<null | "merged" | "apart">(null);
  const agree = SIGNALS.filter((s) => s[0]).length;
  return (
    <FxWindow title="Suggested match" tag="Research" className={`sg-rs${done ? ` is-${done}` : ""}`}>
      <div className="sg-rs-pair">
        <div className="sg-rs-card is-a">
          <p className="sg-rs-src">Surgery register, line 3</p>
          <b>Brown female, white chest</b>
          <span>Sterilised 2 Sep 2026</span><span>The banyan</span>
        </div>
        <div className="sg-rs-eq" aria-hidden><i />{done === "apart" ? <Minus size={16} /> : <Check size={16} />}<i /></div>
        <div className="sg-rs-card is-b">
          <p className="sg-rs-src">Field capture, 28 Aug</p>
          <b><span className="sy-code">{DOG.id}</span></b>
          <span>{DOG.what}. {DOG.coat}</span><span>{DOG.place}</span>
        </div>
      </div>
      <ul className="sg-rs-why" aria-label="Why these two entries may be the same animal">
        {SIGNALS.map(([ok, k, v], n) => <li key={k} className={ok ? "is-ok" : "is-na"} style={i(n)}>{ok ? <Check size={13} aria-hidden /> : <Minus size={13} aria-hidden />}<b>{k}</b><span>{v}</span></li>)}
      </ul>
      <div className="sg-rs-act" aria-live="polite">
        {done === "merged" ? <p><b>One animal, two sources.</b> Confirmed by a coordinator. Both histories are kept.</p>
          : done === "apart" ? <p><b>Kept as two entries.</b> The suggestion and the decision stay on the record.</p>
          : <p><b>{agree} of {SIGNALS.length} signals agree.</b> Nothing is joined until a coordinator decides.</p>}
        {done ? <button type="button" className="sg-btn is-line" onClick={() => setDone(null)}>Undo</button>
          : <span><button type="button" className="sg-btn" onClick={() => setDone("merged")}>Confirm match</button><button type="button" className="sg-btn is-line" onClick={() => setDone("apart")}>Keep separate</button></span>}
      </div>
    </FxWindow>
  );
}

/* ── 3. Link ───────────────────────────────────────────────────────── */
const GW = 760, GH = 430;
const NODES = [
  { id: "animal", I: PawPrint, t: DOG.id, s: "Animal", p: [372, 206], k: "animal" },
  { id: "visit", I: Zap, t: "Field visit", s: "Event, 28 Aug", p: [150, 92], k: "event" },
  { id: "place", I: MapPin, t: "The banyan", s: "Place", p: [112, 268], k: "place" },
  { id: "surgery", I: Zap, t: "Sterilisation", s: "Event, 2 Sep", p: [590, 86], k: "event" },
  { id: "centre", I: Building2, t: "Birth control centre", s: "Institution", p: [640, 232], k: "inst" },
  { id: "claim", I: FileText, t: CLAIMS[3].ref, s: `Claim, ${rupees(RATE)}`, p: [500, 356], k: "claim" },
  { id: "contract", I: Landmark, t: "Programme contract", s: "Contract", p: [268, 372], k: "claim" },
  { id: "office", I: Building2, t: "Ward office", s: "Institution", p: [92, 398], k: "inst" },
] as const;
type NodeId = (typeof NODES)[number]["id"];
const EDGES: [NodeId, NodeId, string, number][] = [
  ["animal", "visit", "recorded in", 1], ["visit", "place", "at", 2], ["animal", "place", "lives at", 2],
  ["animal", "surgery", "underwent", 3], ["surgery", "centre", "performed by", 4], ["surgery", "claim", "claimed as", 5],
  ["claim", "contract", "under", 6], ["contract", "centre", "with", 6], ["contract", "office", "funded by", 7],
];
const NP = Object.fromEntries(NODES.map((n) => [n.id, n.p])) as Record<NodeId, readonly [number, number]>;
function Graph() {
  return (
    <FxWindow title="Linked records, one graph" className="sg-lk">
      <div className="sg-lk-box" style={{ aspectRatio: `${GW} / ${GH}` }}>
        <svg viewBox={`0 0 ${GW} ${GH}`} preserveAspectRatio="none" aria-hidden focusable="false">
          {EDGES.map(([a, b, verb, n]) => { const A = NP[a], B = NP[b], mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2; return (
            <g key={a + b} style={i(n)}>
              <path pathLength={1} d={`M${A[0]} ${A[1]} L${B[0]} ${B[1]}`} />
              <text x={mx} y={my - 5}>{verb}</text>
            </g>
          ); })}
        </svg>
        <ul aria-label="One animal and the records linked to it">
          {NODES.map((n, x) => <li key={n.id} className={`is-${n.k}`} style={{ left: `${Math.round((n.p[0] / GW) * 1000) / 10}%`, "--x": `${Math.round((n.p[0] / GW) * 1000) / 10}%`, top: `${Math.round((n.p[1] / GH) * 1000) / 10}%`, ...i(x) } as CSSProperties}><n.I size={14} aria-hidden /><span><b>{n.t}</b><small>{n.s}</small></span></li>)}
        </ul>
      </div>
      <p className="sg-foot"><span><b>{NODES.length}</b> records</span><span><b>{EDGES.length}</b> links</span><span>Any one reaches any other</span></p>
    </FxWindow>
  );
}

/* ── 4. Govern ─────────────────────────────────────────────────────── */
const ALL: Role[] = ["office", "operator", "hospital", "public"];
const FIELDS: { k: string; v: string; see: Role[]; pub?: string }[] = [
  { k: "Animal", v: `${DOG.id}. ${DOG.what}`, see: ALL },
  { k: "Where", v: DOG.place, see: ["office", "operator", "hospital"], pub: "The banyan area" },
  { k: "Rabies vaccine", v: `${DOG.vaccinated}, next due ${DOG.due}`, see: ALL },
  { k: "Field visit", v: "28 Aug 2026, a resident's message", see: ["office", "operator"] },
  { k: "Bite report", v: "28 Aug 2026, market street", see: ["office", "hospital"] },
  { k: "Claim", v: `${CLAIMS[3].ref}, ${rupees(RATE)}`, see: ["office", "operator"] },
];
const READER: Record<Role, { art: ArtName; focus: [number, number]; zoom: number; reads: string }> = {
  office: { art: "office", focus: [0.52, 0.5], zoom: 2, reads: "Reads claims and their evidence. Never a patient." },
  operator: { art: "centre", focus: [0.42, 0.42], zoom: 2, reads: "Reads its own animals and its own claims." },
  hospital: { art: "hospital", focus: [0.56, 0.46], zoom: 1.7, reads: "Reads whether the animal is vaccinated. Never a claim." },
  public: { art: "banyan", focus: [0.5, 0.5], zoom: 1.7, reads: "Reads areas and counts. Never an exact place." },
};
function Govern() {
  const [role, setRole] = useState<Role>("office");
  const who = ROLES.find((r) => r.id === role) as (typeof ROLES)[number];
  const open = FIELDS.filter((f) => f.see.includes(role) || (role === "public" && f.pub)).length;
  return (
    <FxWindow title="One record, by institution" className="sg-gv">
      <div className="sg-gv-tabs" role="group" aria-label="Viewing as">
        {ROLES.map((r) => <button key={r.id} type="button" aria-pressed={role === r.id} onClick={() => setRole(r.id)}>{r.label}</button>)}
      </div>
      <div className="sg-gv-body">
      <div className="sg-gv-who">
        <div className="sg-gv-art" aria-hidden>{ROLES.map((r) => <Crop key={r.id} art={READER[r.id].art} focus={READER[r.id].focus} zoom={READER[r.id].zoom} ratio="auto" className={role === r.id ? "is-on" : ""} />)}</div>
        <p><b>{who.label}</b>{READER[role].reads}</p>
      </div>
      <dl className="sg-gv-rec">
        {FIELDS.map((f) => { const full = f.see.includes(role), part = !full && role === "public" && f.pub; return (
          <div key={f.k} className={full ? "is-open" : part ? "is-part" : "is-shut"}>
            <dt>{f.k}</dt>
            <dd>
              {full || part ? <span className="sg-gv-v">{full ? f.v : f.pub}</span> : <span className="sg-gv-v" aria-hidden>{f.v}</span>}
              <span className="sg-gv-lock">{part ? "Area only. Never an exact place." : <><Lock size={12} aria-hidden />Not open to {who.as}</>}</span>
            </dd>
          </div>
        ); })}
      </dl>
      </div>
      <p className="sg-foot" aria-live="polite"><span><b>{open}</b> of {FIELDS.length} fields open to {who.as}</span><span>The record itself does not change</span></p>
    </FxWindow>
  );
}

export function SgStory() {
  return (
    <Spine label="From scattered sources to one governed record" steps={[
      { name: "Ingest", title: "Bring in what already exists", body: "Registers, spreadsheets, documents, field captures and laboratory exports come in as they are. Every row becomes structured fields, and every value keeps the line it came from.", visual: <Ingest /> },
      { name: "Resolve", title: "Recognise the same thing twice", body: "Sangam sets two entries side by side and shows why they may describe one real-world thing. A person confirms, and both histories are kept. Suggested matching is in research. Merging by a person works today.", visual: <Resolve /> },
      { name: "Link", title: "Connect it to everything it touches", body: "Entities, events, places and institutions become one graph with its history. Follow any link, in either direction, to the record at its other end.", visual: <Graph /> },
      { name: "Govern", title: "Deliver it under each institution's rules", body: "Access is scoped by institution and by role, and every value carries its provenance. Switch the reader and watch the same record answer differently.", visual: <Govern /> },
    ]} />
  );
}
