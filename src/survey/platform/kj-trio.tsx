"use client";

/* Kaju at work in the other three platforms: three small pictures that
   play. In Sangam it notices two records that look like one animal; in
   Drishti it builds a map layer; in Chakra it checks a claim before an
   officer opens it. Each ends on something prepared for a person. */

import { useRef, type CSSProperties, type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, Check, Layers, TriangleAlert } from "lucide-react";
import { ring } from "../geo";
import { Painting } from "../Painting";
import { Glyph } from "../PlatformBits";
import type { PlatformId } from "../platforms";
import { manifest } from "../fx/Scene";
import { CHECKS, CLAIMS, RATE, rupees } from "../story";
import { useSteps } from "./ck-steps";

const iv = (n: number) => ({ ["--i" as string]: n }) as CSSProperties;

function Card({ pf, title, line, href, go, ms, children }: { pf: PlatformId; title: string; line: string; href: string; go: string; ms: number[]; children: (step: number) => ReactNode }) {
  const ref = useRef<HTMLLIElement>(null);
  const { step, hold } = useSteps(ref, 4, ms, { first: 1600 });
  return (
    <li ref={ref} data-pf={pf} {...hold}>
      <div className={`kj-mini kj-mini-${pf}`} data-step={step} aria-hidden>{children(step)}</div>
      <p className="kj-trio-k"><Glyph id={pf} size={18} />In {pf[0].toUpperCase() + pf.slice(1)}</p>
      <h3 className="fx-h3">{title}</h3>
      <p className="fx-p">{line}</p>
      <Link className="sy-link" href={href}>{go}<ArrowRight size={15} aria-hidden /></Link>
    </li>
  );
}

/* Sangam: two records, entered by two phones four minutes apart */
const TWIN: [string, string, string][] = [["Coat", "Black, white socks", "Black, white socks"], ["Place", "Market street", "Market street"], ["First seen", "1 Sep, 7:10 am", "1 Sep, 7:14 am"], ["Entered by", "Team 1", "Team 2"]];
function Twin({ step }: { step: number }) {
  return (
    <>
      <p className={`kj-twin-eq${step >= 2 ? " is-on" : ""}`}><span>3 fields match</span></p>
      <div className="kj-twin">
        {[0, 1].map((s) => (
          <div key={s} className="kj-rec">
            <b className="sy-code">{s ? "SP-D-Q7RX2B" : "SP-D-M38KQT"}</b>
            <dl>{TWIN.map(([k, a, b], n) => <div key={k} className={step >= 1 && n < 3 ? "is-match" : undefined} style={iv(n)}><dt>{k}</dt><dd>{s ? b : a}</dd></div>)}</dl>
          </div>
        ))}
      </div>
      <p className={`kj-mini-foot${step >= 3 ? " is-on" : ""}`}><b>Possible duplicate.</b> Merge drafted for a coordinator.</p>
    </>
  );
}

/* Drishti: a layer, built on the painted plot */
const PM = manifest("plot");
const PR = ring(PM, 1.5), PA = ring(PM, 8);
const PDOGS = PM.animals;
function LayerMini({ step }: { step: number }) {
  return (
    <>
      <div className="kj-lmap" style={{ aspectRatio: `${PM.w} / ${PM.h}` }}>
        <Painting name="plot" sizes="(max-width: 700px) 100vw, 420px" scale={false} />
        <svg viewBox={`0 0 ${PM.w} ${PM.h}`} focusable="false">
          <ellipse className={`kj-area${step >= 2 ? " is-on" : ""}`} cx="770" cy="650" rx={PA.rx} ry={PA.ry} />
          {PDOGS.map((d, n) => <ellipse key={d.id} className={`kj-ring${d.tag === "notch" ? " is-neem" : ""}${step >= 1 ? " is-on" : ""}`} style={iv(n)} cx={d.base[0]} cy={d.base[1]} rx={PR.rx} ry={PR.ry} />)}
        </svg>
      </div>
      <p className="kj-layers"><Layers size={13} /><span>Animals on record</span><span className={step >= 3 ? "is-on" : "is-off"}>Vaccination due<em>New</em></span></p>
    </>
  );
}

/* Chakra: one claim, checked before an officer opens it */
const C = CLAIMS[6];
function Precheck({ step }: { step: number }) {
  return (
    <>
      <div className="kj-pre">
        <p><b className="sy-code">{C.ref}</b><span>{rupees(C.amount)}</span></p>
        <ol>{CHECKS.map((t, n) => <li key={t} className={`${step >= 1 ? "is-on" : ""}${C.fails === n ? " is-bad" : ""}`} style={iv(n)}><i>{C.fails === n ? <TriangleAlert size={9} /> : <Check size={9} strokeWidth={3.4} />}</i></li>)}</ol>
        <p className={`kj-pre-why${step >= 2 ? " is-on" : ""}`}>Claimed {rupees(C.amount)}. The rate for one sterilisation is {rupees(RATE)}.</p>
      </div>
      <p className={`kj-mini-foot${step >= 3 ? " is-on" : ""}`}><b>7 of 8 pass.</b> Note drafted for the officer.</p>
    </>
  );
}

export function KjTrio() {
  return (
    <ul className="kj-trio">
      <Card pf="sangam" title="Spots the record entered twice" line="Kaju compares new records with what is already held and flags the ones that look like the same animal. It never merges them itself." href="/platforms/sangam" go="Explore Sangam" ms={[1300, 1700, 1500, 4200]}>{(s) => <Twin step={s} />}</Card>
      <Card pf="drishti" title="Builds the map you asked for" line="Ask where a round is due and Kaju reads the records by area, draws the layer and says which areas it could not count." href="/platforms/drishti" go="Explore Drishti" ms={[1500, 1500, 1700, 4600]}>{(s) => <LayerMini step={s} />}</Card>
      <Card pf="chakra" title="Checks the claim first" line="Every claim is tested against its evidence and its rate before an officer opens it. Kaju drafts the note. The officer decides." href="/platforms/chakra" go="Explore Chakra" ms={[1100, 2100, 1600, 4000]}>{(s) => <Precheck step={s} />}</Card>
    </ul>
  );
}
