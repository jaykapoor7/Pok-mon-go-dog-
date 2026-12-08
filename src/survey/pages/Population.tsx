/* /abc-operations: animal population management. Birth control and
   vaccination, animal by animal: the journey each one takes, what a ward's
   records add up to, and the line between a count of records and an
   estimate of a population. */

import { Btn, Caps, Close, Go, Hero, Page, Panel, Sec, Stands, Uses, app, solution } from "./parts";
import { Rise } from "./Rise";

const S = solution("animal");

const JOURNEY: [string, string][] = [
  ["Catch", "Where and when, with a photograph, recorded on a phone."],
  ["Identify", "An identifier for this animal, checked against those already on record."],
  ["Operate", "The surgery, the veterinarian and the sign-off."],
  ["Vaccinate", "The dose and its date, on the same record."],
  ["Recover", "Post-operative checks until the animal is fit to go."],
  ["Release", "Back where it was caught, with a photograph and a place."],
];

/* Illustrative areas. `n` animals on record; of them `s` recorded sterilised, `v` recorded vaccinated in the last twelve months. */
const AREAS: { a: string; n: number | null; s: number; v: number }[] = [
  { a: "Market street", n: 212, s: 161, v: 148 },
  { a: "Tank road", n: 134, s: 71, v: 88 },
  { a: "Hospital quarter", n: 97, s: 80, v: 43 },
  { a: "Banyan colony", n: 58, s: 19, v: 22 },
  { a: "East plots", n: null, s: 0, v: 0 },
];

function AreaView() {
  return (
    <Rise>
      <Panel title="Animals on record, by area" sub="One ward, five areas" tag="Illustrative records"
        foot={<><span><b>Recorded</b> means an animal with a record. Animals nobody has recorded are not counted.</span></>}>
        <table className="sy-pn-tbl">
          <caption>Animals on record by area, with how many are recorded as sterilised and as vaccinated</caption>
          <thead><tr><th scope="col">Area</th><th scope="col" className="is-num">On record</th><th scope="col">Recorded sterilised</th><th scope="col" className="is-opt">Vaccinated, last 12 months</th></tr></thead>
          <tbody>
            {AREAS.map((r) => (
              <tr key={r.a}>
                <th scope="row">{r.a}</th>
                {r.n === null ? <><td className="is-num"><em className="sy-v is-none">Not recorded</em></td><td className="is-meter"><span className="sy-bar" role="img" aria-label="Not recorded" /></td><td className="is-meter is-opt"><span className="sy-bar" role="img" aria-label="Not recorded" /></td></> : <>
                  <td className="is-num">{r.n}</td>
                  <td className="is-meter"><span className="sy-bar is-neem" role="img" aria-label={`${r.s} of ${r.n}`}><i style={{ ["--v" as string]: (r.s / r.n) * 100 }} /></span></td>
                  <td className="is-meter is-opt"><span className="sy-bar" role="img" aria-label={`${r.v} of ${r.n}`}><i style={{ ["--v" as string]: (r.v / r.n) * 100 }} /></span></td>
                </>}
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Rise>
  );
}

export function PopulationPage() {
  return (
    <Page id="population">
      <Hero name="Animal population management" trail={["Solutions", "/#solutions"]} art={S.art} uses={S.uses}
        title="Know which animals a programme has reached."
        lede="Birth control and vaccination work one animal at a time, and are judged a ward at a time. Junewell keeps both: each animal's record from catch to release, and what those records add up to, area by area.">
        <Btn href="/demo">Book a demo</Btn><Btn href="/for-ngos" line>For operators and field teams</Btn>
      </Hero>

      <Sec n={2} name="One animal" title="Six steps, each with its own evidence."
        lede="The record is made as the work is done, by the person doing it. A step without its evidence is shown as missing, not assumed.">
        <ol className="sy-chain" aria-label="An animal's journey through a birth control programme">
          {JOURNEY.map(([t, d], i) => <li key={t}><span className="sy-m"><b>{i + 1}</b></span><b>{t}</b><span>{d}</span></li>)}
        </ol>
      </Sec>

      <Sec n={3} name="One ward" note="Illustrative records" tone="tint"
        title="What the records add up to, and what they cannot say."
        lede="A ward's view counts records: animals someone has recorded, and what was done for each. It is not a census. Where nobody has recorded anything, the area is hatched rather than shown as zero.">
        <div className="sy-pg-split is-flip">
          <AreaView />
          <dl className="sy-rules">
            <div><dt>A count is a count</dt><dd>A number of recorded animals is never presented as the population of an area, or as coverage of it.</dd></div>
            <div><dt>Unknown stays unknown</dt><dd>An area with no records is drawn as not recorded. It is not coloured as low.</dd></div>
            <div><dt>Imported is labelled</dt><dd>Past registers brought in from a spreadsheet keep their source and are never counted as today&apos;s work.</dd></div>
            <div><dt>Estimates are research</dt><dd>Estimating a population from records needs a method and its uncertainty. That work is not done, and no estimate is shown.</dd></div>
          </dl>
        </div>
      </Sec>

      <Sec n={4} name="What it covers" note="With the stage of each"
        title="Running the programme is live. Planning it from models is research.">
        <Caps items={[
          app("sangam", "Field Capture"), app("chakra", "Programme Management"), app("chakra", "Evidence Verification"),
          app("drishti", "Interactive Maps"), app("drishti", "Population Intelligence"),
          app("sangam", "Data Quality and Validation"), app("drishti", "Geographic Layers"),
          app("sangam", "Identity Studio"), app("drishti", "Intervention Planning and Scenario Comparison"), app("drishti", "Simulation and Optimization"),
        ]} />
        <Stands stage="research">Recognising the same animal across two organisations, estimating a population, and comparing where to work next are research. They are named here so the direction is clear, not because they exist.</Stands>
      </Sec>

      <Uses n={5} ids={S.uses} why={{
        sangam: "Holds each animal's record, its identifier, and the source of every line, including imported registers.",
        chakra: "Runs the programme step by step and checks the evidence on every unit.",
        drishti: "Shows recorded animals and recorded work by area, and draws what is not recorded as not recorded.",
      }} />

      <Close n={6} title="Bring one programme, and its old registers."
        lede="Past registers are read in as they are and labelled as imported. New work is recorded on a phone. Both belong to the organisation that recorded them.">
        <Btn href="/demo">Book a demo</Btn><Go href="/solutions/procurement">How the work is verified and claimed</Go>
      </Close>
    </Page>
  );
}
