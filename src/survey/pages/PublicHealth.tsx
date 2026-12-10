/* /for-hospitals: public health, in staging.

   A bite is a thread: pull it and it leads to an animal, its vaccination
   record and a course of treatment. The page says that once, over the
   government hospital with one bite drawn on it; then the same four
   platforms on the town in the connected world: the registers joined
   without a patient's name, bites read against vaccination coverage, the
   dose course and the animal's observation followed, and Kaju noticing
   an area that passed its review line. No model predicts anything here:
   a count against a line a person set, flagged for a person. Then how far
   it has got (in staging, no hospital uses it yet) and one thing to do.
   Every value is demonstration data. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { DOG } from "../story";
import { ApCard, ApHero, ApWhere, Area, Big, Dot, KajuCard, Legend, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import { ApLayers, type ApStep } from "./ap-layers";
import "./ap.css";

const short = (d: string) => d.replace(" 2026", "");
const W = man("world");
const T = (id: string) => thing(W, id);
const u = (z: number) => 3 / z;
const hosp = T("hospital"), vet = T("vetcentre"), lab = T("lab"), dog = T("d-bridge-1"), patient = T("patient");

/* vaccination coverage by ward (3 most dogs vaccinated, 1 few, 0 not surveyed) and the week's bite reports */
const WARDS: { at: number[]; ward: string; level: 0 | 1 | 2 | 3 }[] = [
  { at: [1960, 880], ward: "Ward 12", level: 3 },
  { at: [1200, 880], ward: "Ward 14", level: 2 },
  { at: [1450, 650], ward: "Ward 17", level: 3 },
  { at: [1680, 1010], ward: "Ward 21", level: 1 },
  { at: [2160, 1130], ward: "Ward 23", level: 0 },
];
const BITES = [[1640, 985], [1712, 996], [1668, 1046], [1730, 1034], [1214, 900], [dog.at[0], dog.at[1] - 6], [2120, 1150]];

const STEPS: ApStep[] = [
  {
    pf: "sangam", cam: [1420, 760, 1.6],
    line: "The hospital's bite register meets the animal's record and the laboratory, and no patient name moves.",
    layer: <>
      <Zone pts={hosp.poly as number[][]} />
      <Line a={patient.base} b={dog.base} bow={0.16} tone="flame" />
      <Line a={dog.base} b={vet.base} bow={0.14} i={2} />
      <Line a={vet.base} b={lab.base} bow={0.2} i={3} />
      <Ring m={W} at={dog.base} r={4.5} tone="flame" i={2} />
      <Ring m={W} at={vet.base} r={9} i={4} />
      <Ring m={W} at={lab.base} r={9} i={5} />
    </>,
    pins: [{ at: [hosp.at[0], hosp.at[1] - 60], text: "Government hospital", tone: "name" }, { at: [dog.at[0], dog.at[1] - 20], text: DOG.id, tone: "id" }],
    card: (
      <ApCard title="Bite report 0412">
        <Rows rows={[["Bite register", "Government hospital", "ok"], ["Animal record", "Birth control centre", "ok"], ["Patient name", "Stays at the hospital", "ok"]]} />
        <Made pf="sangam" name="Evidence and Provenance" />
      </ApCard>
    ),
  },
  {
    pf: "drishti", cam: [1640, 900, 1.5], corner: "top",
    line: "Bites are read against vaccination coverage, so the map shows where people are bitten and dogs are not protected.",
    layer: <>
      {WARDS.map((w, i) => <Area key={w.ward} m={W} at={w.at} r={27} level={w.level} i={i} />)}
      {BITES.map((b, i) => <Dot key={i} at={b} u={u(1.5)} i={i + 3} tone="flame" />)}
    </>,
    pins: [{ at: [1680, 950], text: "Ward 21, 4 bites" }],
    card: (
      <ApCard title="Bites this week, on coverage">
        <Legend items={[["is-3", "Most dogs vaccinated"], ["is-1", "Few dogs vaccinated"], ["is-0", "Not surveyed"], ["is-dot", "Bite reported"]]} />
        <Made pf="drishti" name="Surveillance and Early Warning" />
      </ApCard>
    ),
  },
  {
    pf: "chakra", cam: [1400, 820, 2.1],
    line: "Each dose is due on its day, and the animal is observed for ten days by a field team.",
    layer: <>
      <Zone pts={hosp.poly as number[][]} />
      <Ring m={W} at={patient.base} r={3} tone="flame" />
      <Line a={vet.base} b={dog.base} bow={-0.2} />
      {[0, 1, 2, 3].map((d) => <Tick key={d} at={[dog.at[0] - 66 + d * 44, dog.at[1] - 40 - (d % 2) * 14]} u={u(2.1)} i={d + 2} />)}
    </>,
    pins: [{ at: [patient.at[0] - 6, patient.at[1] - 26], text: "Dose 3 due 22 Sep", tone: "flame" }, { at: [dog.at[0], dog.at[1] - 92], text: "Observed, day 4 of 10" }],
    card: (
      <ApCard title="Follow-up, bite 0412">
        <Rows rows={[["Dose 1, day 0", "Given", "ok"], ["Dose 2, day 3", "Given", "ok"], ["Dose 3, day 7", "Due 22 Sep", "warn"]]} />
        <Big label="Animal observed" value="Day 4 of 10" note="Healthy at each visit." />
        <Made pf="chakra" name="Field Operations" />
      </ApCard>
    ),
  },
  {
    pf: "kaju", cam: [1680, 1000, 2.6],
    line: "Kaju compares each week with the review line your team set, and cites every report it counted.",
    layer: <>
      <Ring m={W} at={[1685, 1015]} r={14} tone="flame" />
      <Spark at={[1640, 960]} u={u(2.6)} i={1} />
      <Spark at={[1730, 1000]} u={u(2.6)} i={3} />
    </>,
    pins: [{ at: [1685, 968], text: "Ward 21", tone: "kaju" }],
    card: <KajuCard ask="Did any ward pass its review line this week?" did={["Counted bite reports by ward, last 7 days", "Compared each with its review line"]}
      answer="Ward 21: four bites against a line of three, where few dogs are vaccinated. Flagged for the health officer." />,
  },
];

export function PublicHealthPage() {
  return (
    <FxPage id="public-health" pf="drishti">
      <ApHero name="Public health" field="Public health" stage={["staging", "In staging"]}
        title="Trace every bite to its animal."
        lede="A bite report leads to the animal, its vaccination record and the treatment course, and no patient name moves."
        actions={<><Btn href="/demo?type=programme">Request a demo</Btn><Btn href="/platforms/drishti" line>Explore Drishti</Btn></>}
        art="hospital" cam={[700, 560, 1.25]}
        draw={(m) => { const p = thing(m, "patient"), d = thing(m, "d-hospital-1"), h = thing(m, "hospital"); return <g data-pf="drishti">
          <Zone pts={h.poly as number[][]} />
          <Ring m={m} at={p.base} r={1.6} i={2} />
          <Line a={p.base} b={d.base} bow={0.22} tone="flame" i={3} />
          <Ring m={m} at={d.base} r={1.8} tone="flame" i={6} />
        </g>; }}
        pins={(m) => [
          { at: [thing(m, "patient").at[0] + 30, thing(m, "patient").at[1] - 64], text: "Bite reported", tone: "flame" },
          { at: [thing(m, "d-hospital-1").at[0] - 10, thing(m, "d-hospital-1").at[1] + 46], text: DOG.id, tone: "id" },
        ]}
        cards={[
          <ApCard key="a" title="Bite report 0412">
            <Rows rows={[["Animal", <span key="d" className="sy-code">{DOG.id}</span>, "ok"], ["Rabies vaccine", short(DOG.vaccinated), "ok"], ["Observation", "Day 4 of 10"]]} />
            <Big label="Dose course" value="2 of 5 given" />
          </ApCard>,
        ]} />

      <ApLayers eyebrow="Four platforms" title="Four layers on one town." art="world" size={W} steps={STEPS} />

      <ApWhere stage={["staging", "In staging"]}
        line="Bite care, dose tracking and surveillance run in staging on demonstration data."
        note="No hospital or laboratory uses them yet. The animal records underneath are live with partners in animal health."
        more={<><Go href="/abc-operations">See animal health</Go><Go href="/data-governance">Data governance and security</Go></>} />

      <FxCta title="Start with one hospital." lede="Bring the bite register you keep today.">
        <Btn href="/demo?type=programme">Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}
