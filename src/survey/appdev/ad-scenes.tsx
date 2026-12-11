"use client";

/* The application development page's one painting, in the platform
   pages' own kit (pf-scene, pf-marks): the dairy farm where a sample
   inspection is collected, with the record as the review queue holds it
   on one card. */

import { Poly, Ring, base, man, polyOf, top } from "../platform/pf-marks";
import { PfScene } from "../platform/pf-scene";
import { PfCard, PfRows } from "../platform/pf-shared";
import { Crop } from "../fx/parts";

const F = man("farm");
export function AdFarm() {
  return (
    <PfScene art="farm" eager ratio={[1.1, 0.98]} cardAt="br" sizes="(max-width: 960px) 160vw, 1100px" className="ad-farm-sc ad-hero-sc"
      label="The dairy farm, painted, with the cattle shed outlined and the farmer ringed: the place the inspection form below is filled in."
      cams={[[700, 620, 1150]]} camsPhone={[[680, 640, 900]]}
      layers={[<><Poly pts={polyOf(F, "farm-dairy")} /><Ring c={base(F, "farmer")} r={26} i={1} /><Ring c={base(F, "worker")} r={22} i={2} /></>]}
      pins={[{ at: top(F, "farm-dairy", 40), text: "Block C, dairy", tone: "name" }, { at: [base(F, "farmer")[0], base(F, "farmer")[1] - 70], text: "Inspection recorded offline", tone: "pf", i: 2 }]}
      card={
        <PfCard title="Premises inspection" sub="REC-0042, Block C dairy" tag={<em className="pf-demo">Sample data</em>}>
          <PfRows rows={[
            ["Collect", "Inspector, offline", "ok"],
            ["Review", "Coordinator, done", "ok"],
            ["Approve", "Waiting for the veterinarian", "warn"],
            ["Report", "Record extract"],
          ]} />
        </PfCard>
      } />
  );
}

/* The hero: the field-office desk, with one record as the review queue holds it. */
export function AdDesk() {
  return (
    <div className="ad-desk">
      <Crop art="desk" focus={[0.5, 0.5]} zoom={1.04} ratio="15 / 11" />
      <div className="ad-desk-card">
        <PfCard title="Premises inspection" sub="REC-0042, Block C dairy" tag={<em className="pf-demo">Sample data</em>}>
          <PfRows rows={[
            ["Collect", "Inspector, offline", "ok"],
            ["Review", "Coordinator, done", "ok"],
            ["Approve", "Waiting for the veterinarian", "warn"],
            ["Report", "Record extract"],
          ]} />
        </PfCard>
      </div>
    </div>
  );
}
