/* /for-governments: government, in staging.

   What a funding office gets, said once over the ward office; then the
   application's four steps, each with the product's own card: source
   registers, work by ward, claim review and a question to Kaju. One
   availability line: it runs on demonstration records, no municipal
   office uses it yet, and payments are made outside Junewell. Every
   figure is sample data. */

import { Btn, FxCta, FxPage } from "../fx/parts";
import { PASSING } from "../story";
import { ApCard, ApHero, ApWork, Area, Availability, Bars, Big, KajuCard, Legend, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import type { ApStep } from "./ap-layers";
import "./ap.css";

const W = man("world");
const T = (id: string) => thing(W, id);
const u = (z: number) => 3 / z;
const office = T("office"), vet = T("vetcentre"), hosp = T("hospital");

/* units of funded work recorded in each ward this year: 3 is more than 100, 2 is 50 to 100, 1 is under 50, 0 is none */
const WORK: { at: number[]; ward: string; level: 0 | 1 | 2 | 3 }[] = [
  { at: [1450, 650], ward: "Ward 17", level: 3 },
  { at: [1200, 880], ward: "Ward 14", level: 2 },
  { at: [1960, 880], ward: "Ward 12", level: 3 },
  { at: [1680, 1010], ward: "Ward 21", level: 1 },
  { at: [2160, 1130], ward: "Ward 23", level: 0 },
];
const SOURCES = ["hospital", "vetcentre", "d-river-1", "d-bridge-1"];

const STEPS: ApStep[] = [
  {
    pf: "sangam", name: "Source registers", cam: [1560, 800, 1.75],
    line: "Operators' surgery registers, hospital bite registers and field teams' phone records arrive in one store, and each value keeps the register it came from.",
    layer: <>
      <Zone pts={office.poly as number[][]} />
      {SOURCES.map((id, i) => <Line key={id} a={T(id).base} b={office.base} bow={0.1} i={i} />)}
      {SOURCES.map((id, i) => <Ring key={id} m={W} at={T(id).base} r={id.startsWith("d-") ? 4.5 : 9} i={i + 3} />)}
    </>,
    pins: [{ at: [office.at[0], office.at[1] - 44], text: "Ward office", tone: "name" }, { at: [hosp.at[0] - 30, hosp.at[1] - 70], text: "Government hospital", tone: "name" }],
    card: (
      <ApCard title="Connected sources">
        <Rows rows={[["Animal birth control centre", "Surgery register", "ok"], ["Government hospital", "Bite register", "ok"], ["Field teams", "Phones", "ok"]]} />
        <p className="ap-note">Each value keeps where it came from.</p>
      </ApCard>
    ),
  },
  {
    pf: "drishti", name: "Work by ward", cam: [1600, 860, 1.5], corner: "top",
    line: "Units of funded work are counted by ward and by month, and a ward with no recorded work is shown as a gap.",
    layer: <>{WORK.map((w, i) => <Area key={w.ward} m={W} at={w.at} r={27} level={w.level} i={i} />)}</>,
    pins: [{ at: [2160, 1074], text: "Ward 23, no work recorded" }],
    card: (
      <ApCard title="Units of work, by ward">
        <Legend items={[["is-3", "More than 100"], ["is-2", "50 to 100"], ["is-1", "Fewer than 50"], ["is-0", "No work recorded"]]} />
        <Made pf="drishti" name="Interactive Maps" />
      </ApCard>
    ),
  },
  {
    pf: "chakra", name: "Claim review", cam: [1580, 790, 2.3],
    line: "Each claim reaches the officer already checked against its contract rate and required evidence. The officer accepts, queries or returns it, and the decision is stored with a name and a reason.",
    layer: <>
      <Zone pts={office.poly as number[][]} />
      <Line a={vet.base} b={office.base} bow={0.3} />
      {["d-vet-2", "d-bridge-1", "d-river-1"].map((id, i) => <Tick key={id} at={[T(id).at[0], T(id).at[1] - 22]} u={u(2.3)} i={i + 3} />)}
      <Tick at={[T("d-vet-1").at[0], T("d-vet-1").at[1] - 22]} u={u(2.3)} i={6} bad />
    </>,
    pins: [{ at: [office.at[0], office.at[1] - 44], text: "Ward office", tone: "name" }],
    card: (
      <ApCard title="September package">
        <Rows rows={[[`${PASSING} claims pass every check`, "Accept", "ok"], ["Release photo missing", "Return", "warn"], ["Amount above contract rate", "Query", "warn"]]} />
        <p className="ap-note">Payment is made in the treasury system.</p>
        <Made pf="chakra" name="Approvals" />
      </ApCard>
    ),
  },
  {
    pf: "kaju", name: "Questions about a programme", cam: [1920, 980, 2], corner: "top",
    line: "An officer asks the agent which wards are behind plan. The answer is computed from the records that officer's role may read, and it lists them.",
    layer: <>
      {[WORK[3], WORK[4]].map((w, i) => <Ring key={w.ward} m={W} at={w.at} r={27} tone="flame" i={i * 2} />)}
      <Spark at={[1700, 990]} u={u(2)} i={1} />
      <Spark at={[2180, 1110]} u={u(2)} i={3} />
    </>,
    pins: [{ at: [1680, 940], text: "Ward 21", tone: "kaju" }, { at: [2160, 1060], text: "Ward 23", tone: "kaju" }],
    card: <KajuCard ask="Which wards are behind on this year's programme?" did={["Read 429 units of work in 5 wards", "Compared each ward with its plan"]}
      answer="Ward 21 and Ward 23. Ward 23 has no work recorded since April. A one-page brief is drafted." />,
  },
];

export function GovernmentPage() {
  return (
    <FxPage id="government" pf="chakra">
      <ApHero name="Government" field="Government" stage={["staging", "In staging"]}
        title="Programme oversight for funding offices"
        lede="A funding office reads each programme it pays for as records: the operator, the place, the date and the evidence for every unit of work."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#work" line>How it works</Btn></>}
        art="office" cam={[760, 560, 1.08]}
        draw={(m) => { const o = thing(m, "office"); return <g data-pf="sangam">
          <Zone pts={o.poly as number[][]} />
          {m.animals.map((d, i) => <Line key={d.id} a={d.base} b={o.base} bow={0.18} i={i + 1} />)}
          {m.animals.map((d, i) => <Ring key={d.id} m={m} at={d.base} r={1.6} i={i + 5} />)}
        </g>; }}
        pins={(m) => [
          { at: [thing(m, "office").at[0], thing(m, "office").at[1] - 30], text: "Ward office", tone: "name" },
          { at: [thing(m, "clerk").at[0], thing(m, "clerk").at[1] - 12], text: "Programme officer", tone: "id" },
        ]}
        cards={[
          <ApCard key="a" title="Birth control programme">
            <Big label="Units verified, September" value="396 of 429" />
            <Bars rows={[["Ward 12", 94], ["Ward 14", 100], ["Ward 17", 86], ["Ward 21", 89]]} />
          </ApCard>,
        ]} />

      <ApWork title="From operator records to a review decision"
        lede="The office works from the operator's own records, so the claim, the evidence and the decision refer to the same units of work."
        steps={STEPS.map((x) => ({ name: x.name!, line: x.line, card: x.card }))}
        foot={<Availability>Programme review runs on demonstration records, and no municipal office uses it yet. Decisions are recorded in Junewell and payments are made in the office&rsquo;s treasury system. The field records beneath it are in use with partner organisations.</Availability>} />

      <FxCta title="Start with one funded programme" lede="A pilot begins with a contract the office already holds and the operator who delivers it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/data-governance" line>Data governance</Btn>
      </FxCta>
    </FxPage>
  );
}
