/* /applications/life-sciences: scientific research in development;
   vaccine and pharmaceutical intelligence a research opportunity.

   A study needs real-world records it can stand on: who was vaccinated,
   where, when and what followed. The page says that once, over the
   laboratory; then the same four platforms on the connected world, each
   adding its layer to one study: the sources joined with their origin,
   cohorts drawn by place, follow-up visits kept without gaps, and Kaju
   finding who was missed. Then the public explorer, so a researcher can
   picture their own dataset by place, cohort and time; then how far it
   has got, honestly; then one thing to do. Junewell has no life sciences
   customer, partner or deployment, and claims no regulatory standing.
   Every figure is demonstration data. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { ExplorerBlock } from "../ExplorerSection";
import { ApCard, ApHero, ApWhere, Area, Bars, Big, KajuCard, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import { ApLayers, type ApStep } from "./ap-layers";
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
    pf: "sangam", cam: [1380, 760, 1.4],
    line: "Vaccination, bite and survey records arrive at the study, each keeping its source and its date.",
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
    pf: "drishti", cam: [1500, 980, 1.25], corner: "top",
    line: "Cohorts are drawn by place and time, so every comparison knows where its animals lived.",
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
    pf: "chakra", cam: [1040, 1050, 2.0],
    line: "Follow-up visits are planned, done and evidenced, so the longitudinal record has no silent gaps.",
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
    pf: "kaju", cam: [1000, 1080, 2.6],
    line: "Ask in plain language. Kaju answers from the study's records and cites each one.",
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
      <ApHero name="Life sciences" field="Life sciences" stage={["building", "In development"]}
        title="Real-world evidence, connected."
        lede="Who was vaccinated, where, when and what followed, joined into longitudinal records a study can use."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="#ap-data" line>Try the data</Btn></>}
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

      <ApLayers eyebrow="Four platforms" title="Four layers on one study." art="world" size={W} steps={STEPS} />

      <section className="ap-sec ap-data" id="ap-data" data-sy-sheet="" data-sy-name="Your dataset" aria-labelledby="ap-data-h">
        <div className="sy-wrap ap-data-head">
          <p className="fx-eyebrow">Your dataset</p>
          <h2 id="ap-data-h" className="fx-h2">Bring your own dataset.</h2>
          <p className="fx-lede">Open a sample, or your own file, and read it by place, cohort and time.</p>
        </div>
        <ExplorerBlock label="Data explorer, with sample datasets" initial="canine" />
      </section>

      <ApWhere stage={[["building", "In development"], ["research", "Research opportunity"]]}
        line="Research tools are in development; vaccine and pharmaceutical intelligence is a research opportunity."
        note="No study partner or deployment yet. Data stays with whoever contributed it, shared only by agreement."
        more={<Go href="/research">Research and partnerships</Go>} />

      <FxCta title="Bring a study question." lede="Tell us the cohort, the place and the outcome you need.">
        <Btn href="/contact">Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
