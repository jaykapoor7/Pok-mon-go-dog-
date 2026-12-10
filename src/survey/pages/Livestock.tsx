/* /applications/livestock. The same four platforms, shown on the work of
   livestock health programmes, dairy cooperatives, veterinary services
   and disease surveillance units: herds, visits, vaccinations, samples
   and results on one record. This is an emerging application. Junewell
   has no livestock customer, partner or deployment, and the page says so
   once at the top. Every figure is invented, labelled Demo data, and
   uses neutral names only. The hero is drawn for this page in SVG. */

import { Btn, FxCta, FxHero, FxPage, FxSec, Wrap } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { LvHero } from "./lv-hero";
import { LvSignal } from "./lv-signal";
import { LvAnimals, LvResult, LvSample, LvVisit } from "./lv-steps";
import { LvStrip, type LvStep } from "./lv-strip";
import "./lv.css";

const STEPS: LvStep[] = [
  { pf: "sangam", does: "Connect", line: "Sangam connects herd registers, vaccination records and laboratory results into one record per herd and per animal.", out: "One record per herd and animal" },
  { pf: "drishti", does: "See", line: "Drishti shows coverage and reported cases by block and by week. Surveillance models are at Research stage.", out: "Coverage and cases, by block" },
  { pf: "chakra", does: "Run", line: "Chakra plans the visits, records them on a phone and verifies the work against its evidence.", out: "Verified visits and samples" },
  { pf: "kaju", does: "Prepare", line: "Kaju prepares the weekly summary under your permissions, cites each record and waits for a person to confirm.", out: "A cited weekly summary, for review" },
];

export function LivestockPage() {
  return (
    <FxPage id="livestock">
      <FxHero name="Livestock"
        eyebrow={<>Applications · Livestock health<span className="lv-stage">Emerging application. Not yet deployed.</span></>}
        title="Every herd on one record."
        lede="Herds, visits, vaccinations and laboratory results, kept together from the field to the block office."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="#lv-visit" line>Follow a visit</Btn></>}
        visual={<LvHero />} />

      <FxSec name="Visit" id="lv-visit" tone="tint" eyebrow="From visit to record" title="One visit. One record that keeps growing."
        lede="What the field team records at the herd is what the laboratory answers and the office reads.">
        <Spine label="A field visit, step by step" steps={[
          { name: "Herd visited", title: "Herd visited", body: "The visit opens on a phone at the herd, with the place and time fixed. It works without signal.", visual: <LvVisit /> },
          { name: "Animals examined and vaccinated", title: "Animals examined and vaccinated", body: "Each animal is recorded by its tag. Those not presented stay due, so the gap is visible.", visual: <LvAnimals /> },
          { name: "Sample sent to laboratory", title: "Sample sent to laboratory", body: "A sample leaves with a label that names the animal and the herd, and each handover is kept.", visual: <LvSample /> },
          { name: "Result linked to the herd", title: "Result linked to the herd", body: "The result arrives on the herd it came from, beside the visit and the vaccinations.", visual: <LvResult /> },
        ]} />
        <div className="sy-wrap"><p className="fx-cap"><span>Demo data</span><span>Herd 041 is invented for this page</span></p></div>
      </FxSec>

      <FxSec name="Signal" eyebrow="See a signal early" title="A rise you can see against what is expected."
        lede="Weekly reports by block, each drawn against its own range, with the map beside the chart.">
        <Wrap><LvSignal /></Wrap>
      </FxSec>

      <FxSec name="Same infrastructure" tone="tint" eyebrow="Same infrastructure" title="Four platforms. One herd record."
        lede="This is the infrastructure Junewell runs in animal health today, applied to herds.">
        <Wrap><LvStrip steps={STEPS} /></Wrap>
      </FxSec>

      <FxCta title="Start with one block." lede="We are looking for livestock health programmes and veterinary services to shape this application with. Nothing here is deployed yet.">
        <Btn href="/contact">Work with us</Btn><Btn href="/platform" line>How it is built</Btn>
      </FxCta>
    </FxPage>
  );
}
