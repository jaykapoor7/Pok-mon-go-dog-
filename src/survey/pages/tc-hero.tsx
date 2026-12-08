/* /platform, the opening picture: the painted ward standing on the six
   layers of the foundation, drawn as slabs under its own ground, with
   the four platforms pinned to the places they work in and one record
   that all four read. Everything is placed from the plate's manifest. */

import Link from "next/link";
import type { CSSProperties } from "react";
import plateJson from "../art/plate.json";
import { Reveal } from "../fx/Reveal";
import { Painting } from "../Painting";
import { Glyph } from "../PlatformBits";
import { PLATFORMS, type PlatformId, type Stage } from "../platforms";
import { DOG } from "../story";

type Place = { id: string; at: number[] };
const M = plateJson as unknown as { w: number; h: number; plate: number[][]; places: Place[] };
const place = (id: string) => M.places.find((p) => p.id === id) as Place;

/* The slabs, from just under the ground down to the bedrock. */
export const SLABS: { name: string; stage: Stage }[] = [
  { name: "Authorised actions", stage: "live" },
  { name: "Permissions", stage: "live" },
  { name: "Provenance", stage: "live" },
  { name: "Events and history", stage: "live" },
  { name: "Persistent identity", stage: "building" },
  { name: "One ontology", stage: "building" },
];
const T = 46, GAP = 13, START = 62;               // a slab's thickness, the air between two, and the first one's drop below the ground
const H = M.h + START + SLABS.length * (T + GAP) + 6;
const [, R, B, L] = M.plate;
const r = (n: number) => Math.round(n * 10) / 10;
const face = (a: number[], b: number[], y: number) => `${r(a[0])},${r(a[1] + y)} ${r(b[0])},${r(b[1] + y)} ${r(b[0])},${r(b[1] + y + T)} ${r(a[0])},${r(a[1] + y + T)}`;
const TILT = r((Math.atan2(B[1] - L[1], B[0] - L[0]) * 180) / Math.PI);

const PINS: { pf: PlatformId; at: string; rise: number }[] = [
  { pf: "chakra", at: "office", rise: 150 },
  { pf: "drishti", at: "banyan", rise: 235 },
  { pf: "sangam", at: "hospital", rise: 104 },
  { pf: "kaju", at: "abc", rise: 60 },
];
const ORDER: PlatformId[] = ["sangam", "drishti", "chakra", "kaju"];
const ROWS: [PlatformId, string][] = [
  ["sangam", "One record, every source kept"],
  ["drishti", "Counted in the banyan area"],
  ["chakra", "Claim ABC-0924, in review"],
  ["kaju", "Missing photo flagged for a person"],
];

export function TcHero() {
  return (
    <Reveal className="tc-hero">
      <div className="tc-hero-box" style={{ aspectRatio: `${M.w} / ${H}` }}>
        <Painting name="plate" sizes="(max-width: 960px) 110vw, 62vw" eager />
        <svg viewBox={`0 0 ${M.w} ${H}`} aria-hidden focusable="false">
          {SLABS.map((s, i) => { const y = START + i * (T + GAP); const mid = [L[0] + 0.1 * (B[0] - L[0]), L[1] + 0.1 * (B[1] - L[1]) + y + T - 13]; return (
            <g key={s.name} className={`tc-slab is-${s.stage}`} style={{ "--i": i } as CSSProperties}>
              <polygon className="tc-slab-l" points={face(L, B, y)} />
              <polygon className="tc-slab-r" points={face(B, R, y)} />
              <g transform={`translate(${r(mid[0])} ${r(mid[1])}) rotate(${TILT}) skewX(${TILT})`}>
                <circle className="tc-slab-dot" cx="-22" cy="-9" r="8" />
                <text className="tc-slab-t" x="0" y="0">{s.name}</text>
              </g>
            </g>
          ); })}
          {PINS.map((p) => { const a = place(p.at).at; return <line key={p.pf} className="tc-plumb" style={{ "--i": ORDER.indexOf(p.pf) } as CSSProperties} x1={a[0]} y1={a[1] - 6} x2={a[0]} y2={a[1] - p.rise} />; })}
        </svg>
        {PINS.map((p) => { const a = place(p.at).at; const i = ORDER.indexOf(p.pf); const pf = PLATFORMS.find((x) => x.id === p.pf)!; return (
          <Link key={p.pf} href={pf.href} className="tc-pin" data-pf={p.pf} style={{ left: `${r((a[0] / M.w) * 100)}%`, top: `${r(((a[1] - p.rise) / H) * 100)}%`, "--i": i } as CSSProperties}>
            <Glyph id={p.pf} size={20} /><b>{pf.name}</b>
          </Link>
        ); })}
      </div>
      <div className="sy-card tc-hero-card">
        <header><b className="sy-code">{DOG.id}</b><span className="tc-one">One record</span></header>
        <ul>{ROWS.map(([pf, line], i) => <li key={pf} data-pf={pf} style={{ "--i": i } as CSSProperties}><Glyph id={pf} size={16} /><span>{line}</span></li>)}</ul>
      </div>
      <ul className="tc-hero-key" aria-label="The six layers of the foundation">
        {[...SLABS].reverse().map((s) => <li key={s.name} className={`is-${s.stage}`}><i aria-hidden />{s.name}</li>)}
      </ul>
    </Reveal>
  );
}
