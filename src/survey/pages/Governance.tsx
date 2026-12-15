/* /data-governance: who may read which part of a record, who owns it,
   how every change is kept, and the security controls in operation with
   their current limits. This page and /our-work are the two places the
   site states record ownership. /security leads here in the survey build. */

import type { CSSProperties } from "react";
import { FxCta, FxDark, FxHero, FxPage, FxSec, Btn, Wrap } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { DOG } from "../story";
import { GnAccess } from "./gn-access";
import { GnLedger } from "./gn-ledger";
import "./gn.css";

const V = (i: number) => ({ "--i": i }) as CSSProperties;

const GATES: [string, string, string][] = [
  ["Reviewing office", "the owner submits a package", "Reads the records inside that package."],
  ["Researcher", "the owner approves a request", "Receives a de-identified extract, generalised to areas."],
  ["Public", "the owner publishes", "Sees the published part of the record and a locality."],
];

function Own() {
  return (
    <Reveal className="gn-own">
      <div className="gn-own-top">
        <div className="gn-own-you">
          <p className="gn-own-k">Owner</p>
          <b>The organisation that recorded it</b>
          <div className="sy-card"><header><b className="sy-code">{DOG.id}</b><span className="gn-lock">Owner</span></header><p className="sy-card-sub">Registers, evidence and reports can be exported in open formats at any time.</p></div>
        </div>
        <ul className="gn-own-gates">
          {GATES.map(([who, when, what], i) => (
            <li key={who} style={V(i)}>
              <span className="gn-gate"><i aria-hidden /><em>After {when}</em></span>
              <span className="gn-own-who"><b>{who}</b><small>{what}</small></span>
            </li>
          ))}
        </ul>
      </div>
      <div className="gn-own-host">
        <b>Junewell hosts the record</b>
        <span>A release to any other party is made by the owner.</span>
        <i aria-hidden />
      </div>
    </Reveal>
  );
}

const IN_PLACE: [string, string][] = [
  ["Permissions in the database", "Postgres row-level security evaluates every read and write against the member's organisation and role."],
  ["Organisation isolation", "An organisation's records are readable by its own members. A reviewer reads the packages submitted to their office."],
  ["Assigned roles", "An administrator adds each member with an email address and a role. Sign-in is by emailed code, so no passwords are stored."],
  ["Provenance labels", "Imported, community-reported and operator-created records are labelled by source and kept as separate classes."],
  ["Agent access", "The agent reads with the signed-in person's session, and a change it drafts is saved after that person confirms it."],
  ["Hosting", "The database is managed Postgres and the web application is hosted, both served over TLS."],
];
const LIMITS: [string, string][] = [
  ["Certifications", "Junewell holds no ISO 27001 or SOC 2 certification and no government empanelment."],
  ["Data residency", "The database is not hosted in an Indian region today, which matters where a contract requires residency."],
  ["External audit", "No independent security review has been carried out. The controls are reviewed by the team that builds them."],
];

export function GovernancePage() {
  return (
    <FxPage id="governance">
      <FxHero name="Data governance and security" eyebrow="Data governance and security"
        title="Data governance and security"
        lede="Each part of a record has a rule for who may read it, set by the organisation that owns the record and enforced in the database. Choose a reader to see which parts of one record that role can open."
        actions={<><Btn href="/demo">Request a demo</Btn><a href="#today" className="sy-btn is-line">Security controls</a></>}
        visual={<GnAccess />} />

      <FxSec name="Ownership" tone="tint" eyebrow="Ownership" title="Record ownership"
        lede="The organisation that records data owns it. Junewell hosts the records under a contract with that owner, and the contract gives Junewell no right to sell, license or reuse them. A funder, a reviewing office or a researcher reads a record after its owner submits or releases it.">
        <Wrap><Own /></Wrap>
      </FxSec>

      <FxSec name="Audit" eyebrow="Audit" title="Audit trail" flip
        lede="Submissions, sign-offs, queries and decisions are stored in order with the person who made each one and the time. A correction is written as a new entry that points to the entry it corrects, and the earlier entry remains readable."
        side={<GnLedger />} />

      <FxDark name="Security controls" id="today" eyebrow="Security" title="Security controls and current limits"
        lede="The controls on the left are in operation on partner records. The limits on the right are the ones a procurement or compliance review usually asks about."
        more={<><Btn href="/security/summary" night line>Security summary</Btn><Btn href="/data-processing" night line>Data processing</Btn><Btn href="/status" night line>Live status</Btn></>}>
        <div className="gn-pair">
          <div className="is-yes"><p><i aria-hidden />In operation</p><ul>{IN_PLACE.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul></div>
          <div className="is-no"><p><i aria-hidden />Current limits</p><ul>{LIMITS.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul></div>
        </div>
      </FxDark>

      <FxCta title="Send a security or procurement question" lede="Write to us for a procurement or compliance review, or to report a vulnerability.">
        <Btn href="/contact?subject=Data%20governance%20question">Write to us</Btn><Btn href="/platform" line>Platform architecture</Btn>
      </FxCta>
    </FxPage>
  );
}
