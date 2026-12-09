/* /abc-operations: animal health. One animal's life on the record, then
   a whole population: the journey through the centre drawn on the
   painting, the same journey as a step story with the evidence each step
   leaves, coverage building ward by ward toward the programme's target,
   and one record read by the three people who work on it. What is live
   and what is research is said once, in the dark card. */

import { Check, TriangleAlert } from "lucide-react";
import { FxCta, FxDark, FxFaq, FxHero, FxPage, FxPlatforms, FxPoints, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { Scene, thing } from "../fx/Scene";
import { Spine } from "../fx/Spine";
import { STAGES, platform, type PlatformId } from "../platforms";
import { DOG } from "../story";
import { AhCoverage } from "./ah-Coverage";
import { AhIdentity } from "./ah-Identity";
import { AhCatch, AhRecovery, AhRelease, AhSurgery, AhVaccine } from "./ah-Steps";
import { bend } from "./ph-bend";
import "./ah.css";

const short = (d: string) => d.replace(" 2026", "");
const LIFE: [string, string][] = [["Caught", "1 Sep"], ["Sterilised", short(DOG.sterilised)], ["Vaccinated", short(DOG.vaccinated)], ["Released", short(DOG.released)]];

/* What this solution is made of, by maturity, read from platforms.ts so it moves when the product does. */
const USES: [PlatformId, string][] = [
  ["sangam", "Field Capture"], ["chakra", "Programme Management"], ["chakra", "Evidence Verification"], ["drishti", "Interactive Maps"], ["drishti", "Population Intelligence"],
  ["sangam", "Data Quality and Validation"], ["drishti", "Geographic Layers"],
  ["sangam", "Identity Studio"], ["drishti", "Intervention Planning and Scenario Comparison"], ["drishti", "Simulation and Optimization"],
];
function Stages() {
  const apps = USES.flatMap(([pf, name]) => { const a = platform(pf).apps.find((x) => x.name === name); return a ? [{ ...a, pf: platform(pf).name }] : []; });
  return (
    <div className="ah-stages">
      {STAGES.map((s) => { const here = apps.filter((a) => a.stage === s.id); return here.length ? (
        <div key={s.id} className={`is-${s.id}`} style={{ ["--n" as string]: here.length }}>
          <p><i aria-hidden />{s.label}</p>
          <ul>{here.map((a) => <li key={a.name}><b>{a.name}</b><span>{a.pf}</span></li>)}</ul>
        </div>
      ) : null; })}
    </div>
  );
}

function IdentityCard() {
  return (
    <div className="sy-card ah-card">
      <header><b className="sy-code">{DOG.id}</b><span className="ah-card-what">{DOG.what}</span></header>
      <ol>{LIFE.map(([t, d], i) => <li key={t} style={{ ["--i" as string]: i }}><i aria-hidden><Check size={11} strokeWidth={3} /></i><span>{t}</span><b>{d}</b></li>)}</ol>
      <p><TriangleAlert size={13} aria-hidden />4 of 5 pieces of evidence on record</p>
    </div>
  );
}

export function PopulationPage() {
  return (
    <FxPage id="animal-health" pf="chakra">
      <FxHero name="Animal health" eyebrow="Junewell for animal health"
        title="Every animal on record. Every ward in view."
        lede="Run birth control and vaccination programmes one animal at a time, and see what they add up to ward by ward. Each record is made in the field, by the person doing the work."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="/for-ngos" line>For field operators</Btn></>}
        visual={
          <Scene art="centre" eager sizes="(max-width: 960px) 110vw, 62vw" className="ah-hero" card={<IdentityCard />}
            pins={(m) => [
              { at: [thing(m, "d-plot-1").at[0], thing(m, "d-plot-1").at[1] - 14], text: "Caught here", tone: "id" },
              { at: [thing(m, "abc").at[0], thing(m, "abc").at[1] - 8], text: "Surgery and vaccination", i: 4 },
              { at: [thing(m, "d-abc-1").at[0], thing(m, "d-abc-1").at[1] - 4], text: "Recovery kennels", i: 7 },
            ]}>
            {(m) => { const d = thing(m, "d-plot-1"), a = thing(m, "abc"), k = thing(m, "d-abc-1"); return <>
              <ellipse className="fx-ring" cx={d.base[0]} cy={d.base[1]} rx="26" ry="16" />
              <path className="fx-route is-blue" pathLength={1} d={bend(d.base, a.base, -0.2)} />
              <ellipse className="fx-ring is-neem" style={{ ["--i" as string]: 22 }} cx={a.base[0]} cy={a.base[1]} rx="54" ry="33.5" />
              <path className="fx-route is-blue" style={{ ["--i" as string]: 4 }} pathLength={1} d={bend(a.base, k.base, -0.3)} />
              <ellipse className="fx-ring" style={{ ["--i" as string]: 44 }} cx={k.base[0]} cy={k.base[1]} rx="22" ry="13.6" />
              <path className="fx-route is-flame" style={{ ["--i" as string]: 8 }} pathLength={1} d={bend(k.base, d.base, -0.34)} />
              <ellipse className="fx-ring is-fill" style={{ ["--i" as string]: 70 }} cx={d.base[0]} cy={d.base[1]} rx="9" ry="5.6" />
            </>; }}
          </Scene>
        } />

      <FxSec name="One animal" eyebrow="One animal" title="Follow one animal from catch to release."
        lede="Five steps, each leaving its own evidence, recorded as the work is done. A step without its evidence shows as missing. It is never assumed." flush>
        <Spine label="One animal through a birth control programme" steps={[
          { name: "Catch", title: "Captured on a phone, where it happens", body: "The handler photographs the animal and the phone records the place and time. It works without signal and sends when it can.", visual: <AhCatch />, more: <Go href="/for-ngos">For field operators</Go> },
          { name: "Surgery", title: "Signed off by the veterinarian", body: "The procedure goes on the surgery register against the animal's own identifier, with the veterinarian's sign-off by name.", visual: <AhSurgery /> },
          { name: "Vaccination", title: "Vaccinated, notched and dated", body: "The rabies vaccine and its next due date sit on the same record. The ear-notch photograph shows the work was done on this animal.", visual: <AhVaccine /> },
          { name: "Recovery", title: "Checked until it is fit to go", body: "Post-operative checks are recorded twice a day. The veterinarian marks the animal fit before it leaves the centre.", visual: <AhRecovery /> },
          { name: "Release", title: "Returned to the place it was caught", body: "The release point is set against the catch point. Here the photograph is missing, so the record says so and the unit stays flagged.", visual: <AhRelease />, more: <Go href="/solutions/procurement">How each unit is verified</Go> },
        ]} />
      </FxSec>

      <FxSec name="Every ward" tone="tint" eyebrow="A whole population" title="Watch coverage build, ward by ward."
        lede="Every sterilisation and vaccination adds to its ward. See which wards have reached the programme's target, which are behind, and which nobody has surveyed yet."
        more={<Go href="/platforms/drishti">Explore Drishti</Go>}>
        <Wrap><AhCoverage /></Wrap>
      </FxSec>

      <FxSec name="One identity" eyebrow="One identity" title="One animal. Three views of the same record."
        lede="A handler, a veterinarian and a paying office open the same animal and each see the part their work needs. Nothing is copied between them, so nothing drifts apart."
        more={<Go href="/platforms/sangam">Explore Sangam</Go>}
        side={<AhIdentity />} />

      <FxDark name="Where it stands" eyebrow="Where it stands" title="Live in the field today."
        lede="Field capture, programme steps, evidence checks and maps by area run on real records with partner organisations. Recognising one animal across organisations and planning from models are research."
        more={<Btn href="/data-governance" night line>Data governance and security</Btn>}>
        <Stages />
        <FxPoints cols={2} items={[
          ["A count is not an estimate", "The charts count animals someone has recorded. Estimating a whole population needs a method and its uncertainty. That research is not done, so no estimate is shown."],
          ["Your records stay yours", "Past registers are read in as they are and labelled as imported. They are never counted as today's work, and they leave as spreadsheets whenever you ask."],
        ]} />
      </FxDark>

      <FxSec name="Platforms" eyebrow="Built on" title="Three platforms behind every programme."
        lede="Chakra runs the work, Sangam keeps the record and Drishti shows where it has reached.">
        <FxPlatforms except="kaju" />
      </FxSec>

      <FxSec name="Questions" eyebrow="FAQ" title="Common questions">
        <FxFaq items={[
          ["Can we bring our existing registers?", "Yes. Past registers are read in as they are, labelled as imported and kept apart from new work. They belong to the organisation that recorded them."],
          ["Does it work without mobile signal?", "Yes. Field capture records the photograph, place and time on the phone and sends them when there is signal."],
          ["How is the work claimed?", "Each unit becomes one claim line tied to its animal and its evidence, ready for the office that pays to review. Junewell does not process payments."],
          ["What does a first programme need?", "One programme, the team that runs it and whatever registers it already keeps. New work is recorded on phones from the first day."],
        ]} />
      </FxSec>

      <FxCta title="Bring one programme, and its old registers." lede="New work goes on phones. Old registers come in as they are.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/solutions/procurement" line>How work is verified</Btn>
      </FxCta>
    </FxPage>
  );
}
