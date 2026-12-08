/* /for-governments. A public institution funds work across a city and
   answers for it. The page shows that work becoming something the
   institution can see, check and steer: the office with its programme
   over it, three things it can do, each demonstrated, then who uses it,
   what it connects, and the questions an office asks before it starts. */

import { arc } from "../geo";
import { FxCta, FxDark, FxFaq, FxHero, FxPage, FxPoints, FxRows, FxSec, FxTiles, Btn, Go, Wrap } from "../fx/parts";
import { LayerMap } from "../fx/LayerMap";
import { Scene, dogs, thing } from "../fx/Scene";
import { KajuDemo } from "../KajuDemo";
import { Review } from "../Review";
import "../review.css";
import "../kaju-demo.css";
import "./gov.css";

const WARDS: [string, number, number][] = [["Ward 12", 148, 139], ["Ward 14", 96, 96], ["Ward 17", 121, 104], ["Ward 21", 64, 57]];

function ProgrammeCard() {
  return (
    <div className="sy-card gv-card">
      <header><b>Birth control programme</b><span className="gv-live"><i aria-hidden />September</span></header>
      <p className="gv-big"><b>396</b><span>of 429 units verified</span></p>
      <ul>{WARDS.map(([w, n, ok], i) => <li key={w}><span>{w}</span><i style={{ ["--v" as string]: ok / n, ["--w" as string]: n / 148, ["--i" as string]: i }} /><b>{Math.round((ok / n) * 100)}%</b></li>)}</ul>
    </div>
  );
}

export function GovernmentPage() {
  return (
    <FxPage id="government" pf="chakra">
      <FxHero name="Government" eyebrow="Junewell for government"
        title="See every programme your city funds."
        lede="One live record of the work you pay for: who did it, where, with what evidence, and what it changed. From the street to the commissioner's desk."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="/platforms/chakra" line>Explore Chakra</Btn></>}
        visual={
          <Scene art="office" eager sizes="(max-width: 960px) 110vw, 62vw" className="gv-hero" card={<ProgrammeCard />}
            pins={(m) => [
              { at: [thing(m, "office").at[0], thing(m, "office").at[1] - 14], text: "Ward office", tone: "name" },
              { at: [thing(m, "clerk").at[0], thing(m, "clerk").at[1] - 10], text: "Programme officer", tone: "id" },
            ]}>
            {(m) => { const c = thing(m, "clerk"), b = thing(m, "banyan"); return <>
              <ellipse className="fx-ring" cx={c.base[0]} cy={c.base[1]} rx="30" ry="18.6" />
              {dogs(m).map((d, i) => <ellipse key={d.id} className={`fx-ring${d.tag === "notch" ? " is-neem" : ""}`} style={{ ["--i" as string]: i + 2 }} cx={d.base[0]} cy={d.base[1]} rx="24" ry="15" />)}
              <path className="fx-route is-blue" pathLength={1} d={arc(b.base, c.base, 0.22)} />
            </>; }}
          </Scene>
        } />

      <FxSec name="What you can do" eyebrow="Capabilities" title="Run public programmes on evidence, not on totals."
        lede="Field teams record the work as they do it. Your office sees the same record, already checked, and decides.">
        <FxRows rows={[
          { kicker: "Verify", title: "Pay for work that can be shown", body: "Every claimed unit arrives with its photographs, veterinary sign-off, place and contract rate, checked against what was agreed. Approve what passes in one action and return the rest with a reason.", more: <Go href="/solutions/procurement">Procurement and verification</Go>,
            visual: <Scene art="centre" sizes="(max-width: 960px) 100vw, 56vw"
              pins={(m) => [
                { at: [thing(m, "vet").at[0], thing(m, "vet").at[1] - 16], text: "Surgery, vet sign-off" },
                { at: [thing(m, "d-plot-2").at[0], thing(m, "d-plot-2").at[1] - 14], text: "Released, photo and place", tone: "id" },
                { at: [thing(m, "van").at[0], thing(m, "van").at[1] - 20], text: "Unit ABC-0924" },
              ]}>
              {(m) => <>
                <path className="fx-route is-blue" pathLength={1} d={arc(thing(m, "abc").at, thing(m, "van").base, 0.18)} />
                <path className="fx-route is-blue" style={{ ["--i" as string]: 2 }} pathLength={1} d={arc(thing(m, "van").base, thing(m, "d-plot-2").base, 0.24)} />
                {dogs(m).map((d, i) => <ellipse key={d.id} className={`fx-ring${d.tag === "notch" ? " is-fill" : ""}`} style={{ ["--i" as string]: i }} cx={d.base[0]} cy={d.base[1]} rx={d.tag === "notch" ? 9 : 22} ry={d.tag === "notch" ? 5.6 : 13.6} />)}
              </>}
            </Scene> },
          { kicker: "See", title: "Coverage, ward by ward, month by month", body: "Watch a programme reach the city. Switch between animals on record, vaccination coverage and bite reports, and see exactly where nobody has been yet.", more: <Go href="/platforms/drishti">Explore Drishti</Go>, visual: <LayerMap compact sizes="(max-width: 960px) 160vw, 760px" /> },
          { kicker: "Decide", title: "Ask a question. Get a brief with its sources.", body: "Kaju reads the programme record and drafts the review note, the exception list or the monthly summary. Every line cites the records behind it, and nothing is sent until an officer confirms.", more: <Go href="/platforms/kaju">Explore Kaju</Go>, visual: <div className="gv-kaju"><KajuDemo /></div> },
        ]} />
      </FxSec>

      <FxSec name="Verification" tone="tint" eyebrow="Try it" title="A month of claims, reviewed in minutes."
        lede="Select a claim to open its evidence. Accept the ones that pass, and send the rest back with the reason already written.">
        <Wrap><Review /></Wrap>
      </FxSec>

      <FxSec name="Who it is for" eyebrow="Built for the whole institution" title="One record, read by every desk that needs it.">
        <FxTiles cols={4} items={[
          { art: "office", focus: [0.62, 0.52], zoom: 2, title: "Commissioners", line: "The state of every funded programme, on one screen, current to today." },
          { art: "centre", focus: [0.4, 0.42], zoom: 1.9, title: "Programme officers", line: "Each operator's work, unit by unit, with what is waiting on you." },
          { art: "hospital", focus: [0.52, 0.5], zoom: 1.9, title: "Public health officers", line: "Bite reports, vaccination and animal follow-up, joined in one view." },
          { art: "banyan", focus: [0.5, 0.56], zoom: 1.9, title: "Finance and audit", line: "Every decision with its name, date, evidence and reason." },
        ]} />
      </FxSec>

      <FxSec name="What it connects" tone="tint" eyebrow="The record" title="Connect the office, the field and the public."
        lede="Contracts, field work and reports from residents land in the same place, so a number at the top always opens down to the street.">
        <FxTiles cols={3} ratio="16 / 10" items={[
          { art: "office", focus: [0.5, 0.5], zoom: 1.5, title: "Contracts and rates", line: "Agreed once, applied to every claim." },
          { art: "plot", focus: [0.5, 0.5], zoom: 1.5, title: "Field work and evidence", line: "Photographs, places and sign-offs, captured as the work happens." },
          { art: "centre", focus: [0.45, 0.45], zoom: 1.5, title: "Claims and decisions", line: "One line per unit, linked to the animal it is for." },
          { art: "hospital", focus: [0.5, 0.5], zoom: 1.5, title: "Bite reports", line: "From hospitals and residents, matched to animals where they can be." },
          { art: "banyan", focus: [0.5, 0.5], zoom: 1.5, title: "Coverage by ward", line: "What has been reached, and what has not been surveyed." },
          { art: "tank", focus: [0.5, 0.5], zoom: 1.5, title: "Reports for the file", line: "PDF and spreadsheet exports with their method attached." },
        ]} />
      </FxSec>

      <FxDark name="Accountability" eyebrow="Governance" title="Built for public accountability."
        lede="Junewell sits beside the systems you already run. It records the work and the decision, and leaves payment where it is today."
        more={<><Btn href="/data-governance" night line>Data governance and security</Btn></>}>
        <FxPoints cols={4} items={[
          ["Your data stays yours", "Records belong to the institution that made them, and leave as spreadsheets, PDF and GeoJSON."],
          ["Access by role", "Each office opens only what its role allows. A reviewer can decide a claim but cannot edit the record behind it."],
          ["Every change kept", "Submissions, queries and decisions are stored in order, with who made them and when."],
          ["Start with one programme", "Field operations run with partner organisations today. Review by a paying office is ready for its first pilot."],
        ]} />
      </FxDark>

      <FxSec name="Questions" eyebrow="FAQ" title="Common questions">
        <FxFaq items={[
          ["Does Junewell process payments?", "No. Your office keeps its own payment system. Junewell records which units were accepted, by whom and why, so the payment you make is backed by evidence."],
          ["Do we have to replace existing systems?", "No. Junewell holds the programme record and exports to the formats your department already files. Integrations are built with a department when it asks for them."],
          ["How does a first programme start?", "With one programme, one office and the operator it already funds. Scope, roles and price are agreed before any work begins."],
          ["Can a state see its cities?", "Yes. Programmes nest, so a state cell sees the counts each city programme shares, never individual patient records."],
          ["Which certifications does Junewell hold?", "None yet. Junewell holds no ISO 27001 or SOC 2 report and is not empanelled with any government. The security page sets out what is in place today."],
        ]} />
      </FxSec>

      <FxCta title="Give your city a record it can act on." lede="Start with one programme and the operator you already fund.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Talk to us</Btn>
      </FxCta>
    </FxPage>
  );
}
