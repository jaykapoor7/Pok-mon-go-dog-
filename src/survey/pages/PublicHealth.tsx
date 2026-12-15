/* /for-hospitals: public health, in staging.

   What bite case follow-up is, said once over the government hospital;
   then the application's four steps, each with the product's own card:
   linked registers, bites against coverage, the dose and observation
   schedule, and a weekly count against a threshold a person set. One
   availability line: demonstration data, no hospital uses it yet. Every
   value is sample data. */

import { Btn, FxCta, FxPage } from "../fx/parts";
import { DOG } from "../story";
import { ApCard, ApHero, ApWork, Area, Availability, Big, Dot, KajuCard, Legend, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import type { ApStep } from "./ap-layers";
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
    pf: "sangam", name: "Linked registers", cam: [1420, 760, 1.6],
    line: "The hospital's bite register is linked to the animal record held by the birth control centre and to laboratory results. The link carries a case number, and the patient's name stays in the hospital's register.",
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
    pf: "drishti", name: "Bites against coverage", cam: [1640, 900, 1.5], corner: "top",
    line: "Bite reports are mapped over vaccination coverage by ward, which shows where exposure is high and protection is low.",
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
    pf: "chakra", name: "Dose and observation schedule", cam: [1400, 820, 2.1],
    line: "Each post-exposure dose has a due date, and a field team observes the animal for ten days and records every visit.",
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
    pf: "kaju", name: "Weekly review", cam: [1680, 1000, 2.6],
    line: "The agent counts the week's reports in each ward against a review threshold set by the health team, and flags a ward above it for the health officer with the reports it counted.",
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
        title="Animal and human health records, linked"
        lede="Zoonotic surveillance, outbreak follow-up and antimicrobial resistance all need hospital, veterinary and laboratory records to meet. Our first public health application links an animal bite case to the animal's record and the patient's dose schedule."
        actions={<><Btn href="/demo?type=programme">Request a demo</Btn><Btn href="#work" line>How it works</Btn></>}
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

      <ApWork title="First application: from a bite report to a completed course"
        lede="Animal bite cases involve a hospital, a veterinary programme and a laboratory. The application links their registers by case."
        steps={STEPS.map((x) => ({ name: x.name!, line: x.line, card: x.card }))}
        foot={<Availability>Bite care, dose tracking and surveillance run on demonstration data, and no hospital or laboratory uses them yet. The animal records they link to are in use with partners in animal health.</Availability>} />

      <FxCta title="Start with one hospital" lede="A pilot begins with the bite register a hospital keeps today and the animal programme in the same wards.">
        <Btn href="/demo?type=programme">Request a demo</Btn><Btn href="/abc-operations" line>Animal health</Btn>
      </FxCta>
    </FxPage>
  );
}
