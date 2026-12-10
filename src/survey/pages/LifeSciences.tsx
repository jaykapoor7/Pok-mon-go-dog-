/* /applications/life-sciences. The same four platforms, shown on the
   work of veterinary vaccine teams and researchers: field records of who
   was vaccinated, where, when and what followed, connected into datasets
   a study can use. This is an emerging application. Junewell has no
   life sciences customer, partner or deployment, and the page says so
   once at the top. Every figure is invented, labelled Demo data, and
   uses neutral names only. No regulatory standing is claimed. */

import { Btn, FxCta, FxHero, FxPage, FxSec, Wrap } from "../fx/parts";
import { LsCohort } from "./ls-cohort";
import { LsFigure } from "./ls-figure";
import { LsMultiples } from "./ls-multiples";
import { LsStrip, type LsStep } from "./ls-strip";
import "./ls.css";

const STEPS: LsStep[] = [
  { pf: "sangam", does: "Connect", line: "Sangam connects your study data and field records into one governed dataset, with the source kept on every value.", out: "A governed study dataset" },
  { pf: "drishti", does: "Explore", line: "Drishti explores it by place and over time. Modelling of coverage against outcomes is at Research stage.", out: "Cohorts, maps and figures" },
  { pf: "chakra", does: "Run", line: "Chakra runs field follow-up: visits planned, recorded on a phone and verified against evidence.", out: "Verified follow-up visits" },
  { pf: "kaju", does: "Summarise", line: "Kaju prepares summaries under your permissions, cites each record and waits for a person to confirm.", out: "A cited draft, for review" },
];

export function LifeSciencesPage() {
  return (
    <FxPage id="life-sciences">
      <FxHero name="Life sciences"
        eyebrow={<>Applications · Life sciences<span className="ls-stage">Emerging application. Not yet deployed.</span></>}
        title="Real-world evidence, connected."
        lede="Who was vaccinated, where, when and what followed: longitudinal field data, connected into datasets a study can stand on."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="#ls-cohort" line>Build a cohort</Btn></>}
        visual={<LsFigure />} />

      <FxSec name="Cohort" id="ls-cohort" tone="tint" eyebrow="Build a cohort" title="Define the cohort. See what each rule removes."
        lede="Switch a criterion and the flow of records redraws, with the count and the reason at every step.">
        <Wrap><LsCohort /></Wrap>
      </FxSec>

      <FxSec name="Where and when" eyebrow="See where and when" title="Coverage and outcome, area by area."
        lede="One panel per area, on shared axes, with the uncertainty drawn rather than hidden.">
        <Wrap><LsMultiples /></Wrap>
      </FxSec>

      <FxSec name="How it works" tone="tint" eyebrow="How it would work with your data" title="Four platforms. One study record."
        lede="The infrastructure is the one Junewell runs in animal health today. Only the data would be yours.">
        <Wrap><LsStrip steps={STEPS} /></Wrap>
        <div className="sy-wrap">
          <dl className="ls-gov" aria-label="Governance">
            <div><dt>Ownership</dt><dd>Data stays with the institution that contributed it.</dd></div>
            <div><dt>Access</dt><dd>By written agreement, record by record and role by role.</dd></div>
            <div><dt>Standing</dt><dd>Junewell claims no regulatory certification for this use.</dd></div>
          </dl>
        </div>
      </FxSec>

      <FxCta title="Bring a study question." lede="We are looking for research and industry teams to shape this application with. Nothing here is deployed yet.">
        <Btn href="/contact">Work with us</Btn><Btn href="/research" line>Research and partnerships</Btn>
      </FxCta>
    </FxPage>
  );
}
