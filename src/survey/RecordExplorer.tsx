"use client";

/* ════════════════════════════════════════════════════════════════════
   The record, demonstrated: data infrastructure you can walk through.

   The ward again, this time as a line drawing at night (the same plate
   the platform sheet lifts its layers from, turned to ink by a filter).
   On it: one animal, four institutions, and the records that join them,
   each drawn as a line between the two things it connects. Choosing any
   record opens it beside the drawing with its lines and where each came
   from, and lists what it is linked to, so a visitor can go from a dog
   under a tree to the contract that paid for its surgery in three steps.

   "Viewing as" changes who is looking. A record that role may not open
   stays on the drawing, dashed, and says so. That is the governance
   claim made visible: one record, a different view for each institution.

   Every record is illustrative (story.ts). Nothing moves on its own
   except the lines drawing once, when the sheet first comes into view.
   ════════════════════════════════════════════════════════════════════ */

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowRight, Building2, FileText, Landmark, Lock, PawPrint, Zap } from "lucide-react";
import plateJson from "./art/plate.json";
import { at, type Man } from "./geo";
import { Painting } from "./Painting";
import { RECORDS, ROLES, type Rec, type RecId, type Role } from "./story";
import "./record.css";

type Thing = { id: string; at: number[]; base: number[] };
const M = plateJson as unknown as Man & { places: Thing[]; animals: Thing[]; people: Thing[] };
const place = (id: string) => (M.places.find((p) => p.id === id) as Thing).base;
const REC = Object.fromEntries(RECORDS.map((r) => [r.id, r])) as Record<RecId, Rec>;

/* where each thing stands on the plate */
const dog = (M.animals.find((a) => a.id === "d-banyan-3") as Thing).base;
const team = (M.people.find((p) => p.id === "team-1") as Thing).base;
const centre = place("abc"), hospital = place("hospital"), office = place("office");
const SPOTS: [RecId, number[]][] = [["team", team], ["centre", centre], ["hospital", hospital], ["office", office]];

/* a record that joins two things: a line between them, bowed to one side so no two lie on each other */
type Line = { id: RecId; a: number[]; b: number[]; k: number; lights: RecId[]; open?: boolean };
const LINES: Line[] = [
  { id: "visit", a: team, b: dog, k: -0.2, lights: ["visit", "animal", "team"] },
  { id: "surgery", a: dog, b: centre, k: 0.34, lights: ["surgery", "animal", "centre"] },
  { id: "vaccine", a: dog, b: centre, k: -0.34, lights: ["vaccine", "animal", "centre"] },
  { id: "bite", a: hospital, b: dog, k: 0.16, lights: ["bite", "animal", "hospital"], open: true },
  { id: "claim", a: centre, b: office, k: -0.1, lights: ["claim", "contract", "office", "centre"] },
];
const ctrl = (l: Line) => [(l.a[0] + l.b[0]) / 2 - (l.b[1] - l.a[1]) * l.k, (l.a[1] + l.b[1]) / 2 + (l.b[0] - l.a[0]) * l.k];
const path = (l: Line) => { const c = ctrl(l); return `M${l.a[0]} ${l.a[1]} Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${l.b[0]} ${l.b[1]}`; };
const on = (id: RecId, t: number) => { const l = LINES.find((x) => x.id === id) as Line, c = ctrl(l), u = 1 - t; return [u * u * l.a[0] + 2 * u * t * c[0] + t * t * l.b[0], u * u * l.a[1] + 2 * u * t * c[1] + t * t * l.b[1]]; };

/* the lettering on the drawing, placed by hand as a cartographer would: each is a record, and a button */
type Label = { id: RecId; p: number[]; text: string; short?: string; set: "up" | "down" | "mid" | "left" | "right"; quiet?: boolean; edge?: "l" | "r" };
const LABELS: Label[] = [
  { id: "animal", p: [dog[0], dog[1] - 24], text: REC.animal.code as string, set: "up" },
  { id: "office", p: [office[0], office[1] - 26], text: "Ward office", set: "up", edge: "l" },
  { id: "hospital", p: [hospital[0] + 31, hospital[1] - 27], text: "Government hospital", short: "Hospital", set: "up", edge: "r" },
  { id: "team", p: [team[0] - 16, team[1] + 24], text: "Field team", set: "down" },
  { id: "centre", p: [centre[0] + 8, centre[1] + 24], text: "Birth control centre", short: "ABC centre", set: "down" },
  { id: "visit", p: on("visit", 0.5), text: "Field visit", set: "mid" },
  { id: "surgery", p: on("surgery", 0.3), text: "Sterilisation", set: "left" },
  { id: "vaccine", p: on("vaccine", 0.5), text: "Vaccination", set: "right" },
  { id: "bite", p: on("bite", 0.5), text: "Bite report", set: "mid" },
  { id: "claim", p: on("claim", 0.75), text: REC.claim.code as string, set: "mid" },
  { id: "contract", p: on("claim", 0.9), text: "Contract", set: "mid", quiet: true },
];

const ICON = { Animal: PawPrint, Event: Zap, Claim: FileText, Contract: Landmark, Institution: Building2 } as const;
const CHIP: Partial<Record<RecId, string>> = { contract: "Contract", centre: "Birth control centre" };
const name = (id: RecId) => CHIP[id] ?? REC[id].code ?? REC[id].title;
const GROUPS: [string, RecId[]][] = [["Animal", ["animal"]], ["Events", ["visit", "surgery", "vaccine", "bite"]], ["Programme", ["claim", "contract"]], ["Institutions", ["team", "centre", "hospital", "office"]]];

export function RecordExplorer() {
  const root = useRef<HTMLDivElement>(null);
  const [sel, setSel] = useState<RecId>("animal");
  const [role, setRole] = useState<Role>("office");
  const [trail, setTrail] = useState<RecId[]>(["animal"]);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") { setSeen(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); io.disconnect(); } }, { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const open = (id: RecId) => { setSel(id); setTrail((t) => (t[t.length - 1] === id ? t : [...t, id].slice(-4))); };
  const can = (id: RecId) => REC[id].see.includes(role);
  const r = REC[sel];
  const locked = !can(sel);
  const who = ROLES.find((x) => x.id === role) as (typeof ROLES)[number];
  const I = ICON[r.kind];
  const near = (id: RecId) => !locked && r.links.includes(id);

  return (
    <div ref={root} className={`sy-rx${seen ? " is-in" : ""}`} role="group" aria-label="The connected record, demonstrated with illustrative records">
      <div className="sy-rx-bar">
        <div className="sy-rx-role" role="group" aria-label="Viewing as">
          <span>Viewing as</span>
          <div>{ROLES.map((x) => <button key={x.id} type="button" aria-pressed={role === x.id} onClick={() => setRole(x.id)}>{x.label}</button>)}</div>
        </div>
        <p className="sy-rx-key" aria-hidden><span><i className="is-ring" />Animal</span><span><i className="is-sq" />Institution</span><span><i className="is-ln" />A record that joins them</span><span><i className="is-dash" />Not open to this role</span></p>
      </div>

      <div className="sy-rx-stage">
        <div className="sy-rx-window">
          <div className="sy-rx-canvas">
            <Painting name="plate" sizes="(max-width: 1099px) 211vw, 120vw" className="sy-rx-plate" />
            <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
              {LINES.map((l, i) => (
                <path key={l.id} pathLength={1} d={path(l)} className={`sy-rx-line${l.lights.includes(sel) ? " is-on" : ""}${!can(l.id) ? " is-locked" : l.open ? " is-open" : ""}`} style={{ "--i": i } as CSSProperties} />
              ))}
              <ellipse className={`sy-rx-spot is-animal${sel === "animal" ? " is-on" : near("animal") ? " is-near" : ""}`} cx={dog[0]} cy={dog[1]} rx="27" ry="16.7" />
              {SPOTS.map(([id, p]) => <rect key={id} className={`sy-rx-spot${sel === id ? " is-on" : near(id) ? " is-near" : ""}`} x={p[0] - 10} y={p[1] - 10} width="20" height="20" />)}
            </svg>
            <div className="sy-rx-tags">
              {LABELS.map((l) => (
                <button key={l.id} type="button" data-edge={l.edge}
                  className={`sy-rx-tag is-${REC[l.id].kind.toLowerCase()} is-${l.set}${l.quiet ? " is-quiet" : ""}${sel === l.id ? " is-on" : near(l.id) ? " is-near" : ""}${can(l.id) ? "" : " is-locked"}`}
                  style={at(M, l.p)} aria-pressed={sel === l.id} onClick={() => open(l.id)}>
                  {can(l.id) ? null : <Lock size={10} aria-hidden />}
                  {l.short ? <><span className="sy-rx-long">{l.text}</span><span className="sy-rx-short">{l.short}</span></> : l.text}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="sy-rx-side">
          <article className="sy-rx-card sy-onpaper" aria-live="polite" key={`${sel}-${role}`}>
            <header>
              <span className="sy-rx-kind"><I size={14} aria-hidden />{r.kind}{r.code && !locked ? <b className="sy-code">{r.code}</b> : null}</span>
              <span className="sy-st is-demo">Illustrative</span>
            </header>
            {locked ? (
              <div className="sy-rx-locked">
                <Lock size={18} aria-hidden />
                <h3>Not open to {who.as}.</h3>
                <p>This record exists and is linked, but {who.as} has no reason to read it. Each institution sees what its role allows, and nothing more.</p>
              </div>
            ) : (
              <>
                <h3>{r.title}</h3>
                <p className="sy-rx-sub">{role === "public" && r.id === "animal" ? "The banyan area" : r.sub}</p>
                <dl>
                  {r.rows.map((row) => (
                    <div key={row.k}>
                      <dt>{row.k}</dt>
                      <dd>
                        <span className={`sy-rx-val${row.tone ? ` is-${row.tone}` : ""}`}>{role === "public" && row.publicV ? row.publicV : row.v}</span>
                        {row.from ? <small>From: {row.from}</small> : null}
                      </dd>
                    </div>
                  ))}
                </dl>
                <div className="sy-rx-links">
                  <p>Linked records</p>
                  <ul>
                    {r.links.map((id) => { const L = ICON[REC[id].kind], ok = can(id), x = REC[id]; return (
                      <li key={id}><button type="button" onClick={() => open(id)} className={ok ? undefined : "is-locked"}>
                        {ok ? <L size={14} aria-hidden /> : <Lock size={14} aria-hidden />}
                        <span><b>{x.code ?? x.title}</b><small>{ok ? (x.code ? x.title : x.sub) : `Not open to ${who.as}`}</small></span>
                        <ArrowRight size={14} aria-hidden />
                      </button></li>
                    ); })}
                  </ul>
                </div>
              </>
            )}
          </article>
          <p className="sy-rx-trail" aria-label="The records you have opened">{trail.map((id, i) => <span key={`${id}-${i}`}>{i ? <i aria-hidden>›</i> : null}<button type="button" onClick={() => open(id)} aria-current={i === trail.length - 1 ? "true" : undefined}>{name(id)}</button></span>)}</p>
        </div>
      </div>

      <nav className="sy-rx-index" aria-label="Every record in this demonstration">
        {GROUPS.map(([g, ids]) => (
          <div key={g}><span>{g}</span><div>{ids.map((id) => <button key={id} type="button" aria-pressed={sel === id} className={can(id) ? undefined : "is-locked"} onClick={() => open(id)}>{can(id) ? null : <Lock size={11} aria-hidden />}{name(id)}</button>)}</div></div>
        ))}
      </nav>
    </div>
  );
}
