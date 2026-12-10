/* /data-governance: data governance and security, on one page. Who owns
   a record (the organisation that recorded it, not Junewell), who may
   open which part of it, how every change is kept, how records leave,
   how AI reads them, and what is published about people. Then the one
   place on the site where what is in place and what is not are set side
   by side. Every fact is carried from the previous page. /security leads
   here in the survey build. */

import Link from "next/link";
import type { CSSProperties } from "react";
import { FxCta, FxDark, FxHero, FxPage, FxSec, Btn, Wrap } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { DOG } from "../story";
import { GnAccess } from "./gn-access";
import { GnLedger } from "./gn-ledger";
import "./gn.css";

const V = (i: number) => ({ "--i": i }) as CSSProperties;

const GATES: [string, string, string][] = [
  ["Reviewing office", "you submit a package", "Sees the records inside that package, and nothing else."],
  ["Researcher", "you approve a request", "Receives a de-identified extract, by area."],
  ["Public", "you publish", "Sees the animal, its care and a locality."],
];

function Own() {
  return (
    <Reveal className="gn-own">
      <div className="gn-own-top">
        <div className="gn-own-you">
          <p className="gn-own-k">Owner</p>
          <b>The organisation that recorded it</b>
          <div className="sy-card"><header><b className="sy-code">{DOG.id}</b><span className="gn-lock">Yours</span></header><p className="sy-card-sub">Registers, evidence and reports. Export them in open formats at any time.</p></div>
        </div>
        <ul className="gn-own-gates">
          {GATES.map(([who, when, what], i) => (
            <li key={who} style={V(i)}>
              <span className="gn-gate"><i aria-hidden /><em>Only when {when}</em></span>
              <span className="gn-own-who"><b>{who}</b><small>{what}</small></span>
            </li>
          ))}
        </ul>
      </div>
      <div className="gn-own-host">
        <b>Junewell hosts it</b>
        <span>No right to sell it, license it or reuse it. Junewell cannot release a record on its own.</span>
        <i aria-hidden />
      </div>
    </Reveal>
  );
}

const IN_PLACE: [string, string][] = [
  ["Permissions in the database", "Row-level security decides every read and write, by organisation and role. Hiding a button is never the guard."],
  ["Organisation isolation", "An organisation's records are readable only by its own members. A reviewer sees only the packages submitted to their office."],
  ["Roles are assigned", "An administrator adds each member with an email and a role. Sign-in is by emailed code. No passwords are stored."],
  ["Provenance", "Imported, community-reported and operator-created records are labelled, and are never mixed."],
  ["AI under the same rules", "Kaju reads with the signed-in person's session and saves nothing without their confirmation."],
  ["Hosting", "Managed Postgres and a hosted web application, both over TLS."],
];
const NOT_YET: [string, string][] = [
  ["No certifications", "Junewell holds no ISO 27001, no SOC 2 and no government empanelment."],
  ["No India residency guarantee", "The database is not hosted in an Indian region today. Say so if a contract requires it."],
  ["No external audit yet", "No independent security review has been done. When one is, it will be published. Today the controls are reviewed by the team that builds them."],
];

export function GovernancePage() {
  return (
    <FxPage id="governance">
      <FxHero name="Data governance and security" eyebrow="Data governance and security"
        title="Your records stay yours."
        lede="Junewell hosts records for institutions. Hosting gives it no ownership and no commercial right. Who may open each part is decided by the owner and enforced in the database. Choose a reader and see."
        actions={<><Btn href="/demo">Request a demo</Btn><a href="#today" className="sy-btn is-line">What is in place today</a></>}
        visual={<GnAccess />} />

      <FxSec name="Ownership" tone="tint" eyebrow="Ownership" title="Recorded by you. Owned by you. Shared only by you."
        lede="A funder, a reviewing office or a researcher sees a record only when its owner submits or releases it. What Junewell may do with a record is set by contract with its owner.">
        <Wrap><Own /></Wrap>
      </FxSec>

      <FxSec name="Audit" eyebrow="Audit" title="Every change has a name on it." flip
        lede="Submissions, sign-offs, queries and decisions are kept in order, with who made them and when. A correction is a new line. The old one stays."
        side={<GnLedger />} />


      <FxDark name="Today" id="today" eyebrow="Security, stated plainly" title="What is in place today. What is not yet."
        lede="A security claim is only useful if it is true. These controls run now, on real records. The ones not made are stated in any procurement."
        more={<><Btn href="/security/summary" night line>Security summary</Btn><Btn href="/data-processing" night line>Data processing</Btn><Btn href="/status" night line>Live status</Btn></>}>
        <div className="gn-pair">
          <div className="is-yes"><p><i aria-hidden />In place today</p><ul>{IN_PLACE.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul></div>
          <div className="is-no"><p><i aria-hidden />Not yet</p><ul>{NOT_YET.map(([t, d]) => <li key={t}><b>{t}</b><span>{d}</span></li>)}</ul></div>
        </div>
      </FxDark>


      <FxCta title="Ask how a record is kept." lede="For procurement and compliance review, or to report a vulnerability, write to us with the details.">
        <Btn href="/contact?subject=Data%20governance%20question">Write to us</Btn><Btn href="/platform" line>The shared foundation</Btn>
      </FxCta>
    </FxPage>
  );
}
