/* /applications/life-sciences: a research opportunity.

   What longitudinal field records can support, said once over the
   laboratory; four steps on one sample cohort, each with a card; the
   public explorer on a sample dataset; one availability line (no life
   sciences customer, partner or deployment, and no regulatory standing
   is claimed); and one thing to do. Every figure is sample data. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { ExplorerBlock } from "../ExplorerSection";
import { ApCard, ApHero, ApNote, ApWork, Area, Availability, Bars, Big, KajuCard, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import type { ApStep } from "./ap-layers";
import "./ap.css";

const W = man("world");
const T = (id: string) => thing(W, id);
const u = (z: number) => 3 / z;
const lab = T("lab");
const SOURCES = ["vetcentre", "hospital", "d-river-1", "village"];

/* the study's cohorts, by place: 3 most followed up, 0 not yet enrolled */
const COHORTS: { at: number[]; name: string; level: 0 | 1 | 2 | 3; v: number | null }[] = [
  { at: [880, 1150], name: "Cohort A", level: 3, v: 92 },
  { at: [1220, 880], name: "Cohort B", level: 2, v: 81 },
  { at: [1680, 1010], name: "Cohort C", level: 1, v: 64 },
  { at: [2120, 1080], name: "Cohort D", level: 0, v: null },
];
const ROUND = ["village", "d-village-2", "goat-1", "d-river-1", "d-bridge-1"];

const STEPS: ApStep[] = [
  {
    pf: "sangam", name: "Study sources", cam: [1380, 760, 1.4],
    line: "Vaccination, bite and survey records enter a study dataset with the source and date of every value.",
    layer: <>
      <Zone pts={lab.poly as number[][]} />
      {SOURCES.map((id, i) => <Line key={id} a={T(id).base} b={lab.base} bow={0.1} i={i} />)}
      {SOURCES.map((id, i) => <Ring key={id} m={W} at={T(id).base} r={id.startsWith("d-") ? 4.5 : 10} i={i + 3} />)}
    </>,
    pins: [{ at: [lab.at[0], lab.at[1] - 70], text: "Study laboratory", tone: "name" }],
    card: (
      <ApCard title="Study sources">
        <Rows rows={[["Vaccinations", "Birth control centre", "ok"], ["Bite reports", "Government hospital", "ok"], ["Field surveys", "Village teams", "ok"]]} />
        <p className="ap-note">Each value keeps where it came from.</p>
        <Made pf="sangam" name="Dataset Catalog" />
      </ApCard>
    ),
  },
  {
    pf: "drishti", name: "Cohorts by place and time", cam: [1500, 980, 1.25], corner: "top",
    line: "A cohort is defined by where and when its subjects were enrolled, and follow-up is reported for each cohort.",
    layer: <>{COHORTS.map((c, i) => <Area key={c.name} m={W} at={c.at} r={30} level={c.level} i={i} />)}</>,
    pins: COHORTS.map((c) => ({ at: [c.at[0], c.at[1] - 58], text: c.name })),
    card: (
      <ApCard title="Followed up at month 6">
        <Bars rows={COHORTS.map((c) => [c.name, c.v])} />
        <Made pf="drishti" name="Research Workspace" />
      </ApCard>
    ),
  },
  {
    pf: "chakra", name: "Follow-up visits", cam: [1040, 1050, 2.0],
    line: "Each follow-up visit is scheduled and recorded with a photograph and location, so loss to follow-up is counted.",
    layer: <>
      {ROUND.slice(1).map((id, i) => <Line key={id} a={T(ROUND[i]).base} b={T(id).base} bow={0.12} i={i} />)}
      {ROUND.slice(1, 4).map((id, i) => <Tick key={id} at={[T(id).at[0], T(id).at[1] - 22]} u={u(2)} i={i + 3} />)}
      <Tick at={[T("d-bridge-1").at[0], T("d-bridge-1").at[1] - 22]} u={u(2)} i={6} bad />
    </>,
    pins: [{ at: [T("village").at[0], T("village").at[1] - 70], text: "Cohort A", tone: "name" }],
    card: (
      <ApCard title="Month 6 visits, Cohort A">
        <Big label="Animals seen again" value="1,018 of 1,240" />
        <Rows rows={[["Photo and place", "Every visit", "ok"], ["Missed visits", "222", "warn"]]} />
        <Made pf="chakra" name="Field Operations" />
      </ApCard>
    ),
  },
  {
    pf: "kaju", name: "Missed visits", cam: [1000, 1080, 2.6],
    line: "The agent lists the subjects that missed a scheduled visit and drafts a revisit list for the field team.",
    layer: <>
      <Ring m={W} at={T("village").base} r={22} tone="quiet" />
      <Spark at={[T("d-village-1").at[0], T("d-village-1").at[1] - 24]} u={u(2.6)} i={1} />
      <Spark at={[T("d-village-2").at[0], T("d-village-2").at[1] - 24]} u={u(2.6)} i={3} />
    </>,
    pins: [{ at: [T("village").at[0], T("village").at[1] - 60], text: "Two villages", tone: "kaju" }],
    card: <KajuCard ask="Which Cohort A animals missed their month 6 visit?" did={["Read 1,240 animal records", "Matched each to its visit schedule"]}
      answer="222, most of them in two villages. A revisit list for the field team is drafted." />,
  },
];

export function LifeSciencesPage() {
  return (
    <FxPage id="life-sciences">
      <ApHero name="Life sciences" field="Life sciences" stage={["research", "Research opportunity"]}
        title="Real-world evidence from field records"
        lede="A vaccination programme observes the same subjects and sites repeatedly over months. Those longitudinal records can support follow-up and effectiveness studies, on terms set by the organisations that hold the data."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="#ap-data" line>Open the data explorer</Btn></>}
        art="lab" cam={[620, 560, 1.1]}
        draw={(m) => <g data-pf="drishti">
          <Zone pts={thing(m, "lab").poly as number[][]} />
          <Ring m={m} at={thing(m, "researcher").base} r={2.4} i={4} />
        </g>}
        pins={(m) => [
          { at: [thing(m, "lab").at[0], thing(m, "lab").at[1] - 90], text: "Study laboratory", tone: "name" },
          { at: [thing(m, "researcher").at[0], thing(m, "researcher").at[1] - 18], text: "Cohort A, month 6", tone: "id" },
        ]}
        cards={[
          <ApCard key="a" title="Cohort A">
            <Rows rows={[["Animals", "1,240"], ["Vaccinated", "March"], ["Places", "4 villages"], ["Follow-up", "Month 6 of 12", "ok"]]} />
          </ApCard>,
        ]} />

      <ApWork title="How a study would use the record"
        lede="A study needs to know who was enrolled, where, when, and what was observed at each later visit. The four steps below show that on one sample cohort."
        steps={STEPS.map((x) => ({ name: x.name!, line: x.line, card: x.card }))} />

      <section className="ap-sec ap-data" id="ap-data" data-sy-sheet="" data-sy-name="Your dataset" aria-labelledby="ap-data-h">
        <div className="sy-wrap ap-data-head">
          <h2 id="ap-data-h" className="fx-h2">Data explorer</h2>
          <p className="fx-lede">Open a sample dataset or a CSV of your own and read it by place, category and month. A file you open is read in the browser and is not sent to a server.</p>
        </div>
        <ExplorerBlock label="Data explorer, with sample datasets" initial="coldchain" />
      </section>

      <ApNote more={<Go href="/research">Research and partnerships</Go>}>
        <Availability>Junewell has no life sciences customer or study partner. Scientific research tools are in development, and data is shared only with the agreement of the organisation that recorded it.</Availability>
      </ApNote>

      <FxCta title="Discuss a study" lede="Describe the cohort, the place and the outcome you need to measure.">
        <Btn href="/contact">Work with us</Btn><Btn href="/our-work" line>Our work</Btn>
      </FxCta>
    </FxPage>
  );
}
