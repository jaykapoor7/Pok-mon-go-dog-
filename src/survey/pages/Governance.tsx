/* /data-governance: data governance and security, on one page. Who owns
   a record (the organisation that recorded it, not Junewell), who may
   see which part of it, the controls that run today, and the claims that
   are not made. /security leads here in the survey build. */

import Link from "next/link";
import { Btn, Close, Facts, Go, Hero, Page, Panel, Sec } from "./parts";
import { Rise } from "./Rise";

const WHO = ["Recording organisation", "Reviewing office", "Approved researcher", "Public"];
type Cell = [string, "ok" | "blue" | "none" | "plain"];
const ROWS: { part: string; note: string; cells: Cell[] }[] = [
  { part: "Animal and care history", note: "Photographs, procedures, doses, outcome", cells: [["Full record", "ok"], ["In submitted packages", "blue"], ["De-identified extract", "blue"], ["Published", "ok"]] },
  { part: "Exact location", note: "Where an animal was seen or released", cells: [["Full record", "ok"], ["In submitted packages", "blue"], ["Area only", "blue"], ["Locality only", "blue"]] },
  { part: "Evidence and claims", note: "Photographs, sign-offs, amounts", cells: [["Full record", "ok"], ["In submitted packages", "blue"], ["Not shown", "none"], ["Not shown", "none"]] },
  { part: "Veterinary notes", note: "Clinical detail on a case", cells: [["Authorised members", "ok"], ["Not shown", "none"], ["Not shown", "none"], ["Not shown", "none"]] },
  { part: "Reporter identity", note: "Name and contact of a person who reported", cells: [["Authorised members", "ok"], ["Not shown", "none"], ["Not shown", "none"], ["Not shown", "none"]] },
  { part: "Internal operations", note: "Staff, costs, source workbooks", cells: [["Administrators", "ok"], ["Not shown", "none"], ["Not shown", "none"], ["Not shown", "none"]] },
];

function Matrix() {
  return (
    <Rise>
      <Panel title="Who may open what" sub="One organisation's records, and four kinds of reader" tag="Illustrative of the rules"
        foot={<><span>Kaju is not a reader of its own. It opens what the person asking may open.</span></>}>
        <div className="sy-mx" role="table" aria-label="Parts of a record, and what each kind of reader may open">
          <div className="sy-mx-row sy-mx-head" role="row"><span role="columnheader">Part of the record</span>{WHO.map((w) => <span key={w} role="columnheader">{w}</span>)}</div>
          {ROWS.map((r) => (
            <div className="sy-mx-row" role="row" key={r.part}>
              <span role="rowheader">{r.part}<small>{r.note}</small></span>
              {r.cells.map(([t, k], i) => <span role="cell" key={i} data-who={WHO[i]}><em className={`sy-v${k === "plain" ? "" : ` is-${k}`}`}>{t}</em></span>)}
            </div>
          ))}
        </div>
      </Panel>
    </Rise>
  );
}

const HISTORY: [string, string, string, string][] = [
  ["Status changed to Released", "Field staff, operator", "6 Sep, 09:12", "is-done"],
  ["Post-operative check recorded", "Veterinarian, operator", "4 Sep, 16:40", "is-done"],
  ["Follow-up scheduled", "Prepared by Kaju, confirmed by a coordinator", "3 Sep, 10:05", "is-done"],
  ["Surgery signed off", "Veterinarian, operator", "2 Sep, 14:20", "is-done"],
  ["Record created", "Imported from a register, batch 12", "2 Sep, 08:31", "is-done"],
];

function History() {
  return (
    <Rise>
      <Panel title="SP-D-4K7M2Q, history" sub="Every change, with who made it and when" tag="Illustrative records" foot={<><span>Corrections are added to the history. Nothing is written over.</span></>}>
        <div className="sy-pn-body">
          <ol className="sy-pn-steps">{HISTORY.map(([t, who, at, c]) => <li key={t} className={c}><b>{t}</b><em className="sy-pn-who">{at}</em><small>{who}</small></li>)}</ol>
        </div>
      </Panel>
    </Rise>
  );
}

const CONTROLS: [string, string][] = [
  ["Permissions in the database", "Row-level security decides every read and write, by organisation and role. Hiding a button is never the guard."],
  ["Organisation isolation", "An organisation's records are readable only by its own members. A reviewer sees only the packages submitted to their office."],
  ["Roles are assigned", "An administrator adds each member with an email and a role. Sign-in is by emailed code. No passwords are stored."],
  ["Provenance", "Imported, community-reported and operator-created records are labelled, and are never mixed."],
  ["AI under the same rules", "Kaju reads with the signed-in person's session and saves nothing without their confirmation."],
  ["Hosting", "Managed Postgres and a hosted web application, both over TLS."],
];

export function GovernancePage() {
  return (
    <Page id="governance">
      <Hero name="Data governance and security"
        title="The organisation that records it owns it."
        lede="Junewell hosts records for institutions. Hosting them gives Junewell no ownership of them and no commercial right to them. What Junewell may do with a record is set by contract with its owner, and enforced by permission in the database.">
        <Btn href="/demo">Book a demo</Btn><a href="#security" className="sy-btn is-line">Security controls</a>
      </Hero>

      <Sec n={2} name="Ownership" title="Three rules about whose data it is.">
        <Facts items={[
          ["Recorded by you, owned by you", "A record belongs to the organisation that recorded it. Hosting it gives Junewell no right to sell it, license it or reuse it."],
          ["Shared only by you", "A funder, a reviewing office or a researcher sees a record only when its owner submits or releases it. Junewell cannot release it on its own."],
          ["Yours to take away", "Registers, evidence and reports export in open formats at any time, with their sources attached."],
        ]} />
      </Sec>

      <Sec n={3} name="Access" note="Illustrative of the rules" tone="tint"
        title="The same record, opened by different readers."
        lede="Permission is set by organisation, by role and by record, and checked in the database on every read. The same rules bind people, exports and AI.">
        <Matrix />
      </Sec>

      <Sec n={4} name="Security" note="Controls in the product today" id="security"
        title="Every change has a name on it."
        lede="These controls run now, on real records. They are reviewed by the team that builds them, and that is said plainly below.">
        <div className="sy-pg-split is-flip">
          <dl className="sy-rules">{CONTROLS.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>
          <History />
        </div>
        <p className="sy-data-more"><Go href="/security/summary">Security summary</Go><Go href="/data-processing">Data processing</Go><Go href="/status">Live status</Go></p>
      </Sec>

      <Sec n={5} name="Not claimed" tone="tint" title="What Junewell does not claim."
        lede="A security claim is only useful if it is true. These are the ones not made, and they are stated in any procurement.">
        <ul className="sy-pg-not">
          <li><b>No certifications</b><span>Junewell holds no ISO 27001, no SOC 2 and no government empanelment.</span></li>
          <li><b>No India residency guarantee</b><span>The database is not hosted in an Indian region today. Say so if a contract requires it.</span></li>
          <li><b>No external audit yet</b><span>No independent security review has been done. When one is, it will be published.</span></li>
        </ul>
      </Sec>

      <Sec n={6} name="People" title="A record of animals, not of people."
        lede="Much of the record is public by design: an animal, the care it received, the area it lives in. The people around it are not.">
        <Facts cols={4} items={[
          ["Published", "The animal's record: photographs of the animal, an approximate locality, its case history and the outcome."],
          ["Never published", "Reporter names and contact details, account identifiers, and an organisation's internal detail."],
          ["Not collected", "No advertising identifiers, no cross-site tracking and no third-party analytics tags."],
          ["Removable", <>Anyone may ask for a photograph or record to be reviewed and taken down. <Go href="/report-content" small>Report content</Go></>],
        ]} />
        <p className="sy-s" style={{ marginTop: 28, maxWidth: "52em", color: "var(--sy-ink-3)" }}>This page is written with reference to the Digital Personal Data Protection Act, 2023. It describes practice and is not a certificate of compliance. The formal terms are in the <Link href="/privacy">privacy policy</Link>.</p>
      </Sec>

      <Close n={7} title="Ask how a record is kept."
        lede="For procurement and compliance review, or to report a vulnerability, write to us with the details. We reply, fix, and credit the reporter if they wish.">
        <Btn href="/contact?subject=Data%20governance%20question">Write to us</Btn><Btn href="/platform" line>The shared foundation</Btn>
      </Close>
    </Page>
  );
}
