/* /for-governments: government, in staging.

   A public institution funds work across a city and answers for it. The
   page says what it needs once, over the ward office with a funded
   programme drawn around it; then the same four platforms on the city in
   the connected world: the sources arriving at the office, the work by
   ward, each claim checked before a person decides, and Kaju answering a
   commissioner's question. Then how far it has got (in staging, no
   municipal office uses it yet) and one thing to do. Junewell records
   the decision and never processes a payment; no empanelment and no
   accepted package is claimed. Every figure is demonstration data. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { PASSING } from "../story";
import { ApCard, ApHero, ApWhere, Area, Bars, Big, KajuCard, Legend, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import { ApLayers, type ApStep } from "./ap-layers";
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
    pf: "sangam", cam: [1560, 800, 1.75],
    line: "Records from operators, hospitals and field teams arrive at the office, each with its source.",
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
    pf: "drishti", cam: [1600, 860, 1.5], corner: "top",
    line: "See where funded work was done, ward by ward, and where nobody has worked yet.",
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
    pf: "chakra", cam: [1580, 790, 2.3],
    line: "Each claim arrives checked against its evidence and contract, for a person to accept, query or return.",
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
        <p className="ap-note">Accepted is not paid. Junewell does not process payments.</p>
        <Made pf="chakra" name="Approvals" />
      </ApCard>
    ),
  },
  {
    pf: "kaju", cam: [1640, 780, 2.8],
    line: "Ask in plain language. Kaju answers from the records your role may open, and cites each one.",
    layer: <>
      <Ring m={W} at={office.base} r={14} tone="quiet" />
      <Spark at={[office.at[0], office.at[1] - 64]} u={u(2.8)} i={1} />
      <Spark at={[vet.at[0] - 10, vet.at[1] - 34]} u={u(2.8)} i={3} />
    </>,
    pins: [{ at: [office.at[0], office.at[1] - 40], text: "Commissioner's question", tone: "kaju" }],
    card: <KajuCard ask="Which wards are behind on this year's programme?" did={["Read 429 units of work in 5 wards", "Compared each ward with its plan"]}
      answer="Ward 21 and Ward 23. Ward 23 has no work recorded since April. A one-page brief is drafted." />,
  },
];

export function GovernmentPage() {
  return (
    <FxPage id="government" pf="chakra">
      <ApHero name="Government" field="Government" stage={["staging", "In staging"]}
        title="See the work your city funds."
        lede="One record of every funded programme: who did the work, where, and on what evidence."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="/platforms/chakra" line>Explore Chakra</Btn></>}
        art="office" cam={[760, 560, 1.08]}
        draw={(m) => { const o = thing(m, "office"); return <g data-pf="sangam">
          <Zone pts={o.poly as number[][]} />
          {m.animals.map((d, i) => <Line key={d.id} a={d.base} b={o.base} bow={0.18} i={i + 1} />)}
          {m.animals.map((d, i) => <Ring key={d.id} m={m} at={d.base} r={1.6} i={i + 5} />)}
          <Ring m={m} at={thing(m, "clerk").base} r={1.6} tone="fill" i={8} />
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

      <ApLayers eyebrow="Four platforms" title="Four layers on one city." art="world" size={W} steps={STEPS} />

      <ApWhere stage={["staging", "In staging"]}
        line="Programme review runs in staging on sample records. No municipal office uses it yet."
        note="The field work under it runs with partner organisations today. Junewell records decisions and never processes payments."
        more={<Go href="/data-governance">Data governance and security</Go>} />

      <FxCta title="Start with one programme." lede="Bring the operator you already fund.">
        <Btn href="/demo">Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}
