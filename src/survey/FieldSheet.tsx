/* ════════════════════════════════════════════════════════════════════
   The homepage's field section and its collage.

   Two phones: the day's list as a field team carries it, and one visit
   being recorded. Then the people the record passes between, each cut
   from the painting they stand in. Demo data throughout.
   ════════════════════════════════════════════════════════════════════ */

import type { CSSProperties } from "react";
import { Crop, FxSec, Go } from "./fx/parts";
import { CapturePhone, Phone } from "./pages/op-bits";
import "./pages/op.css";

const STOPS: [string, string, string, string][] = [
  ["Post-operative check", "SP-D-4K7M2Q, vacant plot", "Day 3", "is-warn"],
  ["Draft to confirm", "New capture, the banyan", "Review", "is-blue"],
  ["Hospital follow-up", "Market street", "Visit", "is-blue"],
];

function Phones() {
  return (
    <div className="sy-phones">
      <Phone label="The day's stops on a field team's phone. Demo data.">
        <div className="op-ph-bar"><b>Today</b><span className="op-chip">3 stops</span></div>
        <ol className="op-stops">{STOPS.map(([t, r, n, c], k) => <li key={t} style={{ "--i": k } as CSSProperties}><i aria-hidden>{k + 1}</i><span><b>{t}</b><small>{r}</small></span><em className={`sy-v ${c}`}>{n}</em></li>)}</ol>
        <p className="op-saved op-start"><span>Start the route</span><b>8:30 am</b></p>
      </Phone>
      <CapturePhone />
    </div>
  );
}

export function FieldSheet() {
  return (
    <FxSec name="The field" eyebrow="Chakra · In the field" title={<>Close the loop between<br />the street and the office.</>}
      lede="Teams carry the day's work on a phone. Each visit is recorded once, with its photo, place and time, even without signal. The office sees it the moment it syncs."
      more={<Go href="/for-ngos">For field operators</Go>} side={<Phones />} />
  );
}

const PEOPLE: { art: "office" | "hospital" | "centre" | "plot" | "banyan"; focus: [number, number]; zoom: number; who: string }[] = [
  { art: "plot", focus: [0.53, 0.5], zoom: 3.1, who: "Field team" },
  { art: "centre", focus: [0.37, 0.42], zoom: 3.2, who: "Veterinarian" },
  { art: "banyan", focus: [0.48, 0.44], zoom: 2.5, who: "Residents" },
  { art: "hospital", focus: [0.49, 0.56], zoom: 3, who: "Hospital desk" },
  { art: "office", focus: [0.47, 0.54], zoom: 2.9, who: "Reviewing officer" },
];

export function Collage() {
  return (
    <FxSec name="People" eyebrow="One record, many hands" title={<>Shared between everyone<br />who does the work.</>}
      lede="A field team, a veterinarian, a hospital desk and a reviewing office each see their part of the same record. No one re-types what another has already written.">
      <div className="sy-wrap">
        <ul className="sy-collage">
          {PEOPLE.map((p, i) => <li key={p.who} style={{ "--i": i } as CSSProperties}><Crop art={p.art} focus={p.focus} zoom={p.zoom} ratio={i % 2 ? "4 / 5" : "1 / 1"} /><span>{p.who}</span></li>)}
        </ul>
      </div>
    </FxSec>
  );
}
