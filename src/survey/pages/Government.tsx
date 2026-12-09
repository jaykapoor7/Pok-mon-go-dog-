/* /for-governments. A public institution funds work across a city and
   answers for it. The page shows that work becoming something the
   institution can see, check and steer: the office with its programme
   over it, three things it can do, each demonstrated, then who uses it,
   what it connects, and the questions an office asks before it starts. */

import { arc } from "../geo";
import { FxCta, FxDark, FxHero, FxPage, FxPoints, FxSec, Btn, Wrap } from "../fx/parts";
import { Scene, dogs, thing } from "../fx/Scene";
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



      <FxSec name="Who it is for" eyebrow="Every desk" title="One record, read by every desk.">
        <Wrap><FxPoints cols={4} items={[
          ["Commissioners", "Every funded programme on one screen."],
          ["Programme officers", "Each operator's work, unit by unit."],
          ["Public health officers", "Bites, vaccination and follow-up together."],
          ["Finance and audit", "Every decision with its name, date and reason."],
        ]} /></Wrap>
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


      <FxCta title="Give your city a record it can act on." lede="Start with one programme and the operator you already fund.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Talk to us</Btn>
      </FxCta>
    </FxPage>
  );
}
