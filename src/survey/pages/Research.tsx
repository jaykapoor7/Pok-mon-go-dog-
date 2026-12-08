/* /research: research institutions. The catalogue as it really is (read
   from the same list the catalogue page uses), how a number is treated,
   the path to restricted data, and which parts of a research workspace
   exist. No Junewell paper is published, and the page says so. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ACCESS_LABEL, DATASETS, PROJECTS, STATUS_LABEL, type Access, type Status } from "@/sp4/research/catalogue";
import { Btn, Caps, Close, Go, Hero, Page, Panel, Sec, Stands, Uses, app, solution } from "./parts";
import { Rise } from "./Rise";

const S = solution("research");
const TONE: Record<Access, string> = { open: "is-ok", request: "is-blue", restricted: "is-warn" };
const SHORT: Record<Access, string> = { open: "Open", request: "From its publisher", restricted: "By approved request" };

function Catalogue() {
  return (
    <Rise>
      <Panel title="Dataset catalogue" sub={`${DATASETS.length} entries, each with its source, licence and limits`} tag={null} label="Dataset catalogue, read from the live catalogue"
        foot={<><span>Third-party datasets are credited to their publishers and are not redistributed.</span><Link href="/research/catalogue" className="sy-link is-sm">Full catalogue<ArrowRight size={14} aria-hidden /></Link></>}>
        <table className="sy-pn-tbl">
          <caption>Datasets in the catalogue, with where each covers and how it may be obtained</caption>
          <thead><tr><th scope="col">Dataset</th><th scope="col" className="is-opt">Covers</th><th scope="col">Access</th></tr></thead>
          <tbody>
            {DATASETS.map((d) => (
              <tr key={d.id}>
                <th scope="row"><Link href={`/research/catalogue#${d.id}`}>{d.title}</Link><small>{d.kind}</small></th>
                <td className="is-opt">{d.geography}</td>
                <td><em className={`sy-v ${TONE[d.access]}`} title={ACCESS_LABEL[d.access]}>{SHORT[d.access]}</em></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Rise>
  );
}

export function ResearchPage() {
  const count = (s: Status) => PROJECTS.filter((p) => p.status === s).length;
  return (
    <Page id="research">
      <Hero name="Research" art={S.art} uses={S.uses}
        title="Governed data, with its provenance and its limits."
        lede="For universities and institutes that study animal populations, rabies and the programmes that address them. Every dataset states where it came from, how it may be used and what it cannot show.">
        <Btn href="/research/access">Request data access</Btn><Btn href="/research/catalogue" line>Browse the catalogue</Btn>
      </Hero>

      <Sec n={2} name="The catalogue" note="Read from the catalogue itself" tone="tint"
        title="What is available, and on what terms."
        lede="One dataset is published by Junewell and open. Others are listed with a pointer to their original publisher. Partner programme records are restricted, and released only as approved extracts.">
        <div className="sy-pg-split is-flip">
          <Catalogue />
          <dl className="sy-rules">
            <div><dt>Recorded, not estimated</dt><dd>A count is a count of records. It is never a population estimate or a coverage figure.</dd></div>
            <div><dt>Source on every row</dt><dd>Imported rows keep their file and organisation. Programme records keep their evidence and sign-offs.</dd></div>
            <div><dt>History stays history</dt><dd>A historical dataset is never counted as current work.</dd></div>
            <div><dt>Cited and licensed</dt><dd>Third-party data is credited. Nothing is redistributed without the right to.</dd></div>
          </dl>
        </div>
      </Sec>

      <Sec n={3} name="Access" title="Restricted data is released by the organisation that owns it."
        lede="Junewell hosts partner records. It does not own them and cannot release them on its own. A request names its purpose, and the owner decides.">
        <ol className="sy-chain is-4" aria-label="How restricted data is requested">
          <li><span className="sy-m"><b>1</b></span><b>Request</b><span>The researcher states the question, the fields needed and the period.</span></li>
          <li><span className="sy-m"><b>2</b></span><b>Owner approval</b><span>The organisation that recorded the data approves, narrows or declines.</span></li>
          <li><span className="sy-m"><b>3</b></span><b>Ethics approval</b><span>Required from the researcher&apos;s institution for anything involving people.</span></li>
          <li><span className="sy-m"><b>4</b></span><b>Extract</b><span>A de-identified extract, with its provenance and stated limits attached.</span></li>
        </ol>
        <p className="sy-data-more"><Go href="/research/access">Start a request</Go><Go href="/research-standards">Research standards</Go></p>
      </Sec>

      <Sec n={4} name="The work" note="With the stage of each" tone="tint"
        title="A catalogue and governed extracts exist. A research workspace is being built."
        lede="Methods that need scientific work are marked as research. Each ships with its method, validation and uncertainty, or does not ship.">
        <Caps items={[
          app("sangam", "Dataset Catalog"), app("sangam", "Evidence and Provenance"), app("drishti", "Analytics"),
          app("drishti", "Research Workspace"), app("drishti", "Spatial Analysis"), app("sangam", "Data Exchange and Governed APIs"),
          app("sangam", "Entity Resolution"), app("drishti", "Model Lab and Digital Twins"), app("drishti", "Outcome Evaluation"),
        ]} />
        <Stands stage="research">No Junewell paper is published. Of the work listed on the projects page, {count("in_progress")} are {STATUS_LABEL.in_progress.toLowerCase()} and {count("proposed")} are {STATUS_LABEL.proposed.toLowerCase()}, and proposed studies have no data behind them. <Link href="/research/projects">Research in progress</Link></Stands>
      </Sec>

      <Uses n={5} ids={S.uses} why={{
        sangam: "The catalogue, the provenance of every row, and the permissions that decide what an extract may contain.",
        drishti: "Analysis by place and over time today, and the research workspace as it is built.",
      }} />

      <Close n={6} title="Bring a question the records might answer."
        lede="Propose a study, ask about a de-identified extract, or work with us on a method. We will say plainly what the data can and cannot support.">
        <Btn href="/research/access">Request data access</Btn><Btn href="/contact?subject=Research%20collaboration" line>Write to us</Btn>
      </Close>
    </Page>
  );
}
