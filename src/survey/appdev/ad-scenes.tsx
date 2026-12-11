"use client";

/* The application development page's paintings, each with its data
   drawn on it, in the platform pages' own kit (pf-scene, pf-marks).

   Hero: the connected world. One inspection travels from the dairy farm,
   where it is collected, to the office, where it is reviewed, to the
   veterinary centre, where a person approves it; the card is the record
   as the review queue holds it. Builder: the same farm, closer, under
   the builder's frame. Live today: the government office, where
   decisions are recorded. Every figure is demonstration data. */

import type { ReactNode } from "react";
import { Dot, Line, Poly, Ring, arc, base, man, polyOf, top } from "../platform/pf-marks";
import { PfScene } from "../platform/pf-scene";
import { PfCard, PfRows } from "../platform/pf-shared";

const W = man("world");
const FARM = base(W, "farm-dairy"), OFFICE = base(W, "office"), VET = base(W, "vetcentre");
const STOPS = [
  { at: FARM, tip: top(W, "farm-dairy", 30), text: "1 Collect: inspector, offline" },
  { at: OFFICE, tip: top(W, "office", 14), text: "2 Review: coordinator" },
  { at: VET, tip: top(W, "vetcentre", 8), text: "3 Approve: veterinarian" },
];

export function AdHero() {
  return (
    <PfScene art="world" eager ratio={[1.1, 0.98]} cardAt="br" sizes="(max-width: 960px) 200vw, 1500px" className="ad-hero-sc"
      label="The painted world: a dairy farm, a government office and a veterinary centre. A line runs from the farm, where an inspection is collected, to the office, where it is reviewed, to the veterinary centre, where it is approved."
      cams={[[1560, 1000, 1080]]} camsPhone={[[1540, 1000, 940]]}
      layers={[<>
        <Poly pts={polyOf(W, "farm-dairy")} />
        <Ring c={base(W, "farmer")} r={26} i={1} />
        <Line d={arc(FARM, OFFICE, 0.2)} i={0} w="bold" />
        <Line d={arc(OFFICE, VET, 0.3)} i={1} w="bold" />
        {STOPS.map((s, k) => <Dot key={k} c={s.at} r={16} n={k + 1} i={k + 2} />)}
      </>]}
      pins={STOPS.map((s, k) => ({ at: s.tip, text: s.text, i: k + 1, tone: k === 2 ? "pf" as const : undefined }))}
      card={
        <PfCard title="Premises inspection" sub="REC-0042, Block C dairy">
          <PfRows rows={[
            ["Collect", "Inspector, offline", "ok"],
            ["Review", "Coordinator, done", "ok"],
            ["Approve", "Waiting for the vet", "warn"],
            ["Report", "Record extract, by rules"],
          ]} />
          <p className="pf-card-foot"><span>Each decision keeps a name and a reason</span></p>
        </PfCard>
      } />
  );
}

const F = man("farm");
export function AdFarm() {
  return (
    <PfScene art="farm" ratio={[1.5, 1.3]} cardAt="tr" sizes="(max-width: 960px) 160vw, 1100px" className="ad-farm-sc"
      label="The dairy farm, painted, with the cattle shed outlined and the farmer ringed: the place the inspection form below is filled in."
      cams={[[700, 620, 1150]]} camsPhone={[[680, 640, 900]]}
      layers={[<><Poly pts={polyOf(F, "farm-dairy")} /><Ring c={base(F, "farmer")} r={26} i={1} /><Ring c={base(F, "worker")} r={22} i={2} /></>]}
      pins={[{ at: top(F, "farm-dairy", 40), text: "Block C, dairy", tone: "name" }, { at: [base(F, "farmer")[0], base(F, "farmer")[1] - 70], text: "Inspected today, sent from offline", tone: "pf", i: 2 }]} />
  );
}

const O = man("office");
export function AdOffice({ card }: { card: ReactNode }) {
  return (
    <PfScene art="office" ratio={[0.96, 1.08]} cardAt="bl" sizes="(max-width: 960px) 150vw, 1000px" className="ad-office-sc"
      label="The government office, painted, its building outlined and the clerk ringed: where each record is accepted or returned by a named person."
      cams={[[800, 600, 1180]]} camsPhone={[[760, 620, 980]]}
      layers={[<><Poly pts={polyOf(O, "office")} /><Ring c={base(O, "clerk")} r={26} i={1} /></>]}
      pins={[{ at: top(O, "office", 30), text: "Approvals, by a named person", tone: "pf" }]}
      card={card} />
  );
}
