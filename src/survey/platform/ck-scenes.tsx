"use client";

/* Chakra's pictures, each a painting with the data drawn on it.

   Hero: the ward, its boundary dashed, Team 2's vaccination round drawn
   from the van through three stops, each stop timed. What it does: the
   connected world, four tabs (plan, coordinate, verify, decide). At work
   today: the government office, where a month of sterilisation claims
   is reviewed claim by claim. Next: farm, hospital, laboratory.
   Every figure is demonstration data and the cards say so; the review
   counts are counted from the claims in story.ts. */

import { Check, X } from "lucide-react";
import { StageMark } from "../PlatformBits";
import { CHECKS, CLAIMS, DOG, FLAGGED, PACKAGE, PASSING, RATE, rupees } from "../story";
import { Dot, Line, Poly, Ring, arc, base, ground, man, polyOf, projector, through, top } from "./pf-marks";
import { PfNext, PfScene, PfStory } from "./pf-scene";
import { PfCard, PfRows, ShownHere } from "./pf-shared";

/* ── At work today: a month of claims, reviewed at the office ────────── */
const O = man("office");
const CLAIM = CLAIMS.find((c) => c.ref === "ABC-0924")!;
export function CkToday() {
  const flagged = CLAIMS.filter((c) => c.issue);
  return (
    <PfScene art="office" ratio={[1.16, 1.02]} cardAt="br" className="ck-today"
      label="The government office, painted and outlined. A clerk inside reviews a month of sterilisation claims; the review lies on the painting as one card."
      cams={[[820, 560, 1200]]} camsPhone={[[760, 540, 1000]]}
      layers={[<><Poly pts={polyOf(O, "office")} /><Ring c={base(O, "clerk")} r={26} fill i={1} /></>]}
      pins={[{ at: top(O, "office", 30), text: "Ward office", tone: "name" }, { at: top(O, "clerk", 14), text: "Reviewing officer", tone: "pf" }]}
      card={
        <PfCard title={`Package ${PACKAGE.ref}`} sub={`${PACKAGE.period}, from the ${PACKAGE.from.toLowerCase()}`}>
          <PfRows rows={[["Claims", `${CLAIMS.length}`], ["Every check passes", `${PASSING}`, "ok"], ["To look at", `${FLAGGED}`, "warn"]]} />
          <ul className="pf-list">{flagged.map((c) => <li key={c.ref} className="is-warn"><span className="sy-code">{c.ref}</span><span>{c.issue}</span></li>)}</ul>
          <p className="pf-card-foot"><span>Animal <span className="sy-code">{DOG.id}</span> is on {CLAIM.ref}</span></p>
        </PfCard>
      } />
  );
}
