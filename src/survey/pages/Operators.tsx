/* /for-ngos: NGOs and field operators. The people who do the work: the
   phone in the field, the day's queue in the office, the registers they
   already keep, and the plain fact that their records are theirs. Field
   partners are named only from the list the customers page keeps. */

import { Camera, Check, CloudOff, MapPin } from "lucide-react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Btn, Caps, Close, Facts, Go, Hero, Page, Panel, Sec, Uses, app, solution } from "./parts";
import { Rise } from "./Rise";

const S = solution("ngo");

function Phone() {
  return (
    <div className="sy-ph-wrap">
      <div className="sy-ph" role="group" aria-label="Field capture on a phone, illustrative">
        <div className="sy-ph-in">
          <div className="sy-ph-bar"><span>New capture</span><em className="sy-v is-warn"><CloudOff size={11} aria-hidden /> No signal</em></div>
          <div className="sy-ph-body">
            <ul className="sy-ph-shots">
              <li><Camera size={16} aria-hidden />Capture</li>
              <li><MapPin size={16} aria-hidden />Place</li>
              <li className="is-none"><Camera size={16} aria-hidden />Ear notch</li>
            </ul>
            <ul className="sy-ph-list">
              <li><span>Identifier<small>Given when saved</small></span><b className="sy-code">SP-D-9T3HXA</b></li>
              <li><span>Programme<small>Animal birth control</small></span><em className="sy-v is-blue">Ward 12</em></li>
              <li><span>Waiting to send<small>Sent when the phone has signal</small></span><em className="sy-v">3 records</em></li>
            </ul>
            <span className="sy-ph-save">Save on this phone</span>
          </div>
        </div>
      </div>
      <span className="sy-st is-demo">Illustrative</span>
    </div>
  );
}

const TODAY: [string, string, string, string][] = [
  ["Post-operative check due", "SP-D-4K7M2Q, day 3", "Due today", "is-warn"],
  ["Release photograph missing", "Claim ABC-0924", "Evidence", "is-warn"],
  ["Draft from the field", "New capture, Ward 12", "Review", "is-blue"],
  ["Follow-up requested", "By the hospital, two days ago", "Assign", "is-blue"],
  ["Month's package", "9 of 12 units pass every check", "Prepared", "is-ok"],
];

function Today() {
  return (
    <Rise>
      <Panel title="Today" sub="What needs a person, in one queue" tag="Illustrative records" foot={<><span>Prepared by Kaju where marked. Nothing is sent or saved until someone confirms.</span></>}>
        <table className="sy-pn-tbl">
          <caption>The day&apos;s queue for an operator</caption>
          <thead><tr><th scope="col">Needs attention</th><th scope="col" className="is-opt">Record</th><th scope="col">Next</th></tr></thead>
          <tbody>{TODAY.map(([t, r, n, c]) => <tr key={t}><th scope="row">{t}</th><td className="is-opt">{r}</td><td><em className={`sy-v ${c}`}>{c === "is-ok" ? <Check size={11} aria-hidden /> : null} {n}</em></td></tr>)}</tbody>
        </table>
      </Panel>
    </Rise>
  );
}

export function OperatorsPage() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <Page id="operators">
      <Hero name="NGOs and field operators" trail={["Solutions", "/#solutions"]} art={S.art} uses={S.uses}
        title="Do the day's work, and keep the record that proves it."
        lede="For the organisations that catch, treat, sterilise, vaccinate and release. Record once, in the field, and the same record serves the vet, the coordinator, the funder's report and the claim.">
        <Btn href="/demo?type=demo">Book a demo</Btn><Btn href="/partner-apply" line>Apply for a workspace</Btn>
      </Hero>

      <Sec n={2} name="In the field" note="Illustrative records" tone="tint"
        title="A phone in the field. One queue in the office."
        lede="Field staff record animals, visits and evidence on a phone browser, with or without signal. What they record arrives in the office as the day's work, alongside what is due and what is missing.">
        <div className="sy-pg-split">
          <Phone />
          <div className="sy-pg-stack">
            <Today />
            <p className="sy-s">Kaju runs on record tools and fixed rules today, with no language model called. It finds what is missing and prepares the next step. A person confirms it.</p>
          </div>
        </div>
      </Sec>

      <Sec n={3} name="What a team uses" note="With the stage of each"
        title="What an operator works with today.">
        <Caps items={[
          app("sangam", "Field Capture"), app("chakra", "Field Operations"), app("chakra", "Programme Management"),
          app("sangam", "Data Integration"), app("chakra", "Evidence Verification"), app("kaju", "Kaju Workspace"), app("kaju", "Human Approval"),
          app("kaju", "Document Intelligence"), app("chakra", "Work Orders and Contractor Management"),
        ]} />
      </Sec>

      <Sec n={4} name="Your records" tone="tint" title="What you record is yours."
        lede="Junewell hosts an organisation's records. Hosting gives Junewell no ownership of them and no right to sell or share them.">
        <Facts items={[
          ["You own it", <>The organisation that recorded a line owns it. A funder or an office sees only what you submit to it. <Go href="/data-governance" small>Data governance</Go></>],
          ["It leaves as it arrived", "Registers, evidence and reports export to spreadsheet, CSV and PDF at any time, with their sources attached."],
          ["Old registers stay labelled", "A spreadsheet you bring in keeps its file and batch. Imported history is never shown as today's work."],
        ]} />
        <div className="sy-partners">
          <h3 className="sy-m"><b>{partners.length}</b> field partners in <b>{cities}</b> cities work with Junewell today</h3>
          <ul>{partners.map((p) => <li key={p.name}>{p.name}<small>{p.city}</small></li>)}</ul>
          <Go href="/customers" small>In what capacity</Go>
        </div>
      </Sec>

      <Uses n={5} ids={S.uses} why={{
        chakra: "The day's queue, programmes step by step, and the month's package prepared for the office that funds you.",
        sangam: "Capture on a phone, imports of the registers you already keep, and the source of every line.",
        kaju: "Finds missing evidence and overdue follow-ups, and prepares records for a person to confirm.",
      }} />

      <Close n={6} title="Start with the register you already keep."
        lede="Bring a spreadsheet and one programme. We walk through your own workflow, from capture to report, before anything is agreed.">
        <Btn href="/demo?type=demo">Book a demo</Btn><Go href="/abc-operations">Animal population management</Go>
      </Close>
    </Page>
  );
}
