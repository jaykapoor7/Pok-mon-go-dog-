/* /applications/livestock: an emerging application.

   What a herd health record holds, said once over the dairy farm; then
   four steps, each with a card: visit capture, coverage by farm,
   vaccination rounds and due lists. One availability line: no livestock
   programme uses Junewell yet. No surveillance model is claimed. Every
   figure is sample data with neutral names only. */

import { Btn, FxCta, FxPage } from "../fx/parts";
import { ApCard, ApHero, ApWork, Area, Availability, Big, KajuCard, Legend, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import type { ApStep } from "./ap-layers";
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
    pf: "sangam", name: "Visit capture", cam: [1300, 1080, 1.6], corner: "left",
    line: "A veterinary worker records each visit on a phone: the herd, the animals examined, the vaccine batch and the location.",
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
    pf: "drishti", name: "Coverage by farm", cam: [1200, 1200, 1.35], corner: "top",
    line: "Visits are aggregated by farm, so a map shows the share of each herd vaccinated and the herds with no recorded visit.",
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
    pf: "chakra", name: "Vaccination rounds", cam: [1180, 1080, 1.9], corner: "left",
    line: "A round is planned as a list of herds. Each stop is recorded with its evidence, and a missed herd stays open with the reason.",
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
    pf: "kaju", name: "Due lists", cam: [1000, 1150, 2.3], corner: "top",
    line: "The agent compares visit records with each herd's schedule and drafts the next round for a veterinary officer to confirm.",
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
        title="Herd health records"
        lede="Herds, visits, vaccinations and laboratory results are kept as one record per herd, from the farm visit to the block veterinary office."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="#work" line>How it would work</Btn></>}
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

      <ApWork title="From a farm visit to a due list"
        lede="The steps below use the record structures already in use for animal health, applied to herds and farms."
        steps={STEPS.map((x) => ({ name: x.name!, line: x.line, card: x.card }))}
        foot={<Availability>Livestock is an emerging application, and no livestock programme runs on Junewell yet. We are looking for one block, with its veterinary office and laboratory, as a first pilot.</Availability>} />

      <FxCta title="Pilot in one block" lede="A pilot begins with the herds, the visit records and the laboratory a block already has.">
        <Btn href="/contact">Work with us</Btn><Btn href="/abc-operations" line>Animal health</Btn>
      </FxCta>
    </FxPage>
  );
}
