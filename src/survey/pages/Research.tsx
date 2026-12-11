/* /research. Research on programme records: a dataset drawn on the
   ground with its unsurveyed areas left empty, a catalogue entry taken
   apart, a count beside an estimate, and the four steps by which a
   restricted extract is released. Catalogue entries are read from the
   catalogue itself; everything else is sample data. */

import type { CSSProperties } from "react";
import { PROJECTS, STATUS_LABEL, type Status } from "@/sp4/research/catalogue";
import { Btn, FxCta, FxHero, FxPage, FxSec, Go, Wrap } from "../fx/parts";
import { Scene } from "../fx/Scene";
import { Availability } from "./ap-kit";
import { Rows } from "./cw";
import { RsAnatomy } from "./rs-anatomy";
import { RsChart } from "./rs-chart";
import { AREA_R, CELLS, RECORDS, SURVEYED, UNSURVEYED } from "./rs-data";
import "./rs.css";

const HATCHED = UNSURVEYED.slice().sort((a, b) => a.c[1] - b.c[1])[Math.floor(UNSURVEYED.length / 2)];
const DENSE = SURVEYED.filter((c) => c.level === 3 && c.c[0] > 600 && c.c[0] < 1250).sort((a, b) => b.c[1] - a.c[1])[2] ?? SURVEYED[0];

function DatasetCard() {
  return (
    <div className="sy-card rs-card">
      <header><b>Ward survey, lake side</b><span className="rs-chip">Dataset</span></header>
      <p className="rs-card-big"><b>{RECORDS}</b><span>records, each linked to its source</span></p>
      <dl>
        <div><dt>Coverage</dt><dd><i className="rs-meter" style={{ "--v": SURVEYED.length / CELLS.length } as CSSProperties} aria-hidden />{SURVEYED.length} of {CELLS.length} areas</dd></div>
        <div><dt>Period</dt><dd>Apr to Sep 2026</dd></div>
        <div><dt>Sources</dt><dd>2 field teams, 1 register</dd></div>
        <div><dt>Licence</dt><dd>Reuse with attribution</dd></div>
      </dl>
      <p className="rs-card-foot">Sample data</p>
    </div>
  );
}

export function ResearchPage() {
  const count = (s: Status) => PROJECTS.filter((p) => p.status === s).length;
  return (
    <FxPage id="research" pf="sangam">
      <FxHero name="Research" eyebrow="Research and partnerships"
        title="Research on programme records"
        lede="Junewell catalogues datasets from the first deployment, animal health, with the holder, coverage, access terms and known limits of each. Research groups request extracts for epidemiology, ecology and programme evaluation."
        actions={<><Btn href="/research/access">Request data access</Btn><Btn href="/research/catalogue" line>Browse the catalogue</Btn></>}
        visual={
          <Scene art="tank" eager sizes="(max-width: 960px) 110vw, 62vw" className="rs-hero" card={<DatasetCard />}
            pins={() => [
              { at: [HATCHED.c[0], HATCHED.c[1] - AREA_R.ry + 6], text: "Not surveyed" },
              { at: [DENSE.c[0], DENSE.c[1] - AREA_R.ry + 6], text: `${DENSE.records} records`, tone: "id" },
            ]}>
            {() => <><defs><pattern id="rs-h" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(40)"><line x1="0" y1="0" x2="0" y2="9" stroke="rgba(20,26,53,0.34)" strokeWidth="1.6" /></pattern></defs>{CELLS.map((c, i) => <ellipse key={c.key} className={`fx-area ${c.level ? `is-${c.level}` : "is-hatch rs-hatch"}`} style={{ "--i": i } as CSSProperties} cx={c.c[0]} cy={c.c[1]} rx={AREA_R.rx} ry={AREA_R.ry} />)}</>}
          </Scene>
        } />

      <FxSec name="Catalogue entry" eyebrow="Dataset catalogue" title="What a catalogue entry carries" center
        lede="Each entry states provenance, coverage, access terms and limits. The sheet below shows entries from the live catalogue; choose one and point at a part.">
        <Wrap><RsAnatomy /></Wrap>
      </FxSec>

      <FxSec name="Counts and estimates" tone="tint" eyebrow="Reporting" title="How counts and estimates are reported"
        lede="A figure counted from records is reported as a count, and areas that were not surveyed are excluded from it. A population estimate is reported as a range with its method and validation. Junewell does not publish estimates today."
        more={<Go href="/research-standards">Research standards</Go>}
        side={<RsChart />} />

      <FxSec name="Access" eyebrow="Restricted data" title="How a restricted extract is released"
        lede="Partner programme records are longitudinal: the same animals and sites observed at each visit, with the source of every value kept. A request to study them is decided by the organisation that recorded them."
        more={<><Go href="/research/access">Start a request</Go><Go href="/research/projects">Research in progress</Go><Go href="/our-work">How deployments produce these records</Go></>}>
        <Wrap>
          <Rows cols={4} className="rs-steps" items={[
            { key: "request", name: "1. Request", line: "The researcher states the question, the fields and the period." },
            { key: "review", name: "2. Owner review", line: "The recording organisation approves, narrows or declines the request." },
            { key: "agreement", name: "3. Agreement", line: "A data-sharing agreement is signed. Ethics approval is required where people are involved." },
            { key: "extract", name: "4. Extract", line: "A de-identified extract is released, with exact locations generalised to areas and provenance attached." },
          ]} />
          <p className="rs-avail"><Availability>No Junewell paper has been published. Of the studies on the projects page, {count("in_progress")} are {STATUS_LABEL.in_progress.toLowerCase()} and {count("proposed")} are {STATUS_LABEL.proposed.toLowerCase()}. The catalogue and extract requests are available now, and an analysis workspace is in development.</Availability></p>
        </Wrap>
      </FxSec>

      <FxCta title="Propose a study" lede="Describe the question, the records it needs and the institution that would hold the agreement.">
        <Btn href="/research/access">Request data access</Btn><Btn href="/research/catalogue" line>Browse the catalogue</Btn>
      </FxCta>
    </FxPage>
  );
}
