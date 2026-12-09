"use client";

/* A number that opens down to the street.

   The painted hospital quarter, with the ward's total standing over it.
   The total is the sum of its areas; an area opens to its records, its
   trend and its last visit; a record opens to one animal, pinned where
   it was painted. One area was never surveyed: it is hatched, it opens
   to say so, and it is not in the total.

   Animals and vaccinations are counted from the painting itself (a dog
   with a notched ear is vaccinated). Dates and identifiers are
   demonstration data. */

import { useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { at, ring } from "../geo";
import { Painting } from "../Painting";
import { manifest, thing } from "../fx/Scene";
import { useInView } from "../fx/useInView";
import { DOG } from "../story";

const M = manifest("hospital");
const R = ring(M, 9.4);
const ID: Record<string, string> = { "d-banyan-1": "SP-D-7C2WFN", "d-banyan-3": DOG.id, "d-market-1": "SP-D-H7QK2D", "d-market-2": "SP-D-B4NW9R", "d-market-3": "SP-D-2HNP6C", "d-hospital-1": "SP-D-T6LC3P", "d-abc-1": "SP-D-M38KQT" };
type AreaDef = { id: string; name: string; dogs: string[]; c?: [number, number]; bites: number; visit: string; trend: number[] };
const DEFS: AreaDef[] = [
  { id: "banyan", name: "Banyan corner", dogs: ["d-banyan-1", "d-banyan-3", "d-market-1"], bites: 0, visit: "3 Sep 2026, field team", trend: [0, 1, 1, 2, 3, 3] },
  { id: "market", name: "Market street", dogs: ["d-market-2", "d-market-3"], bites: 0, visit: "21 Aug 2026, field team", trend: [0, 0, 1, 1, 2, 2] },
  { id: "gate", name: "Hospital gate", dogs: ["d-hospital-1"], c: [668, 646], bites: 1, visit: "28 Aug 2026, after a bite report", trend: [0, 0, 0, 0, 1, 1] },
  { id: "yard", name: "Centre yard", dogs: ["d-abc-1"], c: [404, 916], bites: 0, visit: "1 Sep 2026, birth control centre", trend: [0, 0, 0, 1, 1, 1] },
  { id: "east", name: "East lanes", dogs: [], c: [1180, 330], bites: 0, visit: "", trend: [] },
];
const AREAS = DEFS.map((a) => {
  const dogs = a.dogs.map((id) => { const t = thing(M, id); return { id, code: ID[id], base: t.base, top: t.at, vac: t.tag === "notch" }; });
  const c = a.c ?? [Math.round(dogs.reduce((s, d) => s + d.base[0], 0) / dogs.length), Math.round(dogs.reduce((s, d) => s + d.base[1], 0) / dogs.length)];
  return { ...a, dogs, c, vac: dogs.filter((d) => d.vac).length, known: a.dogs.length > 0 };
});
type A = (typeof AREAS)[number];
const KNOWN = AREAS.filter((a) => a.known);
const SUM = { n: KNOWN.reduce((s, a) => s + a.dogs.length, 0), vac: KNOWN.reduce((s, a) => s + a.vac, 0), bites: KNOWN.reduce((s, a) => s + a.bites, 0) };
const MON = ["Apr", "May", "Jun", "Jul", "Aug", "Sep"];

function Spark({ s }: { s: number[] }) {
  const top = Math.max(3, ...s), x = (i: number) => 8 + i * 36.8, y = (v: number) => Math.round((40 - (v / top) * 32) * 10) / 10;
  const d = s.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join(" ");
  return (
    <svg className="dr-iv-spark" viewBox="0 0 200 58" aria-hidden focusable="false">
      <path className="is-area" d={`${d} L${x(5)} 40 L${x(0)} 40 Z`} /><path className="is-line" d={d} />
      {s.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r={i === 5 ? 3.6 : 2} />)}
      {MON.map((m, i) => <text key={m} x={x(i)} y="54">{m}</text>)}
    </svg>
  );
}

export function DrInvestigate() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root);
  const [sel, setSel] = useState<string | null>("banyan");
  const [dog, setDog] = useState<string | null>(null);
  const a = AREAS.find((x) => x.id === sel) as A | undefined;
  const d = a?.dogs.find((x) => x.id === dog);
  const open = (id: string | null) => { setSel(id); setDog(null); };

  return (
    <div ref={root} className={`dr-iv${seen ? " is-in" : ""}`}>
      <div className="dr-iv-map">
        <div className="dr-iv-box" style={{ aspectRatio: `${M.w} / ${M.h}` }}>
          <Painting name="hospital" sizes="(max-width: 960px) 100vw, 60vw" />
          <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
            <defs><pattern id="dr-iv-hatch" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="11" stroke="#11243f" strokeWidth="2.6" opacity="0.45" /></pattern></defs>
            {AREAS.map((x, i) => (
              <ellipse key={x.id} className={`dr-iv-area${x.known ? "" : " is-gap"}${sel === x.id ? " is-on" : ""}`} style={{ "--i": i, ...(x.known ? null : { fill: "url(#dr-iv-hatch)" }) } as CSSProperties}
                cx={x.c[0]} cy={x.c[1]} rx={R.rx} ry={R.ry} onClick={() => open(x.id)} />
            ))}
            {a?.dogs.map((x) => <ellipse key={x.id} className={`dr-iv-dog${x.vac ? " is-vac" : ""}${dog === x.id ? " is-on" : ""}`} cx={x.base[0]} cy={x.base[1]} rx="22" ry="13.6" />)}
          </svg>
          <div className="dr-iv-tags">
            {AREAS.map((x) => (
              <button key={x.id} type="button" className={`dr-iv-n${x.known ? "" : " is-gap"}`} style={at(M, [x.c[0], x.c[1] + (x.known ? R.ry * 0.62 : 0)])} aria-pressed={sel === x.id} onClick={() => open(x.id)}
                aria-label={x.known ? `${x.name}: ${x.dogs.length} animals on record. Open.` : `${x.name}: not surveyed. Open.`}>
                <b>{x.known ? x.dogs.length : "?"}</b><span>{x.name}</span>
              </button>
            ))}
            {d ? <span className="sy-tag is-id dr-iv-pin" style={at(M, [d.top[0], d.top[1] - 12])} aria-hidden>{d.code}</span> : null}
          </div>
        </div>
      </div>

      <article className="dr-iv-panel" aria-live="polite">
        <nav className="dr-iv-crumbs" aria-label="Where you are">
          <button type="button" onClick={() => open(null)} aria-current={!a ? "true" : undefined}>Ward 12</button>
          {a ? <><ChevronRight size={13} aria-hidden /><button type="button" onClick={() => setDog(null)} aria-current={!d ? "true" : undefined}>{a.name}</button></> : null}
          {d ? <><ChevronRight size={13} aria-hidden /><span aria-current="true" className="sy-code">{d.code}</span></> : null}
        </nav>

        {!a ? (
          <div className="dr-iv-body" key="ward">
            <p className="dr-iv-big"><b>{SUM.n}</b><span>animals on record in this view</span></p>
            <dl className="dr-iv-stats"><div><dt>Vaccinated</dt><dd>{SUM.vac}</dd></div><div><dt>Bite reports</dt><dd>{SUM.bites}</dd></div><div><dt>Areas surveyed</dt><dd>{KNOWN.length} of {AREAS.length}</dd></div></dl>
            <p className="dr-iv-h">The total is these areas</p>
            <ul className="dr-iv-list">{AREAS.map((x) => <li key={x.id}><button type="button" onClick={() => open(x.id)}><span><b>{x.name}</b><small>{x.known ? `${x.vac} of ${x.dogs.length} vaccinated` : "Not surveyed. No figure."}</small></span><em>{x.known ? x.dogs.length : "?"}</em><ArrowRight size={14} aria-hidden /></button></li>)}</ul>
          </div>
        ) : !a.known ? (
          <div className="dr-iv-body" key={a.id}>
            <p className="dr-iv-big is-gap"><b>?</b><span>Not surveyed</span></p>
            <p className="dr-iv-note">Nobody has recorded this area, so Drishti shows no figure for it. It is not counted as zero, and it is not in the ward&apos;s total.</p>
            <p className="dr-iv-note">A first visit replaces the hatching with records.</p>
            <Link className="sy-link" href="/platforms/chakra">Plan field work in Chakra<ArrowRight size={15} aria-hidden /></Link>
          </div>
        ) : d ? (
          <div className="dr-iv-body" key={d.id}>
            <p className="dr-iv-big is-rec"><b className="sy-code">{d.code}</b><span>One animal, at {a.name.toLowerCase()}</span></p>
            <dl className="dr-iv-rows">
              <div><dt>Rabies vaccine</dt><dd>{d.vac ? <em className="sy-v is-ok">On record</em> : <em className="sy-v is-none">Not recorded</em>}</dd></div>
              <div><dt>Last seen</dt><dd>{a.visit.split(",")[0]}</dd></div>
              <div><dt>Public view</dt><dd>The area only, never this spot</dd></div>
            </dl>
            <Link className="sy-link" href="/platforms/sangam#explore">Open the full record in Sangam<ArrowRight size={15} aria-hidden /></Link>
          </div>
        ) : (
          <div className="dr-iv-body" key={a.id}>
            <p className="dr-iv-big"><b>{a.dogs.length}</b><span>{a.dogs.length === 1 ? "animal" : "animals"} on record</span></p>
            <dl className="dr-iv-stats"><div><dt>Vaccinated</dt><dd>{a.vac}</dd></div><div><dt>Bite reports</dt><dd>{a.bites}</dd></div><div><dt>Last visit</dt><dd className="is-s">{a.visit.split(",")[0]}</dd></div></dl>
            <p className="dr-iv-h">Records by month</p>
            <Spark s={a.trend} />
            <p className="dr-iv-h">The records</p>
            <ul className="dr-iv-list">{a.dogs.map((x) => <li key={x.id}><button type="button" onClick={() => setDog(x.id)}><span><b className="sy-code">{x.code}</b><small>{x.vac ? "Vaccinated" : "Vaccination not recorded"}</small></span><ArrowRight size={14} aria-hidden /></button></li>)}</ul>
          </div>
        )}
        <p className="dr-iv-foot">Demo data, counted from the painting</p>
      </article>
    </div>
  );
}
