/* /for-governments: the office that funds and answers for a public
   programme. What it is asked, the programme as it would open it, what
   exists for it and at what stage, and what Junewell does not do. */

import { Check, TriangleAlert } from "lucide-react";
import { Btn, Caps, Close, Facts, Go, Hero, Page, Panel, Sec, Stands, Uses, app, solution } from "./parts";
import { Rise } from "./Rise";

const S = solution("gov");

/* An illustrative programme, by ward. `done` is recorded units; `ok` of them passed every check. */
const WARDS: { ward: string; op: string; done: number; ok: number; wait: number; back: number }[] = [
  { ward: "Ward 12", op: "Operator A", done: 148, ok: 139, wait: 6, back: 3 },
  { ward: "Ward 14", op: "Operator A", done: 96, ok: 96, wait: 0, back: 0 },
  { ward: "Ward 17", op: "Operator B", done: 121, ok: 104, wait: 12, back: 5 },
  { ward: "Ward 21", op: "Operator B", done: 64, ok: 57, wait: 7, back: 0 },
];
const MAX = Math.max(...WARDS.map((w) => w.done));

function ProgrammeView() {
  const sum = (k: "done" | "ok" | "wait" | "back") => WARDS.reduce((n, w) => n + w[k], 0);
  return (
    <Rise>
      <Panel title="Animal birth control programme" sub="September, four wards, two operators" tag="Illustrative records"
        foot={<><span><b>{sum("ok")}</b> of {sum("done")} recorded units pass every check</span><span>Counts of records. Not an estimate of the population.</span></>}>
        <p className="sy-pn-bar"><span><b>{sum("wait")}</b> units waiting for a decision, <b>{sum("back")}</b> returned to the operator</span><span className="sy-v is-blue">Opens to each unit</span></p>
        <table className="sy-pn-tbl">
          <caption>Recorded units by ward, with how many pass every check</caption>
          <thead><tr><th scope="col">Ward</th><th scope="col" className="is-num">Recorded</th><th scope="col">Passing every check</th><th scope="col" className="is-num is-opt">Waiting</th><th scope="col" className="is-opt">Returned</th></tr></thead>
          <tbody>
            {WARDS.map((w) => (
              <tr key={w.ward}>
                <th scope="row">{w.ward}<small>{w.op}</small></th>
                <td className="is-num">{w.done}</td>
                <td className="is-meter"><span className="sy-bar is-neem" style={{ width: `${(w.done / MAX) * 100}%` }} role="img" aria-label={`${w.ok} of ${w.done} pass`}><i style={{ ["--v" as string]: (w.ok / w.done) * 100 }} /></span></td>
                <td className="is-num is-opt">{w.wait}</td>
                <td className="is-opt">{w.back ? <em className="sy-v is-warn"><TriangleAlert size={11} aria-hidden /> {w.back} returned</em> : <em className="sy-v is-ok"><Check size={11} aria-hidden /> None</em>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </Rise>
  );
}

export function GovernmentPage() {
  return (
    <Page id="government">
      <Hero name="Government" trail={["Solutions", "/#solutions"]} art={S.art} uses={S.uses}
        title="See what a public programme did, unit by unit."
        lede="A municipal office funds work it cannot stand beside. Junewell gives the office the same record the operator works on, so each unit can be checked before it is accepted, and the programme can be seen as a whole.">
        <Btn href="/demo?type=pilot">Book a demo</Btn><Btn href="/solutions/procurement" line>Procurement and verification</Btn>
      </Hero>

      <Sec n={2} name="The questions" title="Three questions an office is asked, and rarely has the record to answer.">
        <Facts items={[
          ["What was done?", "Each sterilisation, dose and follow-up is a record tied to one animal, a place and a date, entered by the people who did the work."],
          ["Was it done as agreed?", "Each unit is checked against the required evidence and the agreed rate before an officer sees it. What is missing is named."],
          ["What did it change?", "Recorded work is shown by ward and over time. Junewell reports what was recorded. It does not claim an outcome the record cannot show."],
        ]} />
      </Sec>

      <Sec n={3} name="The programme" note="Illustrative records" tone="tint"
        title="A programme, as the office that funds it would open it."
        lede="Every figure opens down to the units underneath, and every unit to its evidence. A reviewing officer sees only the packages submitted to their own office.">
        <ProgrammeView />
        <Stands stage="staging">Review by a paying office runs on the demonstration site, with sample records. The feature works. No municipal office has adopted it or accepted a package on it.</Stands>
      </Sec>

      <Sec n={4} name="What it covers" note="With the stage of each"
        title="What exists for a government office today, and what is being built."
        lede="Programmes and their evidence run on real records now. Review by the paying office is in staging. Contracts, tenders and budgets are in development.">
        <Caps items={[
          app("chakra", "Programme Management"), app("chakra", "Evidence Verification"), app("chakra", "Compliance and Auditing"),
          app("drishti", "Interactive Maps"), app("drishti", "Population Intelligence"),
          app("chakra", "Government Procurement"), app("chakra", "Approvals"), app("drishti", "Surveillance and Early Warning"),
          app("chakra", "Contract Management"), app("chakra", "Tenders"), app("chakra", "Command Centre"),
        ]} />
      </Sec>

      <Uses n={5} ids={S.uses} why={{
        chakra: "Where the office works: programmes, packages, and a decision on each unit by a named officer.",
        sangam: "Holds the record the operator and the office both read, with the source of every line.",
        drishti: "Shows recorded work by ward and over time, with the unrecorded drawn as unrecorded.",
        kaju: "Pre-checks waiting packages and drafts the monthly note. It cannot accept or return a claim.",
      }} />

      <Sec n={6} name="Where it stops" tone="tint" title="What Junewell does not do for a government office.">
        <ul className="sy-pg-not">
          <li><b>It does not pay</b><span>Junewell records that a claim was verified and accepted. The transfer happens in the office&apos;s own payment system, and is not recorded as done here.</span></li>
          <li><b>It is not connected to a government portal</b><span>No municipal or state system is integrated. One would be connected only at a department&apos;s request.</span></li>
          <li><b>It holds no empanelment or certification</b><span>No ISO 27001, SOC 2 or government empanelment. This is stated in any procurement. <Go href="/data-governance#security" small>Security, in full</Go></span></li>
        </ul>
      </Sec>

      <Close n={7} title="Start with one programme, in one office."
        lede="A pilot is scoped in writing first: the wards, the operator, the registers to bring in, and what the office needs to see. The office's records stay the office's.">
        <Btn href="/demo?type=pilot">Book a demo</Btn><Btn href="/platforms/chakra" line>Chakra, in full</Btn>
      </Close>
    </Page>
  );
}
