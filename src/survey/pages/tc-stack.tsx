"use client";

/* /platform, the opening: the four platforms lifted off one painted
   place. The ward is the painted plate; Sangam, Drishti, Chakra and Kaju
   are drawn above it as thin sheets in the plate's own coordinates and
   lifted straight up, which in this projection is exactly what height
   looks like. So a record on Sangam hangs on a plumb line over the dog
   it describes, an area on Drishti sits over the dogs it counts, a route
   on Chakra runs where the van will drive, and Kaju's marks reach down
   through every sheet to the ground.

   The tabs play through the four by themselves (pause, or choose one).
   The open platform's sheet takes its colour; the card is its panel.
   With reduced motion the sheets are shown already lifted and nothing
   plays. Adapted from the homepage's Stack (src/survey/Stack.tsx). */

import Link from "next/link";
import { useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";
import plateJson from "../art/plate.json";
import { Btn } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { arc, lattice, type Area, type Man, type Pt } from "../geo";
import { Painting } from "../Painting";
import { Glyph } from "../PlatformBits";
import { PLATFORMS, type PlatformId } from "../platforms";
import { PF_DOES, PF_ROLE } from "../platform/lines";
import { AutoTabs, Hero, pct } from "./cw";

type Thing = { id: string; at: number[]; base: number[]; map: number[]; kind?: string; tag?: string; poly?: number[][] };
const M = plateJson as unknown as Man & { places: Thing[]; animals: Thing[]; people: Thing[]; roads: { w: number; poly: number[][] }[]; plate: number[][] };
const by = (list: Thing[], id: string) => list.find((x) => x.id === id) as Thing;
const DOGS = M.animals.filter((a) => a.kind === "dog");
const pts = (p: number[][]) => p.map((q) => `${q[0]},${q[1]}`).join(" ");

const LIFT = 240;                         // one sheet's rise, in the painting's own pixels
const TOP = 4 * LIFT - 150;               // room above the painting for the four sheets
const BOX = { w: M.w, h: M.h + TOP - 24 };
const PLANE = pts(M.plate);
const C = (i: number): Pt => [M.plate[i][0], M.plate[i][1]];
const L = C(3);

/* the plate's ground, in metres: the same rectangle the painter was given */
const RECT = { x0: -78, y0: -62, x1: 84, y1: 57 };
const inside = (a: Area) => a.map[0] > RECT.x0 + 9 && a.map[0] < RECT.x1 - 9 && a.map[1] > RECT.y0 + 7 && a.map[1] < RECT.y1 - 7;
const unsurveyed = (a: Area) => a.map[0] > 26 && a.map[1] < -30;
const GRID = lattice(M, DOGS, 12, [-9, -15]);
const AREAS = GRID.cover(inside);

const office = by(M.people, "clerk"), centre = by(M.places, "abc"), patient = by(M.people, "patient"), van = by(M.places, "van"), plot = by(M.places, "plot"), subject = by(M.animals, "d-banyan-3");
const HOUSES = ["office", "hospital", "abc"].map((id) => by(M.places, id)).filter((p) => p?.poly);
const DUE: Pt = [plot.base[0] + 30, plot.base[1] + 30];
const SPARKS: Pt[] = [[office.base[0], office.base[1]], [subject.base[0], subject.base[1]], DUE];

const ORDER: PlatformId[] = ["sangam", "drishti", "chakra", "kaju"];
const pf = (id: PlatformId) => PLATFORMS.find((p) => p.id === id)!;


function Sheet({ id, k, children }: { id: PlatformId; k: number; children: React.ReactNode }) {
  return (
    <g className="tc-ly" data-ly={id} style={{ "--k": k, "--y": `${-k * LIFT}px` } as CSSProperties}>
      {[0, 1, 2, 3].map((i) => <line key={i} className="tc-post" x1={C(i)[0]} y1={C(i)[1]} x2={C(i)[0]} y2={C(i)[1] + LIFT} />)}
      <g className="tc-ly-in">
        <polygon className="tc-plane" points={PLANE} />
        {children}
      </g>
    </g>
  );
}

function Drawing({ on }: { on: PlatformId }) {
  return (
    <Reveal className="tc-st" state={on}>
      <div className="tc-st-box" style={{ aspectRatio: `${BOX.w} / ${BOX.h}` }}>
        <Painting name="plate" sizes="(max-width: 960px) 100vw, 60vw" eager className="tc-st-plate" />
        <svg viewBox={`0 ${-TOP} ${BOX.w} ${BOX.h}`} aria-hidden focusable="false">
          <defs>
            <clipPath id="tc-plane-clip"><polygon points={PLANE} /></clipPath>
            <pattern id="tc-hatch" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="11" stroke="#11243f" strokeWidth="2.4" opacity="0.45" /></pattern>
          </defs>

          {/* Sangam: one record for every animal, person and institution, each on a plumb line over the painted thing */}
          <Sheet id="sangam" k={1}>
            <g clipPath="url(#tc-plane-clip)">{M.roads.map((r, i) => <polygon key={i} className="tc-road" points={pts(r.poly)} />)}</g>
            {HOUSES.map((h) => <polygon key={h.id} className="tc-house" points={pts(h.poly as number[][])} />)}
            {M.people.map((p) => <g key={p.id}><line className="tc-plumb" x1={p.base[0]} y1={p.base[1]} x2={p.base[0]} y2={p.base[1] + LIFT} /><rect className="tc-person" x={p.base[0] - 7} y={p.base[1] - 7} width="14" height="14" /></g>)}
            {DOGS.map((d) => <g key={d.id}><line className="tc-plumb is-dog" x1={d.base[0]} y1={d.base[1]} x2={d.base[0]} y2={d.base[1] + LIFT} /><circle className={`tc-dot${d.tag === "notch" ? " is-done" : ""}`} cx={d.base[0]} cy={d.base[1]} r="11" /></g>)}
          </Sheet>

          {/* Drishti: the records read by area; what nobody surveyed is hatched, never zero */}
          <Sheet id="drishti" k={2}>
            {AREAS.filter((a) => a.n || unsurveyed(a)).map((a) => { const hatch = !a.n; return <ellipse key={a.key} className={`tc-cell is-n${Math.min(a.n, 3)}${hatch ? " is-hatch" : ""}`} style={hatch ? { fill: "url(#tc-hatch)" } : undefined} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} />; })}
          </Sheet>

          {/* Chakra: the work sent where the record says it is due, and checked on its way to the office */}
          <Sheet id="chakra" k={3}>
            <ellipse className="tc-due" cx={plot.base[0]} cy={plot.base[1] + 20} rx={GRID.rx * 1.2} ry={GRID.ry * 1.2} />
            <path className="tc-go" d={arc([centre.at[0] + 40, centre.at[1] + 40], office.base, 0.2)} />
            <path className="tc-go" d={arc(patient.base, [subject.base[0] + 14, subject.base[1]], 0.3)} />
            <path className="tc-go is-flame" d={arc(van.base, DUE, 0.22)} />
            <circle className="tc-end" cx={office.base[0]} cy={office.base[1]} r="11" />
            <circle className="tc-end" cx={subject.base[0] + 14} cy={subject.base[1]} r="11" />
            <circle className="tc-end is-flame" cx={DUE[0]} cy={DUE[1]} r="11" />
          </Sheet>

          {/* Kaju: three things it noticed, each read straight down through every sheet to the ground */}
          <Sheet id="kaju" k={4}>
            {SPARKS.map((s, i) => <line key={`r${i}`} className="tc-read" x1={s[0]} y1={s[1]} x2={s[0]} y2={s[1] + 4 * LIFT} />)}
            {SPARKS.map((s, i) => i ? <path key={`l${i}`} className="tc-link" d={arc(SPARKS[i - 1], s, 0.25)} /> : null)}
            {SPARKS.map((s, i) => <path key={`s${i}`} className="tc-spark" transform={`translate(${s[0]} ${s[1]})`} d="M0 -26 L5.5 -5.5 L26 0 L5.5 5.5 L0 26 L-5.5 5.5 L-26 0 L-5.5 -5.5 Z" />)}
          </Sheet>
        </svg>

        {/* each sheet's name, at its near corner */}
        <div className="tc-names" aria-hidden>
          {ORDER.map((id, i) => (
            <span key={id} className="tc-name" data-ly={id} style={{ left: pct(L[0], BOX.w), top: pct(L[1] + TOP - (i + 1) * LIFT, BOX.h), "--k": i + 1 } as CSSProperties}>{pf(id).name}</span>
          ))}
          <span className="tc-name is-ground" style={{ left: pct(L[0], BOX.w), top: pct(L[1] + TOP + 10, BOX.h) }}>The place</span>
        </div>
      </div>
    </Reveal>
  );
}

export function TcStack() {
  const [i, setI] = useState(0);
  const on = ORDER[i];
  const p = pf(on);
  return (
    <Hero name="Platform architecture" className="tc-hero" eyebrow="Platform architecture"
      title="Platform architecture"
      lede="Four platforms read and write one store of typed, permissioned records, so a value entered in the field is the value an analyst maps, a reviewer approves and Kaju cites."
      actions={<><Btn href="/demo">Request a demo</Btn><a href="#ontology" className="sy-btn is-line">The record model</a></>}
      tabs={<AutoTabs id="tc-pf" label="The four platforms" on={i} set={setI} dur={6500} tabs={ORDER.map((id) => ({ key: id, name: pf(id).name, sub: PF_ROLE[id], pf: id }))} />}
      art={
        <div className="tc-art">
          <Drawing on={on} />
          <div id="tc-pf-panel" role="tabpanel" aria-labelledby={`tc-pf-t${i}`} className="sy-card tc-card" data-pf={on} key={on}>
            <header><b><Glyph id={on} size={18} />{p.name}</b><span className="tc-role">{PF_ROLE[on]}</span></header>
            <p>{PF_DOES[on]}</p>
            <Link className="sy-link tc-more" href={p.href}>About {p.name}<ArrowRight size={14} aria-hidden /></Link>
          </div>
        </div>
      } />
  );
}
