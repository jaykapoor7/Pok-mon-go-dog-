/* /solutions/procurement: procurement and verification. A contract
   becomes a checklist that every claim is read against, automatically:
   claims arriving at the office and being stamped, the contract's clauses
   turning into checks, a month to review by hand, three things a check
   catches, and the ledger a package leaves behind. What Junewell does
   not do (pay), and where review by a paying office stands (staging), is
   said once, in the dark card. */

import { Check, TriangleAlert } from "lucide-react";
import { FxCta, FxDark, FxFaq, FxHero, FxPage, FxPoints, FxSec, FxWindow, Btn, Go, Wrap } from "../fx/parts";
import { Scene, thing } from "../fx/Scene";
import { Review } from "../Review";
import { CLAIMS, EVIDENCE, FLAGGED, PACKAGE, PASSING, RATE, rupees } from "../story";
import "../review.css";
import { bend } from "./ph-bend";
import { PrCases } from "./pr-Cases";
import { PrContract } from "./pr-Contract";
import { PrLedger } from "./pr-Ledger";
import "./pr.css";

const K = 0.1;
/** A point part of the way along the same bowed line `bend` draws. */
function along(a: number[], b: number[], t: number): number[] {
  const dx = b[0] - a[0], dy = b[1] - a[1], cx = (a[0] + b[0]) / 2 + dy * K, cy = (a[1] + b[1]) / 2 - dx * K, u = 1 - t;
  return [Math.round(u * u * a[0] + 2 * u * t * cx + t * t * b[0]), Math.round(u * u * a[1] + 2 * u * t * cy + t * t * b[1])];
}
const FROM = [1330, 1000];

function ContractCard() {
  return (
    <div className="sy-card pr-card">
      <header><b>Contract terms</b><span className="pr-card-ref">{PACKAGE.ref}</span></header>
      <dl>
        <div><dt>Rate</dt><dd>{rupees(RATE)} a unit</dd></div>
        <div><dt>Evidence</dt><dd>{EVIDENCE.length} pieces a unit</dd></div>
        <div><dt>Sign-off</dt><dd>Veterinarian, by name</dd></div>
      </dl>
      <p className="pr-card-tally">
        <span aria-hidden>{CLAIMS.map((c, i) => <i key={c.ref} className={c.issue ? "is-bad" : undefined} style={{ ["--i" as string]: i }} />)}</span>
        <b>{PASSING} pass</b><em>{FLAGGED} flagged</em>
      </p>
    </div>
  );
}

export function ProcurementPage() {
  return (
    <FxPage id="procurement" pf="chakra">
      <FxHero name="Procurement" eyebrow="Procurement and verification"
        title="Every claim, read against its contract."
        lede="Turn a contract into a checklist. Each claimed unit is checked against the agreed rate, evidence and sign-off before an officer opens it, and every decision carries a name and a reason."
        actions={<><Btn href="/demo?type=pilot">Request a demo</Btn><Btn href="/platforms/chakra" line>Explore Chakra</Btn></>}
        visual={
          <Scene art="office" eager sizes="(max-width: 960px) 110vw, 62vw" className="pr-hero" card={<ContractCard />}
            pins={(m) => { const to = thing(m, "clerk").base; return [
              { at: [thing(m, "office").at[0], thing(m, "office").at[1] - 10], text: "Ward office", tone: "name" },
              { at: along(FROM, to, 0.16), text: <><Check size={11} strokeWidth={3} aria-hidden />ABC-0923</>, i: 5 },
              { at: along(FROM, to, 0.5), text: <><TriangleAlert size={11} aria-hidden />ABC-0924 flagged</>, tone: "flame", i: 8 },
              { at: along(FROM, to, 0.82), text: <><Check size={11} strokeWidth={3} aria-hidden />ABC-0925</>, i: 11 },
            ]; }}>
            {(m) => { const to = thing(m, "clerk").base, d = bend(FROM, to, K); return <>
              <ellipse className="fx-ring" cx={to[0]} cy={to[1]} rx="30" ry="18.6" />
              <path className="fx-route is-blue" pathLength={1} d={d} />
              {[0.16, 0.82].map((t, i) => { const p = along(FROM, to, t); return <circle key={t} className="fx-ring is-neem pr-stop" style={{ ["--i" as string]: 20 + i * 12 }} cx={p[0]} cy={p[1]} r="7" />; })}
              {[0.5].map((t) => { const p = along(FROM, to, t); return <circle key={t} className="fx-ring is-flame pr-stop" style={{ ["--i" as string]: 26 }} cx={p[0]} cy={p[1]} r="7" />; })}
              {[0, 1, 2].map((i) => <circle key={i} className="pr-fly" r="5" style={{ offsetPath: `path("${d}")`, ["--i" as string]: i }} />)}
            </>; }}
          </Scene>
        } />

      <FxSec name="The contract" eyebrow="Contract to checklist" title="Agree the terms once. Apply them to every claim."
        lede="Point at a clause to see the checks it becomes. This claim fails one of them, and says which.">
        <Wrap><PrContract /></Wrap>
      </FxSec>

      <FxSec name="Review" tone="tint" center eyebrow="Your turn" title="Now decide a month yourself."
        lede="Twelve claims from one centre, already checked. Open one, accept the nine that pass in one action, and send the rest back with the reason written for you.">
        <Wrap><Review /></Wrap>
      </FxSec>

      <FxSec name="What a check catches" eyebrow="Three problems, caught early" title="Problems surface before the officer opens the file."
        lede="Each check is a rule from the contract. When one fails, the claim says which, and the people involved put it right."
        more={<Go href="/platforms/kaju">How Kaju drafts the note</Go>}>
        <PrCases />
      </FxSec>

      <FxSec name="The ledger" tone="deep" eyebrow="The record it leaves" title="Every decision keeps its name and its date."
        lede="Submissions, queries, answers and decisions are stored in order. Step through a package and watch what was accepted, and when."
        more={<><Go href="/platforms/sangam">How Sangam keeps the record</Go><Go href="/for-governments">For government</Go></>}>
        <Wrap><FxWindow title={`${PACKAGE.ref}, ${PACKAGE.period}: decision ledger`}><PrLedger /></FxWindow></Wrap>
      </FxSec>

      <FxDark name="Limits" eyebrow="Where Junewell stops" title="Accepted is not the same as paid."
        lede="Junewell records what was claimed, what was checked and what an officer decided. The payment is made in the office's own treasury system."
        more={<Btn href="/data-governance" night line>Data governance and security</Btn>}>
        <FxPoints cols={3} items={[
          ["No payments", "Junewell does not hold money, issue a payment or confirm that one was made."],
          ["No municipality yet", "No municipal office has accepted a package on Junewell. Review by a paying office runs in staging, on demonstration data."],
          ["Live, and still to come", "Evidence checks and the audit history are live in field operations with partner organisations. Contract management, work orders and tenders are in development."],
        ]} />
      </FxDark>

      <FxSec name="Questions" eyebrow="FAQ" title="Common questions">
        <FxFaq items={[
          ["Can Kaju approve a claim?", "No. Kaju checks every waiting package and drafts the note for a returned claim. It cannot accept, query, return or reject. An officer decides each line."],
          ["What happens to a returned claim?", "It stays on the record with the reason. The operator corrects it and submits again, and both versions are kept with who made them and when."],
          ["Who can see a claim's evidence?", "The operator that submitted it and the office that reviews it. A hospital can learn that an animal is vaccinated, but never sees a claim."],
          ["What does a first review look like?", "One month of one contract. The office and the operator it funds agree which units and which evidence, and the office keeps its own payment system and records."],
        ]} />
      </FxSec>

      <FxCta title="Check one month of one contract." lede="Bring the contract and the operator you already fund.">
        <Btn href="/demo?type=pilot">Request a demo</Btn><Btn href="/abc-operations" line>How the work is recorded</Btn>
      </FxCta>
    </FxPage>
  );
}
