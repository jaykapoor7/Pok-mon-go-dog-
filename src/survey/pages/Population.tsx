/* /abc-operations: animal health, the one application live with partners.

   What the field needs, said once over the birth control centre with one
   animal's journey drawn on it. Then the four platforms on the same town
   in the connected world, each adding its layer and each carrying the
   product's own screen as a card: field capture (Sangam), coverage by
   ward (Drishti), the claims check (Chakra) and Kaju's answer. Then how
   far it has got, with the proof on /our-work and /customers, and one
   thing to do. Every value on a card is demonstration data from story.ts
   and says so; each card names the application and its stage as
   platforms.ts states it. */

import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { CLAIMS, DOG, PASSING } from "../story";
import { ApCard, ApHero, ApWhere, Area, Bars, Big, KajuCard, Line, Made, Ring, Rows, Spark, Tick, Zone, man, thing } from "./ap-kit";
import { ApLayers, type ApStep } from "./ap-layers";
import "./ap.css";

const short = (d: string) => d.replace(" 2026", "");
const W = man("world");
const T = (id: string) => thing(W, id);
const u = (z: number) => 3 / z; // painting pixels per screen pixel, for a frame about 800px wide

const vet = T("vetcentre"), office = T("office");
const WARDS: { at: number[]; ward: string; v: number | null }[] = [
  { at: [1960, 880], ward: "Ward 12", v: 76 },
  { at: [1200, 880], ward: "Ward 14", v: 53 },
  { at: [1450, 650], ward: "Ward 17", v: 82 },
  { at: [1680, 1010], ward: "Ward 21", v: 33 },
  { at: [2160, 1130], ward: "Ward 23", v: null },
];
const level = (v: number | null) => (v === null ? 0 : v >= 70 ? 3 : v >= 50 ? 2 : 1) as 0 | 1 | 2 | 3;
const FIELD = ["d-river-1", "d-bridge-1", "d-vet-2", "d-market-1", "d-village-1", "d-village-2"];
const flagged = CLAIMS.filter((c) => c.issue);

const STEPS: ApStep[] = [
  {
    pf: "sangam", cam: [1500, 1000, 1.4],
    line: "Field teams record each animal on a phone, with photo, place and time, even without signal.",
    layer: <>
      <Zone pts={vet.poly as number[][]} />
      {FIELD.map((id, i) => <Line key={id} a={T(id).base} b={vet.base} bow={0.07} i={i} />)}
      {FIELD.map((id, i) => <Ring key={id} m={W} at={T(id).base} r={4.5} i={i + 4} />)}
    </>,
    pins: [{ at: [vet.at[0], vet.at[1] - 40], text: "Animal birth control centre", tone: "name" }, { at: [T("d-river-1").at[0], T("d-river-1").at[1] - 18], text: "SP-D-9T3HXA", tone: "id" }],
    card: (
      <ApCard title="New visit">
        <Rows rows={[["Photo taken", undefined, "ok"], ["Place fixed", "River road, Ward 14", "ok"], ["Status", "Sterilised, ear notched", "ok"]]} />
        <Big label="Saved as" value={<span className="sy-code ap-code-big">SP-D-9T3HXA</span>} />
        <Made pf="sangam" name="Field Capture" />
      </ApCard>
    ),
  },
  {
    pf: "drishti", cam: [1600, 860, 1.5], corner: "top",
    line: "Every record adds to its ward, so coverage builds on the map toward the programme's target.",
    layer: <>{WARDS.map((w, i) => <Area key={w.ward} m={W} at={w.at} r={27} level={level(w.v)} i={i} />)}</>,
    pins: WARDS.filter((w) => w.v === null || w.v < 50).map((w) => ({ at: [w.at[0], w.at[1] - 56], text: w.v === null ? `${w.ward}, not surveyed` : `${w.ward}, ${w.v}%` })),
    card: (
      <ApCard title="Sterilised, by ward">
        <Bars rows={WARDS.map((w) => [w.ward, w.v])} target={70} />
        <p className="ap-bars-k">Programme target, 70%</p>
        <Made pf="drishti" name="Population Intelligence" />
      </ApCard>
    ),
  },
  {
    pf: "chakra", cam: [1560, 800, 2.25],
    line: "Each claim is checked against its evidence and the contract before the paying office decides.",
    layer: <>
      <Zone pts={office.poly as number[][]} />
      <Line a={vet.base} b={office.base} bow={0.3} />
      {["d-vet-2", "d-bridge-1", "d-river-1"].map((id, i) => <Tick key={id} at={[T(id).at[0], T(id).at[1] - 22]} u={u(2.25)} i={i + 3} />)}
      <Tick at={[T("d-vet-1").at[0], T("d-vet-1").at[1] - 22]} u={u(2.25)} i={6} bad />
    </>,
    pins: [{ at: [office.at[0], office.at[1] - 40], text: "Ward office", tone: "name" }, { at: [T("d-vet-1").at[0] + 4, T("d-vet-1").at[1] - 50], text: "ABC-0924", tone: "flame" }],
    card: (
      <ApCard title="Package review">
        <Rows rows={flagged.slice(0, 2).map((c) => [<span key={c.ref} className="sy-code">{c.ref}</span>, c.fails === 0 ? "Release photo missing" : "Amount above rate", "warn"])} />
        <Big label="Claims passing all eight checks" value={`${PASSING} of ${CLAIMS.length}`} note="Accepted is not paid." />
        <Made pf="chakra" name="Government Procurement" />
      </ApCard>
    ),
  },
  {
    pf: "kaju", cam: [1545, 880, 3.1],
    line: "Kaju answers in plain language, cites every record, and drafts the note a person sends.",
    layer: <>
      <Ring m={W} at={T("d-vet-1").base} r={5} tone="flame" />
      <Spark at={[T("d-vet-1").at[0] + 14, T("d-vet-1").at[1] - 20]} u={u(3.1)} i={2} />
      <Spark at={[vet.at[0] - 10, vet.at[1] - 34]} u={u(3.1)} i={4} />
    </>,
    pins: [{ at: [T("d-vet-1").at[0], T("d-vet-1").at[1] - 16], text: DOG.id, tone: "kaju" }],
    card: <KajuCard ask="Which September claims are missing evidence?" did={[`Read ${CLAIMS.length} claims in PKG-2026-09`, "Checked each against the contract"]}
      answer={<>One. <span className="sy-code">ABC-0924</span>, for {DOG.id}, has no release photo. A note to the centre is drafted.</>} foot="The draft waits for you to send" />,
  },
];

export function PopulationPage() {
  return (
    <FxPage id="animal-health" pf="chakra">
      <ApHero name="Animal health" field="Animal health" stage={["live", "Live with partners"]}
        title="Every animal on record."
        lede="Birth control and rabies vaccination, recorded animal by animal in the field and seen ward by ward."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="/our-work" line>See it in use</Btn></>}
        art="centre" cam={[720, 470, 1.06]}
        draw={(m) => { const d = thing(m, "d-plot-1"), a = thing(m, "abc"), k = thing(m, "d-abc-1"); return <g data-pf="sangam">
          <Ring m={m} at={d.base} r={2.2} />
          <Line a={d.base} b={a.base} bow={0.2} />
          <Zone pts={a.poly as number[][]} i={2} />
          <Line a={a.base} b={k.base} bow={0.2} i={3} />
          <Ring m={m} at={k.base} r={1.8} i={8} />
          <Line a={k.base} b={d.base} bow={-0.28} i={6} tone="flame" />
        </g>; }}
        pins={(m) => [
          { at: [thing(m, "d-plot-1").at[0], thing(m, "d-plot-1").at[1] - 16], text: "Caught here", tone: "id" },
          { at: [thing(m, "abc").at[0] + 60, thing(m, "abc").at[1] - 30], text: "Surgery and vaccination" },
          { at: [thing(m, "d-abc-1").at[0], thing(m, "d-abc-1").at[1] - 12], text: "Recovery" },
        ]}
        cards={[
          <ApCard key="a" title={<span className="sy-code">{DOG.id}</span>}>
            <Rows rows={[["Caught", "1 Sep", "ok"], ["Sterilised", short(DOG.sterilised), "ok"], ["Vaccinated", short(DOG.vaccinated), "ok"], ["Release photo", "Missing", "warn"]]} />
          </ApCard>,
        ]} />

      <ApLayers eyebrow="Four platforms" title="Four layers on one town." art="world" size={W} steps={STEPS} />

      <ApWhere stage={["live", "Live with partners"]}
        line="Field capture, evidence checks and maps run with partner organisations on real records."
        note="Claim review by the office that pays is in staging."
        more={<><Go href="/our-work">See our work</Go><Go href="/customers">Customers</Go></>} />

      <FxCta title="Bring one programme." lede="New work goes on phones. Old registers come in as they are.">
        <Btn href="/demo">Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}
