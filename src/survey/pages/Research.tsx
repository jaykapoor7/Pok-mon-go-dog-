/* /research. Data a researcher can cite: every dataset arrives with
   where it came from, what it covers and what it does not. The page
   shows a dataset drawn on the ground with its unsurveyed areas left
   empty, takes a catalogue entry apart, draws a count beside an
   estimate, runs an analysis cell by cell, and walks a request for
   restricted data to the organisation that owns it. Catalogue entries
   are read from the catalogue itself; everything else is demo data. */

import Link from "next/link";
import type { CSSProperties } from "react";
import { PROJECTS, STATUS_LABEL, type Status } from "@/sp4/research/catalogue";
import { Btn, FxCta, FxDark, FxFaq, FxHero, FxPage, FxSec, Go, Wrap } from "../fx/parts";
import { Scene } from "../fx/Scene";
import { STAGES, platform, type PlatformId, type Stage } from "../platforms";
import { RsAccess } from "./rs-access";
import { RsAnatomy } from "./rs-anatomy";
import { RsChart } from "./rs-chart";
import { AREA_R, CELLS, RECORDS, SURVEYED, UNSURVEYED } from "./rs-data";
import { RsNotebook } from "./rs-notebook";
import "./rs.css";

const HATCHED = UNSURVEYED.slice().sort((a, b) => a.c[1] - b.c[1])[Math.floor(UNSURVEYED.length / 2)];
const DENSE = SURVEYED.filter((c) => c.level === 3 && c.c[0] > 600 && c.c[0] < 1250).sort((a, b) => b.c[1] - a.c[1])[2] ?? SURVEYED[0];

function DatasetCard() {
  return (
    <div className="sy-card rs-card">
      <header><b>Ward survey, lake side</b><span className="rs-chip">Dataset</span></header>
      <p className="rs-card-big"><b>{RECORDS}</b><span>records, each with its source</span></p>
      <dl>
        <div><dt>Coverage</dt><dd><i className="rs-meter" style={{ "--v": SURVEYED.length / CELLS.length } as CSSProperties} aria-hidden />{SURVEYED.length} of {CELLS.length} areas</dd></div>
        <div><dt>Period</dt><dd>Apr to Sep 2026</dd></div>
        <div><dt>Sources</dt><dd>2 field teams, 1 register</dd></div>
        <div><dt>Licence</dt><dd>Reuse with attribution</dd></div>
      </dl>
      <p className="rs-card-foot">Demo dataset</p>
    </div>
  );
}

const WORK: [PlatformId, string][] = [
  ["sangam", "Dataset Catalog"], ["sangam", "Evidence and Provenance"], ["drishti", "Analytics"],
  ["drishti", "Research Workspace"], ["drishti", "Spatial Analysis"], ["sangam", "Data Exchange and Governed APIs"],
  ["sangam", "Entity Resolution"], ["drishti", "Model Lab and Digital Twins"], ["drishti", "Outcome Evaluation"],
];
const APPS = WORK.map(([pf, name]) => { const a = platform(pf).apps.find((x) => x.name === name); if (!a) throw new Error(`No application "${name}"`); return a; });
const SHOW: Stage[] = ["live", "building", "research"];

export function ResearchPage() {
  const count = (s: Status) => PROJECTS.filter((p) => p.status === s).length;
  return (
    <FxPage id="research" pf="sangam">
      <FxHero name="Research" eyebrow="Junewell for research"
        title="Data you can cite."
        lede="Every dataset arrives with where it came from, what it covers and what it does not. Study animal populations, rabies and the programmes that address them on records you can defend."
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

      <FxSec name="Anatomy" eyebrow="Inside a dataset" title="Four things travel with every dataset." center
        lede="Pick an entry from the catalogue and point at a part. The sheet is the real entry, limits included.">
        <Wrap><RsAnatomy /></Wrap>
      </FxSec>

      <FxSec name="Honest numbers" tone="tint" eyebrow="Counts and estimates" title="A count is a count. An estimate says so."
        lede="Junewell reports records as records. A population estimate is a different claim, so it comes as a range with its method and validation, or it does not ship."
        more={<Go href="/research-standards">Research standards</Go>}
        side={<RsChart />} />

      <FxSec name="Reproducible analysis" tone="night" eyebrow="Research workspace, in development" title="Question, method, result. Run it again."
        lede="An analysis pins the dataset version it read and keeps every step, so a colleague gets the same answer from the same data.">
        <Wrap><RsNotebook /></Wrap>
      </FxSec>

      <FxSec name="Access" eyebrow="Restricted data" title="The owner of the data decides who studies it."
        lede="Junewell hosts partner records and does not own them. A request goes to the organisation that recorded the data, and only an agreed extract leaves."
        more={<><Go href="/research/access">Start a request</Go><Go href="/data-governance">Data governance</Go></>}>
        <Wrap><RsAccess /></Wrap>
      </FxSec>

      <FxDark name="Maturity" eyebrow="Where it stands" title="Catalogue and extracts today. A workspace next."
        lede={<>No Junewell paper is published. Of the studies on the projects page, {count("in_progress")} are {STATUS_LABEL.in_progress.toLowerCase()} and {count("proposed")} are {STATUS_LABEL.proposed.toLowerCase()}. Methods that need scientific work stay marked as research until they are validated.</>}
        more={<><Btn href="/research/projects" night line>Research in progress</Btn></>}>
        <div className="fx-ship">
          {STAGES.filter((s) => SHOW.includes(s.id)).map((s) => (
            <div key={s.id} className={`fx-ship-col is-${s.id}`}>
              <p className="fx-ship-h"><i aria-hidden />{s.label}</p>
              <ul>{APPS.filter((a) => a.stage === s.id).map((a) => <li key={a.name}><b>{a.name}</b><span>{a.line}</span></li>)}</ul>
            </div>
          ))}
        </div>
      </FxDark>

      <FxSec name="Questions" eyebrow="FAQ" title="Before you write the proposal">
        <FxFaq items={[
          ["Which data is open today?", <>One dataset is published by Junewell for reuse with attribution: survey results that organisations choose to publish. Other entries point to their original publishers. <Link href="/research/catalogue">See the catalogue</Link>.</>],
          ["Can Junewell release partner records to us?", "Not on its own. Partner programme records belong to the organisations that recorded them. The owner approves, narrows or declines each request, and exact locations and reporter details are never released."],
          ["Do you provide population or coverage estimates?", "No. A count on Junewell is a count of records. Estimation methods are research here and will be offered only with their method, validation and uncertainty."],
          ["Is historical data mixed with current work?", "No. Imported historical datasets keep their source file and batch, are labelled as history, and never count as operational activity."],
          ["Can we collaborate on a method?", <>Yes. Propose a study or a method and we will say plainly what the data can and cannot support. <Link href="/contact?subject=Research%20collaboration">Write to us</Link>.</>],
        ]} />
      </FxSec>

      <FxCta title="Bring a question the records might answer." lede="Propose a study, ask about a de-identified extract, or work with us on a method.">
        <Btn href="/research/access">Request data access</Btn><Btn href="/platforms/sangam" line>Explore Sangam</Btn><Btn href="/platforms/drishti" line>Explore Drishti</Btn>
      </FxCta>
    </FxPage>
  );
}
