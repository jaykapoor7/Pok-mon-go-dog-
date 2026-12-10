/* /vision: what Junewell is for, said briefly. Real-world data lies in
   pieces; the company builds the infrastructure that joins it, finds
   what it means and turns that into action by institutions. It starts
   where the need is concrete, and the horizon, a strip of paper painted
   in from the left, says honestly what is live today, what comes next
   and what is later. Solid is in place, dashed is being readied, dotted
   is not begun. /our-story tells
   how the company began and where it stands; this page does not repeat
   it. */

import type { CSSProperties } from "react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { FxCta, FxHero, FxPage, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { Glyph } from "../PlatformBits";
import { platform, type PlatformId } from "../platforms";
import "./vs.css";

const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* Four places the same world is written down, none of them joined to the next. */
function Pieces() {
  return (
    <Reveal className="vs-pieces">
      <ul aria-label="Where real-world data is kept today">
        <li style={V(0)}>
          <svg viewBox="0 0 200 130" aria-hidden focusable="false"><g className="vs-ink">{[26, 46, 66, 86, 106].map((y) => <line key={y} x1="14" x2="186" y1={y} y2={y} />)}<line x1="48" x2="48" y1="12" y2="118" /><line x1="132" x2="132" y1="12" y2="118" /></g><g className="vs-hand">{[[58, 40, 60], [58, 60, 44], [58, 80, 66], [142, 40, 28], [142, 80, 34], [20, 40, 18], [20, 60, 18], [20, 80, 18]].map(([x, y, w], i) => <line key={i} x1={x} x2={x + w} y1={y} y2={y} />)}</g></svg>
          <b>Registers</b>
        </li>
        <li style={V(1)}>
          <svg viewBox="0 0 200 130" aria-hidden focusable="false"><g className="vs-ink">{[20, 42, 64, 86, 108].map((y) => <line key={y} x1="14" x2="186" y1={y} y2={y} />)}{[14, 57, 100, 143, 186].map((x) => <line key={x} x1={x} x2={x} y1="20" y2="108" />)}</g><rect className="vs-cell" x="57" y="42" width="43" height="22" /><rect className="vs-cell" x="143" y="86" width="43" height="22" /><g className="vs-hand">{[[22, 33], [65, 33], [108, 33], [22, 55], [108, 77], [65, 99], [22, 99]].map(([x, y], i) => <line key={i} x1={x} x2={x + 22} y1={y} y2={y} />)}</g></svg>
          <b>Spreadsheets</b>
        </li>
        <li style={V(2)}>
          <svg viewBox="0 0 200 130" aria-hidden focusable="false"><g className="vs-hand is-loose"><path d="M18 30 q12 -9 24 0 t24 0 t24 0 t24 0 t24 0" /><path d="M18 54 q12 -9 24 0 t24 0 t24 0 t24 0" /><path d="M18 78 q12 -9 24 0 t24 0 t24 0" /><path d="M18 102 q12 -9 24 0 t24 0 t24 0 t24 0 t24 0 t24 0" /></g><path className="vs-pinmark" d="M160 44 c-9 -12 -14 -19 -14 -27 a14 14 0 1 1 28 0 c0 8 -5 15 -14 27 Z" /></svg>
          <b>Field notes</b>
        </li>
        <li style={V(3)}>
          <svg viewBox="0 0 200 130" aria-hidden focusable="false"><g className="vs-ink"><line x1="20" x2="20" y1="14" y2="110" /><line x1="20" x2="186" y1="110" y2="110" /></g><g className="vs-dots">{[[40, 92], [58, 80], [70, 86], [88, 64], [104, 70], [120, 48], [138, 52], [156, 30], [170, 36]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="4.5" />)}</g></svg>
          <b>Laboratories</b>
        </li>
      </ul>
      <p className="vs-pieces-note">Four records of the same world. None can read the others.</p>
    </Reveal>
  );
}

const VERBS: { pf: PlatformId; verb: string; line: string }[] = [
  { pf: "sangam", verb: "Connect it.", line: "Bring every source into one governed record, and keep where each value came from." },
  { pf: "drishti", verb: "Find the intelligence in it.", line: "See patterns by place and over time, with the method and the uncertainty stated." },
  { pf: "chakra", verb: "Turn it into action.", line: "Put what is known into the work institutions do: plans, verification, decisions." },
];

type Tone = "is-live" | "is-demo" | "is-ahead" | "is-research";
type Item = [string, string, Tone];
const HORIZON: { when: string; title: string; items: Item[] }[] = [
  { when: "Today", title: "In the field", items: [["Animal health deployments", "Live", "is-live"]] },
  { when: "Next", title: "Being readied", items: [["Municipal verification pilots", "In staging", "is-demo"], ["Research datasets", "In development", "is-ahead"]] },
  { when: "Later", title: "Where it extends", items: [["Livestock", "Emerging application", "is-research"], ["Vaccine intelligence", "Research opportunity", "is-research"], ["Wider public health", "Emerging application", "is-research"]] },
];

/* The paint on each stretch of the strip, in a 400 by 300 box stretched to the panel.
   Today is painted in; next is a first, lighter wash; later is only ruled in pencil. */
const WASH = [
  "M-14 324 V34 C60 14 130 40 200 22 S330 34 398 16 V324 Z",
  "M-14 324 V96 C64 74 150 110 232 88 S352 100 408 82 V324 Z",
  "M-14 324 V156 C76 138 164 166 244 150 S352 160 414 144 V324 Z",
];
function Wash({ i }: { i: number }) {
  const id = `vs-w${i}`;
  return (
    <svg className="vs-wash" viewBox="0 0 400 300" preserveAspectRatio="none" aria-hidden focusable="false">
      <defs>
        <filter id={`${id}-f`} x="-6%" y="-10%" width="112%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.022 0.06" numOctaves="2" seed={7 + i * 5} result="n" /><feDisplacementMap in="SourceGraphic" in2="n" scale="14" /></filter>
        <pattern id={`${id}-h`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="8" /></pattern>
      </defs>
      <g filter={`url(#${id}-f)`}>
        <path d={WASH[i]} fill={i === 2 ? `url(#${id}-h)` : undefined} />
        {i < 2 ? <path className="vs-rim" d={WASH[i]} vectorEffect="non-scaling-stroke" /> : null}
      </g>
    </svg>
  );
}

function Horizon() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <Reveal className="vs-hz">
      <ol>
        {HORIZON.map((h, i) => (
          <li key={h.when} className={`is-${h.when.toLowerCase()}`} style={V(i)}>
            <Wash i={i} />
            <h3 className="vs-when">{h.when}</h3>
            <p className="vs-sub">{h.title}</p>
            <ul>{h.items.map(([name, tag, cls], k) => <li key={name} style={V(i * 2 + k)}><span>{name}</span><span className={`sy-st ${cls}`}>{tag}</span></li>)}</ul>
            {i === 0 ? <p className="vs-note">With {partners.length} partner organisations in {cities} cities.</p> : null}
          </li>
        ))}
      </ol>
    </Reveal>
  );
}

export function VisionPage() {
  return (
    <FxPage id="vision">
      <FxHero name="Vision" wide eyebrow="Vision"
        title="Real-world data, connected and put to work."
        lede="What the world knows about itself is scattered across registers, spreadsheets, field notes and laboratories. Junewell builds the infrastructure that connects it."
        visual={<Pieces />} />

      <FxSec name="What we build" eyebrow="What we build" title="Infrastructure for three things."
        lede="The same foundation serves each, in any domain where work is recorded in the real world.">
        <Wrap>
          <ol className="vs-verbs">
            {VERBS.map((v, i) => { const p = platform(v.pf); return (
              <li key={v.pf} data-pf={v.pf}>
                <i aria-hidden>{String(i + 1).padStart(2, "0")}</i>
                <h3>{v.verb}</h3>
                <p>{v.line}</p>
                <Go href={p.href}><Glyph id={v.pf} size={18} />{p.name}</Go>
              </li>
            ); })}
          </ol>
          <p className="vs-kaju" data-pf="kaju"><Glyph id="kaju" size={18} />Across all three, {platform("kaju").name} is AI that reads only authorised data, prepares decisions and waits for a person. <Go href={platform("kaju").href}>{platform("kaju").name}</Go></p>
        </Wrap>
      </FxSec>

      <FxSec name="Horizon" tone="tint" eyebrow="Where we start, where it goes" title="We start where the need is concrete."
        lede="Animal health and rabies prevention come first: real work, recorded in pieces, with lives depending on it. The same infrastructure extends to livestock, disease surveillance, veterinary pharmaceuticals, scientific research and wider public health. Only the first is deployed today."
        more={<Go href="/our-work">See our work</Go>}>
        <Wrap><Horizon /></Wrap>
      </FxSec>

      <FxCta title="Work with us." lede="If you hold real-world data that should be doing more, tell us where it is kept today.">
        <Btn href="/contact">Work with us</Btn><Btn href="/our-work" line>See our work</Btn>
      </FxCta>
    </FxPage>
  );
}
