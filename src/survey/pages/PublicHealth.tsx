/* /for-hospitals: public health. A bite is a thread: pull it and it
   leads to an animal, a vaccination record, a place and a course of
   treatment. The page lets the visitor pull it, then shows the three
   things a programme does with the result: follow dose courses, read
   bites against coverage on the map, and watch for a rising week. The
   whole solution runs in staging on demonstration data, and the dark
   card says so once. */

import { Check } from "lucide-react";
import { FxCta, FxDark, FxFaq, FxHero, FxPage, FxSec, FxWindow, Btn, Go, Wrap } from "../fx/parts";
import { LayerMap } from "../fx/LayerMap";
import { Scene, thing } from "../fx/Scene";
import { DOG } from "../story";
import { PhDoses } from "./ph-Doses";
import { PhSignal } from "./ph-Signal";
import { PhTrace } from "./ph-Trace";
import { bend } from "./ph-bend";
import "./ph.css";

function ReportCard() {
  return (
    <div className="sy-card ph-card">
      <header><b>Bite report 0412</b><span className="ph-linked"><i aria-hidden />Animal linked</span></header>
      <dl>
        <div><dt>Animal</dt><dd><span className="sy-code">{DOG.id}</span></dd></div>
        <div><dt>Rabies vaccine</dt><dd><Check size={13} strokeWidth={2.6} aria-hidden />Vaccinated {DOG.vaccinated.replace(" 2026", "")}</dd></div>
        <div><dt>Observation</dt><dd>Day 4 of 10</dd></div>
      </dl>
      <p className="ph-card-course"><span>Dose course</span>
        <svg viewBox="0 0 120 14" aria-hidden focusable="false">
          <line x1="7" x2="113" y1="7" y2="7" />
          {[7, 18.4, 33.5, 60, 113].map((x, i) => <circle key={x} className={i < 2 ? "is-done" : undefined} style={{ ["--i" as string]: i }} cx={x} cy="7" r={i < 2 ? 5 : 4} />)}
        </svg>
        <b>2 of 5 given</b></p>
    </div>
  );
}

const LENSES: { who: string; sees: [string, string][]; never: string }[] = [
  { who: "Hospital", sees: [["The bite and each dose", "Against its own register number"], ["Is the animal vaccinated", "Yes or no, with the date"]], never: "The centre's claim or contract" },
  { who: "Field team", sees: [["Where the bite happened", "A place and a time"], ["The animal's record", "Identity, vaccination, observation"]], never: "The patient, in any form" },
  { who: "Laboratory", sees: [["The sample", "With its chain of custody"], ["The result", "Recorded with its method"]], never: "The patient's name" },
  { who: "Programme office", sees: [["Open cases by area", "Counts, current to today"], ["Overdue doses", "Counts, never a list of people"]], never: "Any patient record" },
];

export function PublicHealthPage() {
  return (
    <FxPage id="public-health" pf="drishti">
      <FxHero name="Public health" eyebrow="Junewell for public health"
        title="Trace every bite to its animal."
        lede="One bite report leads to the animal, its vaccination record, the place it happened and the course of treatment. Every institution keeps its own records, and no patient name ever moves."
        actions={<><Btn href="/demo?type=programme">Request a demo</Btn><Btn href="/platforms/drishti" line>Explore Drishti</Btn></>}
        visual={
          <Scene art="hospital" eager sizes="(max-width: 960px) 110vw, 62vw" className="ph-hero" card={<ReportCard />}
            pins={(m) => [
              { at: [thing(m, "hospital").at[0] + 40, thing(m, "hospital").at[1] - 6], text: "Government hospital", tone: "name" },
              { at: [thing(m, "patient").at[0], thing(m, "patient").at[1] - 10], text: "Bite reported", tone: "flame" },
              { at: [thing(m, "d-banyan-3").at[0], thing(m, "d-banyan-3").at[1] - 12], text: DOG.id, tone: "id" },
              { at: [thing(m, "abc").at[0], thing(m, "abc").at[1] - 8], text: "Vaccination record" },
            ]}>
            {(m) => { const p = thing(m, "patient"), d = thing(m, "d-banyan-3"), a = thing(m, "abc"); return <>
              <ellipse className="ph-pulse" cx={p.base[0]} cy={p.base[1]} rx="28" ry="17.4" />
              <ellipse className="fx-ring is-flame" cx={p.base[0]} cy={p.base[1]} rx="28" ry="17.4" />
              <path className="fx-route is-flame" pathLength={1} d={bend(p.base, d.base, -0.2)} />
              <ellipse className="fx-ring" style={{ ["--i" as string]: 18 }} cx={d.base[0]} cy={d.base[1]} rx="24" ry="15" />
              <path className="fx-route is-blue" style={{ ["--i" as string]: 4 }} pathLength={1} d={bend(d.base, a.base, -0.22)} />
              <ellipse className="fx-ring is-neem" style={{ ["--i" as string]: 40 }} cx={a.base[0]} cy={a.base[1]} rx="62" ry="38.4" />
            </>; }}
          </Scene>
        } />

      <FxSec name="The trace" eyebrow="Follow one report" title="Pull one thread. See the whole case."
        lede="Choose a stop. The map moves, the line draws and the record opens. Four institutions hold a part each, and the report joins them by place and time."
        more={<><Go href="/platforms/sangam">How Sangam links records</Go><Go href="/abc-operations">Animal health programmes</Go></>}>
        <Wrap><FxWindow title="Bite report 0412, traced"><PhTrace /></FxWindow></Wrap>
      </FxSec>

      <FxSec name="Dose courses" tone="tint" eyebrow="Treatment" title="Know who is due today."
        lede="Every open course sits on one scale of days, so a missed dose stands out the morning it is missed. Kaju lists who is due and who is overdue, and a nurse follows up."
        more={<Go href="/platforms/kaju">Explore Kaju</Go>}
        side={<PhDoses />} />

      <FxSec name="By place" eyebrow="On the map" title="Read bites against coverage, street by street."
        lede="Switch on bite reports over vaccination coverage and the gaps are plain. Areas nobody has surveyed stay hatched. They are never drawn as zero."
        more={<Go href="/platforms/drishti">Explore Drishti</Go>} flip
        side={<LayerMap compact sizes="(max-width: 960px) 160vw, 760px" />} />

      <FxSec name="Surveillance" tone="night" eyebrow="Early signal" title="Catch a rising week as it happens."
        lede="Set a review line for each area. A week that reaches it is flagged for a person to look at. Junewell runs no predictive model of rabies and reports no epidemiological finding.">
        <Wrap><PhSignal /></Wrap>
      </FxSec>

      <FxDark name="Privacy" eyebrow="Privacy and maturity" title="Every desk sees its own part."
        lede="Requests, results and referrals move between institutions. Patient details do not. A hospital records each bite against its own register number and stores no name in Junewell."
        more={<><p className="ph-stage">Bite care, dose tracking and surveillance run in staging on demonstration data. No hospital or laboratory uses them yet. Transmission models are research, and none will ship without a stated method, validation and uncertainty.</p><Btn href="/data-governance" night line>Data governance and security</Btn></>}>
        <ul className="ph-lens">
          {LENSES.map((l, i) => (
            <li key={l.who} style={{ ["--i" as string]: i }}>
              <h3>{l.who}</h3>
              {l.sees.map(([t, d]) => <p key={t} className="is-yes"><Check size={14} strokeWidth={2.6} aria-hidden /><span><b>{t}</b>{d}</span></p>)}
              <p className="is-no"><i aria-hidden /><span><b>Never</b>{l.never}</span></p>
            </li>
          ))}
        </ul>
      </FxDark>

      <FxSec name="Questions" eyebrow="FAQ" title="Common questions">
        <FxFaq items={[
          ["Does Junewell store patient names?", "No. A hospital records the bite and each dose against its own register number. What moves between institutions is a place, a time and a request, never a patient's details."],
          ["Is this in use at a hospital today?", "Not yet. Bite care, dose tracking and laboratory surveillance run in staging on demonstration data. Field operations with partner organisations are live, which is where the animal records come from."],
          ["Does it predict outbreaks?", "No. Junewell runs no predictive model of rabies. It reads the bite, the doses, the animal and the laboratory result together, by area and over time, and flags what crosses a line your programme sets."],
          ["How is a bite linked to an animal?", "By the place, the time and the description in the report. A field coordinator confirms the link, and the field team is asked to find, observe or vaccinate the animal."],
          ["Which dose schedule does it follow?", "The one your facility uses. The demonstration shows a five-dose course on days 0, 3, 7, 14 and 28."],
          ["How does a programme start?", "With one hospital and one field team. Facilities, the laboratory, areas and responsibilities are agreed partner by partner, and each keeps control of its own records."],
        ]} />
      </FxSec>

      <FxCta title="Start with one hospital and one field team." lede="Each partner joins with its own records, and keeps them.">
        <Btn href="/demo?type=programme">Request a demo</Btn><Btn href="/contact" line>Talk to us</Btn>
      </FxCta>
    </FxPage>
  );
}
