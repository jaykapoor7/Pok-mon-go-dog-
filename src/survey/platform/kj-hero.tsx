"use client";

/* Kaju's opening picture: a question asked of the painted ward.

   A prompt types itself; Kaju rings the records it reads; the result is
   drawn on the painting (links between records, an area, a flagged
   claim and a route); and an answer arrives with the records it cites.
   Three questions, one for each platform Kaju works in. The chips
   choose one; it waits while pointed at or focused; with reduced motion
   it is the finished answer and never plays. */

import { useRef, type CSSProperties, type ReactNode } from "react";
import { ArrowUp, Check, FileText, MapPin, PawPrint, ShieldCheck } from "lucide-react";
import { KajuFace } from "@/kaju/Kaju";
import { arc, at, projector, ring } from "../geo";
import { Painting } from "../Painting";
import { Glyph } from "../PlatformBits";
import type { PlatformId } from "../platforms";
import { manifest, thing } from "../fx/Scene";
import { CLAIMS, DOG, PACKAGE } from "../story";
import { useSteps, useTyped } from "./ck-steps";

const M = manifest("banyan");
const T = (id: string) => thing(M, id);
const DOGS = M.animals.filter((a) => a.kind === "dog" || a.id.startsWith("d-"));
const dog = T("d-banyan-1"), team = T("team-1"), plot = T("plot"), street = T("d-market-1");
const R = ring(M, 1.5), AREA = ring(M, 8.5), PC = projector(M)(-14, 19);

type Cite = { icon: typeof PawPrint; code: string; label: string; tag: string; tone: string };
type Ask = { pf: PlatformId; chip: string; q: string; reading: string; read: string; answer: ReactNode; cites: Cite[]; prepared: string };
const ASKS: Ask[] = [
  { pf: "sangam", chip: "Investigate a record", q: "Show everything on record for the dog at the banyan.", reading: "Reading the animal and its linked records", read: "Read 1 animal, 4 linked records",
    answer: <><b>{DOG.id}</b>, a brown female. Sterilised and vaccinated on {DOG.sterilised}. A bite report on market street may concern her.</>,
    cites: [{ icon: PawPrint, code: DOG.id, label: "Animal, 3 sources", tag: "Record", tone: "is-blue" }, { icon: MapPin, code: "Bite report", label: "Market street, 28 Aug", tag: "To confirm", tone: "is-warn" }],
    prepared: "Kaju does not link them. A coordinator confirms." },
  { pf: "drishti", chip: "Build a map layer", q: "Where is a vaccination round due?", reading: "Reading vaccination records, area by area", read: `Read ${DOGS.length} animals on record`,
    answer: <>At the <b>vacant plot</b>: 3 dogs on record, 1 with a vaccination recorded. Areas with no survey carry no figure.</>,
    cites: [{ icon: MapPin, code: "Vacant plot", label: "3 on record, 1 vaccinated", tag: "Due", tone: "is-warn" }, { icon: FileText, code: "Layer", label: "Vaccination due, by area", tag: "Draft", tone: "" }],
    prepared: "Layer and visit list prepared. A coordinator assigns the round." },
  { pf: "chakra", chip: "Check the claims", q: "Which September claims are missing evidence?", reading: `Checking ${CLAIMS.length} claims in ${PACKAGE.ref}`, read: `Checked ${CLAIMS.length} claims, 5 pieces of evidence each`,
    answer: <><b>1 of {CLAIMS.length} claims</b> is missing evidence. ABC-0924 has no release photo. A visit to the banyan would close it.</>,
    cites: [{ icon: ShieldCheck, code: "ABC-0924", label: "Release photo not recorded", tag: "Evidence", tone: "is-warn" }, { icon: PawPrint, code: DOG.id, label: `Released ${DOG.released}, the banyan`, tag: "Animal", tone: "is-blue" }],
    prepared: "Note to the operator drafted. An officer sends it." },
];
const PH = 4;
const on = (b: boolean) => (b ? " is-on" : "");
const iv = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

export function KjHero() {
  const ref = useRef<HTMLDivElement>(null);
  const { step, go, hold } = useSteps(ref, ASKS.length * PH, [2300, 1500, 1700, 5600, 2300, 1500, 1700, 5600, 2300, 1500, 1700, 5600], { first: 3800 });
  const k = Math.floor(step / PH), ph = step % PH, a = ASKS[k];
  const typed = useTyped(a.q, ph === 0);
  const pin = (p: number[], dy = 12) => at(M, [p[0], p[1] - dy]) as CSSProperties;
  const lay = (i: number, n: number) => on(k === i && ph >= n);

  return (
    <div ref={ref} className="kj-hero" data-ask={k} data-ph={ph} {...hold}>
      <div className="kj-hero-box" style={{ aspectRatio: `${M.w} / ${M.h}` }}>
        <Painting name="banyan" sizes="(max-width: 960px) 110vw, 62vw" eager />
        <svg viewBox={`0 0 ${M.w} ${M.h}`} aria-hidden focusable="false">
          {/* Sangam: one animal and the records linked to it */}
          <path className={`kj-link${lay(0, 2)}`} pathLength={1} d={arc(dog.base, team.base, 0.2)} />
          <path className={`kj-link${lay(0, 2)}`} style={iv(1)} pathLength={1} d={arc(dog.base, street.base, 0.34)} />
          <path className={`kj-link${lay(0, 2)}`} style={iv(2)} pathLength={1} d={arc(dog.base, T("feeder").base, 0.9)} />
          <ellipse className={`kj-ring is-flame${lay(0, 1)}`} cx={dog.base[0]} cy={dog.base[1]} rx={R.rx * 1.5} ry={R.ry * 1.5} />
          {[team, street, T("feeder")].map((t, i) => <ellipse key={t.id} className={`kj-ring${lay(0, 2)}`} style={iv(i + 2)} cx={t.base[0]} cy={t.base[1]} rx={R.rx} ry={R.ry} />)}
          {/* Drishti: every animal read, then the area where a round is due */}
          <ellipse className={`kj-area${lay(1, 2)}`} cx={PC[0]} cy={PC[1]} rx={AREA.rx} ry={AREA.ry} />
          {DOGS.map((d, i) => <ellipse key={d.id} className={`kj-ring${d.tag === "notch" ? " is-neem" : ""}${lay(1, 1)}`} style={iv(i)} cx={d.base[0]} cy={d.base[1]} rx={R.rx} ry={R.ry} />)}
          {/* Chakra: the claimed animals, the one with a gap, and the visit that closes it */}
          <path className={`kj-link is-route${lay(2, 2)}`} pathLength={1} d={arc(team.base, dog.base, 0.22)} />
          {DOGS.filter((d) => d.tag === "notch").map((d, i) => <ellipse key={d.id} className={`kj-ring${d.id === dog.id ? " is-flame" : " is-neem"}${lay(2, 1)}`} style={iv(i)} cx={d.base[0]} cy={d.base[1]} rx={R.rx * 1.3} ry={R.ry * 1.3} />)}
        </svg>
        <div className="kj-pins" aria-hidden>
          <span className={`sy-tag is-id${lay(0, 1)}`} style={pin(dog.at)}>{DOG.id}</span>
          <span className={`sy-tag${lay(0, 2)}`} style={pin(team.at)}>Field visit, 28 Aug</span>
          <span className={`sy-tag is-flame${lay(0, 2)}`} style={pin(street.at, 16)}>Bite report, to confirm</span>
          <span className={`sy-tag is-flame${lay(1, 2)}`} style={pin([PC[0], PC[1] - AREA.ry], 2)}>Vacant plot: 1 of 3 vaccinated</span>
          <span className={`sy-tag is-flame${lay(2, 2)}`} style={pin(dog.at)}>ABC-0924: no release photo</span>
          <span className={`sy-tag${lay(2, 1)}`} style={pin(T("d-banyan-3").at)}>ABC-0923</span>
          <span className={`sy-tag${lay(2, 1)}`} style={pin(T("d-plot-2").at)}>ABC-0926</span>
          <span className="sy-name" style={pin(plot.at, 86)}>Vacant plot</span>
        </div>
      </div>

      <div className="kj-prompt">
        <span className="kj-face" aria-hidden><KajuFace size={30} /></span>
        <p className="kj-q" aria-hidden>{typed}{ph === 0 ? <i /> : null}</p>
        <p className="sy-vh">{a.q}</p>
        <span className="kj-send" aria-hidden><ArrowUp size={14} /></span>
        <p className={`kj-status${ph > 0 ? " is-busy" : ""}`}>{ph >= 2 ? <><Check size={11} strokeWidth={3} aria-hidden />{a.read}</> : ph === 1 ? <><b aria-hidden />{a.reading}</> : "Signed in as a coordinator"}</p>
      </div>

      <div className={`sy-card kj-answer${ph === 3 ? " is-on" : ""}`} key={k}>
        <p className="kj-answer-t">{a.answer}</p>
        <ul>
          {a.cites.map((c) => <li key={c.code}><c.icon size={14} aria-hidden /><span><b>{c.code}</b><small>{c.label}</small></span><em className={`sy-v ${c.tone}`}>{c.tag}</em></li>)}
        </ul>
        <p className="kj-prep">{a.prepared}</p>
      </div>

      <div className="kj-chips" role="group" aria-label="Questions to try">
        {ASKS.map((x, i) => <button key={x.chip} type="button" data-pf={x.pf} aria-pressed={k === i} onClick={() => go(i * PH + (window.matchMedia("(prefers-reduced-motion: reduce)").matches ? PH - 1 : 0), true)}><Glyph id={x.pf} size={18} /><span>{x.chip}</span></button>)}
      </div>
    </div>
  );
}
