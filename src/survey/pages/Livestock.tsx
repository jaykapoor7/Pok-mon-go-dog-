/* /applications/livestock: an emerging application.

   A livestock programme needs every herd, visit, vaccination and result
   on one record. The page says that once, over the dairy farm with one
   herd drawn on it; then the same four platforms on the farms of the
   connected world: the visit recorded at the herd, vaccination by farm,
   the vaccination round run and evidenced, and Kaju finding which herds
   are due. Then how far it has got (no livestock programme uses Junewell
   yet; the same record is live in animal health) and one thing to do.
   No surveillance model is claimed. Every figure is demonstration data
   with neutral names only. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { ApCard, ApHero, ApWhere, Area, Big, KajuCard, Legend, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import { ApLayers, type ApStep } from "./ap-layers";
import "./ap.css";

const W = man("world");
const T = (id: string) => thing(W, id);
const u = (z: number) => 3 / z;
const dairy = T("farm-dairy"), vet = T("vetcentre");
const COWS = ["cow-1", "cow-2", "cow-3", "cow-4", "cow-5"];
const HERDS = ["cow-village", "goat-1", "farm-dairy", "poultry"];

/* vaccination by farm: 3 all vaccinated, 2 most, 1 few, 0 no visit recorded */
const FARMS: { at: number[]; name: string; level: 0 | 1 | 2 | 3 }[] = [
  { at: [1440, 1250], name: "Herd 041", level: 2 },
  { at: [1640, 1340], name: "Poultry 12", level: 3 },
  { at: [1090, 1040], name: "Herd 067", level: 2 },
  { at: [720, 1120], name: "Herd 052", level: 1 },
  { at: [1080, 1340], name: "Orchard herds", level: 0 },
];
const ROUND = ["vetcentre", "farm-dairy", "goat-1", "cow-village"];

const STEPS: ApStep[] = [
  {
    pf: "sangam", cam: [1300, 1080, 1.6], corner: "left",
    line: "Each visit is recorded at the herd on a phone, with the animals, the vaccine and the place.",
    layer: <>
      <Zone pts={dairy.poly as number[][]} />
      {HERDS.map((id, i) => <Line key={id} a={T(id).base} b={vet.base} bow={0.1} i={i} />)}
      {COWS.map((id, i) => <Ring key={id} m={W} at={T(id).base} r={3} i={i + 3} />)}
    </>,
    pins: [{ at: [dairy.at[0], dairy.at[1] - 56], text: "Herd 041", tone: "id" }, { at: [vet.at[0], vet.at[1] - 40], text: "Veterinary centre", tone: "name" }],
    card: (
      <ApCard title="Visit, Herd 041">
        <Rows rows={[["Animals counted", "6", "ok"], ["Vaccine batch", "Scanned", "ok"], ["Place", "Dairy farm", "ok"]]} />
        <Made pf="sangam" name="Field Capture" />
      </ApCard>
    ),
  },
  {
    pf: "drishti", cam: [1200, 1200, 1.35], corner: "top",
    line: "Every visit adds to its farm, so the map shows which herds are protected and which were never visited.",
    layer: <>{FARMS.map((f, i) => <Area key={f.name} m={W} at={f.at} r={20} level={f.level} i={i} />)}</>,
    pins: [{ at: [T("cow-village").at[0], T("cow-village").at[1] - 50], text: "Herd 052, few vaccinated" }],
    card: (
      <ApCard title="Vaccinated, by farm">
        <Legend items={[["is-3", "All animals"], ["is-2", "Most animals"], ["is-1", "Few animals"], ["is-0", "No visit recorded"]]} />
        <Made pf="drishti" name="Interactive Maps" />
      </ApCard>
    ),
  },
  {
    pf: "chakra", cam: [1180, 1080, 1.9], corner: "left",
    line: "Vaccination rounds are planned, done and evidenced, herd by herd, before anyone signs them off.",
    layer: <>
      {ROUND.slice(1).map((id, i) => <Line key={id} a={T(ROUND[i]).base} b={T(id).base} bow={0.12} i={i} />)}
      {["farm-dairy", "goat-1"].map((id, i) => <Tick key={id} at={[T(id).at[0], T(id).at[1] - 30]} u={u(1.9)} i={i + 3} />)}
      <Tick at={[T("cow-village").at[0], T("cow-village").at[1] - 30]} u={u(1.9)} i={6} bad />
    </>,
    pins: [{ at: [T("cow-village").at[0], T("cow-village").at[1] - 66], text: "Owner away", tone: "flame" }],
    card: (
      <ApCard title="Vaccination round">
        <Rows rows={[["Herd 041", "Done", "ok"], ["Herd 067", "Done", "ok"], ["Herd 052", "Owner away", "warn"]]} />
        <Big label="Herds done this round" value="2 of 3" />
        <Made pf="chakra" name="Field Operations" />
      </ApCard>
    ),
  },
  {
    pf: "kaju", cam: [1000, 1150, 2.3], corner: "top",
    line: "Ask in plain language. Kaju answers from the visit records and cites each one.",
    layer: <>
      <Ring m={W} at={T("cow-village").base} r={8} tone="flame" />
      <Ring m={W} at={T("orchard").base} r={20} tone="flame" i={2} />
      <Spark at={[T("cow-village").at[0] + 16, T("cow-village").at[1] - 26]} u={u(2.3)} i={1} />
      <Spark at={[T("orchard").at[0] + 30, T("orchard").at[1] - 40]} u={u(2.3)} i={3} />
    </>,
    pins: [{ at: [T("cow-village").at[0], T("cow-village").at[1] - 40], text: "Herd 052", tone: "kaju" }, { at: [T("orchard").at[0], T("orchard").at[1] - 80], text: "Orchard herds", tone: "kaju" }],
    card: <KajuCard ask="Which herds are due a vaccination this week?" did={["Read visit records for 38 herds", "Checked each against its schedule"]}
      answer="Four, two of them near the village. A round for Thursday is drafted." />,
  },
];

export function LivestockPage() {
  return (
    <FxPage id="livestock">
      <ApHero name="Livestock" field="Livestock" stage={["research", "Emerging"]}
        title="Every herd on one record."
        lede="Herds, visits, vaccinations and laboratory results, kept together from the farm to the block office."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="/abc-operations" line>See animal health</Btn></>}
        art="farm" cam={[640, 620, 1.1]}
        draw={(m) => { const d = thing(m, "farm-dairy"), c = thing(m, "calf"); return <g data-pf="chakra">
          <Zone pts={d.poly as number[][]} />
          {m.animals.filter((a) => a.id.startsWith("cow-")).map((a, i) => <Ring key={a.id} m={m} at={a.base} r={1.6} i={i + 2} />)}
          <Ring m={m} at={c.base} r={1.6} tone="flame" i={8} />
        </g>; }}
        pins={(m) => [
          { at: [thing(m, "farm-dairy").at[0], thing(m, "farm-dairy").at[1] - 70], text: "Herd 041", tone: "id" },
          { at: [thing(m, "calf").at[0], thing(m, "calf").at[1] - 14], text: "Calf, vaccination due", tone: "flame" },
        ]}
        cards={[
          <ApCard key="a" title="Herd 041">
            <Rows rows={[["Animals", "6"], ["Vaccinated", "5 of 6", "ok"], ["Calf", "Due this week", "warn"], ["Milk sample", "At the laboratory"]]} />
          </ApCard>,
        ]} />

      <ApLayers eyebrow="Four platforms" title="Four layers on one block." art="world" size={W} steps={STEPS} />

      <ApWhere stage={["research", "Emerging"]}
        line="No livestock programme uses Junewell yet; the same record runs live in animal health."
        note="We are looking for one block, its veterinary office and its laboratory to start with."
        more={<Go href="/abc-operations">See animal health</Go>} />

      <FxCta title="Start with one block." lede="Bring the herds, the visits and the laboratory you have.">
        <Btn href="/contact">Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
