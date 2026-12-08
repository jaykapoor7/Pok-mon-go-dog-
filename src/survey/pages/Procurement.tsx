/* /solutions/procurement: procurement and verification. Where Junewell
   is bought: an office that pays by the unit checks each unit before it
   accepts it. The contract's terms, a claim read against them, and the
   line between an accepted claim and a payment, which Junewell does not
   make. Review by a paying office is in staging and the page says so. */

import { Check, TriangleAlert } from "lucide-react";
import { Btn, Caps, Close, Go, Hero, Page, Panel, Sec, Stands, Uses, app, solution } from "./parts";
import { Rise } from "./Rise";

const S = solution("procurement");

const NEEDS = ["Capture photograph", "Surgery photograph", "Ear-notch photograph", "Release photograph", "Release location"];

function Terms() {
  return (
    <Panel title="Contract terms" sub="Animal birth control, one ward, one year" tag="Illustrative"
      foot={<><span>Agreed once. Applied to every claim.</span></>}>
      <div className="sy-pn-body">
        <dl className="sy-pn-kv">
          <div><dt>Paying office</dt><dd>Ward office</dd></div>
          <div><dt>Operator</dt><dd>Animal birth control centre</dd></div>
          <div><dt>Unit</dt><dd>One sterilisation, one animal</dd></div>
          <div><dt>Rate</dt><dd>₹1,650 a unit</dd></div>
          <div><dt>Sign-off</dt><dd>Veterinarian, by name</dd></div>
        </dl>
        <p className="sy-pn-h">Evidence each unit must carry</p>
        <ul className="sy-pn-checks is-2">{NEEDS.map((n) => <li key={n}><Check aria-hidden />{n}</li>)}</ul>
      </div>
    </Panel>
  );
}

const CHECKS: [string, boolean][] = [
  ["Veterinary authorisation is recorded", true],
  ["A coordinator reviewed the evidence", true],
  ["The claim is linked to an animal record", true],
  ["The contract has a rate for the procedure", true],
  ["The amount equals units multiplied by rate", true],
  ["One sterilisation for each animal", true],
  ["Not claimed twice in this package", true],
  ["Required evidence is present", false],
];

function ClaimCheck() {
  return (
    <Rise>
      <Panel title="Claim ABC-0924, read against the contract" sub="Sterilisation, 2 September, animal SP-D-4K7M2Q" tag="Illustrative records"
        foot={<><span>Nothing is accepted automatically. Each line waits for a person.</span><span>Junewell does not process payments.</span></>}>
        <div className="sy-pn-two">
          <div className="sy-pn-body">
            <p className="sy-pn-h">Eight checks, before an officer opens it</p>
            <ul className="sy-pn-checks">
              {CHECKS.map(([t, ok]) => <li key={t} className={ok ? undefined : "is-bad"}>{ok ? <Check aria-hidden /> : <TriangleAlert aria-hidden />}<span>{ok ? t : "Required evidence: release photograph missing"}</span></li>)}
            </ul>
          </div>
          <div className="sy-pn-body">
            <p className="sy-pn-h">Decision</p>
            <dl className="sy-pn-kv">
              <div><dt>Amount claimed</dt><dd>₹1,650</dd></div>
              <div><dt>Decision</dt><dd><em className="sy-v is-warn">Returned</em></dd></div>
              <div><dt>By</dt><dd>Reviewing officer, ward office</dd></div>
              <div><dt>Reason</dt><dd>Release photograph not on record</dd></div>
              <div><dt>Payment</dt><dd><em className="sy-v is-none">Not held in Junewell</em></dd></div>
            </dl>
            <p className="sy-pn-note is-blue"><b>Note to the operator, drafted by Kaju.</b> Release photograph is not on record for ABC-0924. Please add it and submit the claim again.</p>
          </div>
        </div>
      </Panel>
    </Rise>
  );
}

const CHAIN: [string, string][] = [
  ["Contract", "Rates and required evidence, agreed once."],
  ["Work", "Done by the operator the programme funds."],
  ["Evidence", "Photographs, sign-offs and places, recorded as the work happens."],
  ["Claim", "One line for each unit, linked to the animal."],
  ["Review", "Every line checked against the contract before an officer sees it."],
  ["Decision", "Accepted, queried, returned or rejected, with a name and a reason."],
];

export function ProcurementPage() {
  return (
    <Page id="procurement">
      <Hero name="Procurement and verification" trail={["Solutions", "/#solutions"]} aside={<Terms />} uses={S.uses}
        title="From contract to accepted claim, on one record."
        lede="Public programmes pay by the unit. Junewell lets the office that pays read each unit against what was agreed: the rate, the evidence, the sign-off. An officer decides each line, by name. This is where institutions start with Junewell.">
        <Btn href="/demo?type=pilot">Book a demo</Btn><a href="#payments" className="sy-btn is-line">What about payment</a>
      </Hero>

      <Sec n={2} name="The cycle" title="Six steps, each one leaving a record the next can check.">
        <ol className="sy-chain" aria-label="From contract to decision">
          {CHAIN.map(([t, d], i) => <li key={t}><span className="sy-m"><b>{i + 1}</b></span><b>{t}</b><span>{d}</span></li>)}
        </ol>
      </Sec>

      <Sec n={3} name="One claim" note="Illustrative records" tone="tint"
        title="A claim arrives already read against the contract."
        lede="The officer does not hunt for what is wrong. Each line states which checks it passes and which it fails, with the evidence beside it. The decision, and the reason for it, stay on the record.">
        <ClaimCheck />
        <Stands stage="staging">Review by a paying office runs on the demonstration site, with sample records. The feature works end to end. No municipal office has adopted it, and none has accepted a package on it.</Stands>
      </Sec>

      <Sec n={4} name="Payment" note="Where Junewell stops" id="payments"
        title="Verified and accepted is not the same as paid."
        lede="Junewell records what was claimed, what was checked and what an officer decided. It does not hold money, issue a payment or confirm that one was made. Disbursement stays in the office's own treasury system.">
        <Rise>
          <ol className="sy-lg" aria-label="The states of a claim, and where Junewell's record ends">
            <li><span className="sy-m">In Junewell</span><b>Claimed</b><span>The operator submits a unit with its evidence.</span></li>
            <li><span className="sy-m">In Junewell</span><b>Verified</b><span>The unit passes every check against the contract, or is listed with what it fails.</span></li>
            <li><span className="sy-m">In Junewell</span><b>Accepted</b><span>A named officer accepts it for payment. That decision is the last thing Junewell records.</span></li>
            <li className="is-out"><span className="sy-m">Outside Junewell</span><b>Disbursed</b><span>The office pays through its own system. Junewell does not process, hold or confirm the payment.</span></li>
          </ol>
        </Rise>
      </Sec>

      <Sec n={5} name="What it covers" note="With the stage of each" tone="tint"
        title="Evidence checks are live. Office review is in staging. Contracts and tenders are being built.">
        <Caps items={[
          app("chakra", "Evidence Verification"), app("chakra", "Compliance and Auditing"), app("sangam", "Evidence and Provenance"),
          app("chakra", "Government Procurement"), app("chakra", "Approvals"),
          app("chakra", "Contract Management"), app("chakra", "Work Orders and Contractor Management"), app("chakra", "Tenders"), app("chakra", "Resource Allocation and Budget Tracking"),
        ]} />
      </Sec>

      <Uses n={6} ids={S.uses} why={{
        chakra: "Packages, checks and decisions: the working environment for the operator and for the reviewing office.",
        sangam: "Keeps each claim tied to its animal, its procedure and its evidence, with who recorded each.",
        kaju: "Pre-checks every waiting package and drafts the note for a returned claim. It cannot accept, return or approve.",
      }} />

      <Close n={7} title="Check one month of one contract."
        lede="A first review is scoped with the office and the operator it funds: which contract, which units, which evidence. The office keeps its payment system, and its records.">
        <Btn href="/demo?type=pilot">Book a demo</Btn><Go href="/platforms/chakra">See the review working, on Chakra</Go>
      </Close>
    </Page>
  );
}
