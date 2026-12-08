/* /for-hospitals: public health and rabies intelligence. A bite at a
   hospital desk, the dose course, the animal and the laboratory result,
   read as one case while each institution keeps its own part. Stated at
   the stage it is at: this runs on the demonstration site. */

import { Btn, Caps, Close, Go, Hero, Page, Panel, Sec, Stands, Uses, app, solution } from "./parts";
import { Rise } from "./Rise";

const S = solution("health");

const CASE: { cls: string; t: string; d: string; who: string; chip: [string, string] }[] = [
  { cls: "is-done", t: "Bite recorded at the treating facility", d: "Register no. 2291. Category III. No name is stored.", who: "Hospital", chip: ["is-ok", "On record"] },
  { cls: "is-done", t: "Dose course started", d: "Day 0 and day 3 given. Day 7 due in two days.", who: "Hospital", chip: ["is-blue", "2 of 4 given"] },
  { cls: "is-done", t: "Animal follow-up requested", d: "Sent to the field team for the area. The request carries the place, not the patient.", who: "Hospital to field team", chip: ["is-ok", "Accepted"] },
  { cls: "is-now", t: "Animal found and under observation", d: "Matched to SP-D-4K7M2Q. Vaccinated in March. Day 4 of 10.", who: "Field team", chip: ["is-blue", "In progress"] },
  { cls: "is-none", t: "Laboratory result", d: "No sample has been taken. Nothing is assumed.", who: "Laboratory", chip: ["is-none", "Not recorded"] },
];

function CaseView() {
  return (
    <Rise>
      <Panel title="Case, across three institutions" sub="One bite, the course of doses and the animal" tag="Illustrative records"
        foot={<><span>Each institution sees its own part. The programme cell sees the case, without the patient.</span></>}>
        <div className="sy-pn-body">
          <ol className="sy-pn-steps">
            {CASE.map((c) => <li key={c.t} className={c.cls}><b>{c.t}</b><em className={`sy-v ${c.chip[0]}`}>{c.chip[1]}</em><small>{c.d} <span className="sy-pn-who">{c.who}</span></small></li>)}
          </ol>
        </div>
      </Panel>
    </Rise>
  );
}

export function PublicHealthPage() {
  return (
    <Page id="public-health">
      <Hero name="Public health and rabies" trail={["Solutions", "/#solutions"]} art={S.art} uses={S.uses}
        title="A bite, a dose course and an animal, on one record."
        lede="Rabies is prevented in two places at once: the person who was bitten, and the animal that bit. Those records sit in different institutions. Junewell joins them by place and by case, and moves no patient details to do it.">
        <Btn href="/demo?type=programme">Book a demo</Btn><a href="#stage" className="sy-btn is-line">Where this stands</a>
      </Hero>

      <Sec n={2} name="One case" note="Illustrative records" tone="tint"
        title="What happened to the person, and what is known about the animal."
        lede="A hospital knows the bite and the doses. A field team knows the animal and its vaccination. A laboratory knows the result. Read together, they answer whether a course can stop and whether an area needs attention.">
        <div className="sy-pg-split is-flip">
          <CaseView />
          <div className="sy-pg-stack">
            <dl className="sy-rules">
              <div><dt>Treating facility</dt><dd>Records the bite and each dose against its own register number. It never stores a name in Junewell.</dd></div>
              <div><dt>Field team</dt><dd>Receives a request to find, observe or vaccinate an animal, with the place it was seen.</dd></div>
              <div><dt>Laboratory</dt><dd>Receives a sample with its chain of custody, and records the result with its method.</dd></div>
              <div><dt>Programme cell</dt><dd>Sees open cases, overdue doses and results by area, and decides what needs action.</dd></div>
            </dl>
            <p className="sy-s">Requests, results and referrals move between institutions. Patient details do not.</p>
          </div>
        </div>
      </Sec>

      <Sec n={3} name="Intelligence" note="What it is, and is not" id="stage"
        title="Rabies intelligence here means reading the records together."
        lede="Junewell does not run a predictive model of rabies, and it reports no epidemiological finding. What it offers now is plainer: the bite, the doses, the animal and the laboratory result in one view, by area and over time.">
        <Caps items={[
          app("drishti", "Interactive Maps"), app("drishti", "Population Intelligence"), app("sangam", "Permissions and Governance"),
          app("drishti", "Surveillance and Early Warning"), app("kaju", "Document Intelligence"),
          app("drishti", "Spatial Analysis"), app("drishti", "Simulation and Optimization"), app("drishti", "Outcome Evaluation"),
        ]} />
        <Stands stage="staging">Bite care, dose tracking and laboratory surveillance run on the demonstration site with sample records. No hospital or laboratory uses them yet. Transmission models are research: none will ship without a stated method, validation and uncertainty.</Stands>
      </Sec>

      <Uses n={4} ids={S.uses} why={{
        sangam: "Joins a facility's register, a field team's animal record and a laboratory's result, each under its own permissions.",
        drishti: "Shows cases, overdue doses and vaccination records by area, with unrecorded areas drawn as unrecorded.",
        kaju: "Lists doses that are overdue and cases with no animal follow-up, for a person to act on.",
      }} />

      <Close n={5} title="Begin with one hospital and one field team."
        lede="A city programme is set up partner by partner: which facilities, which laboratory, which areas, and who is responsible for what. Each keeps control of its own records.">
        <Btn href="/demo?type=programme">Book a demo</Btn><Go href="/data-governance">How patient and reporter details are kept out</Go>
      </Close>
    </Page>
  );
}
