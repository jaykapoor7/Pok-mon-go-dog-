/* /solutions/procurement: claim verification. A contract's clauses are
   encoded as checks that every claim is read against: claims arriving at
   the office, the clauses and their checks, three failures a check
   reports, and the ledger a package leaves behind. The example is the
   first deployment's sterilisation contract. Where review stands and the
   fact that payment happens elsewhere are said once, with the ledger. */

import { Check, TriangleAlert } from "lucide-react";
import { FxCta, FxHero, FxPage, FxSec, FxWindow, Btn, Go, Wrap } from "../fx/parts";
import { Availability } from "./avail";
import { Scene, thing } from "../fx/Scene";
import { CLAIMS, EVIDENCE, FLAGGED, PACKAGE, PASSING, RATE, rupees } from "../story";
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
        title="Claim verification against contract terms"
        lede="The rate, the required evidence and the sign-off in a contract are encoded as checks. Each claimed unit is run through them before an officer opens it, and each decision is stored with the officer's name and reason. The example on this page is a sterilisation contract from animal health, the first deployment."
        actions={<><Btn href="/demo?type=pilot">Request a demo</Btn><Btn href="/technology#operations" line>Operations</Btn></>}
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

      <FxSec name="Contract checks" eyebrow="Contract" title="Contract clauses and the checks they produce"
        lede="Point at a clause to see its checks. The claim shown fails one check, and the failure names the missing item.">
        <Wrap><PrContract /></Wrap>
      </FxSec>

      <FxSec name="Failures" eyebrow="Failed checks" title="Three failures a check reports"
        lede="A failed check names the rule and the value that broke it, and the claim returns to the operator for correction.">
        <PrCases />
      </FxSec>

      <FxSec name="Decision ledger" tone="deep" eyebrow="Audit" title="Decision ledger for a package"
        lede={<>Submissions, queries, answers and decisions are stored in order with a name and a date. Payment is made in the office&apos;s treasury system and is outside Junewell. <Availability>Evidence checks and the audit history are in use with partner organisations, and review by a funding office runs on demonstration records.</Availability></>}
        more={<Go href="/for-governments">Government</Go>}>
        <Wrap><FxWindow title={`${PACKAGE.ref}, ${PACKAGE.period}: decision ledger`} tag="Sample data"><PrLedger /></FxWindow></Wrap>
      </FxSec>

      <FxCta title="Check one month of one contract" lede="Bring the contract and the records of an operator you already fund.">
        <Btn href="/demo?type=pilot">Request a demo</Btn><Btn href="/abc-operations" line>Animal health</Btn>
      </FxCta>
    </FxPage>
  );
}
