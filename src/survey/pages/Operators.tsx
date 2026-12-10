/* /for-ngos. Field operators: the organisations that catch, treat,
   sterilise, vaccinate and release. The idea is one sentence: record it
   once, in the field, and the paperwork writes itself. The page opens on
   a visit being captured on the vacant plot, follows a team through its
   day, lets the visitor clear an office queue, shows a month of entries
   assembling into the documents a funder asks for, and ends on whose
   records these are. Field partners are named only from the list the
   customers page keeps. */

import Link from "next/link";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Btn, FxCta, FxDark, FxHero, FxPage, FxPoints, FxSec, Go, Wrap } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { EvidenceBoard, HeroScene, MorningQueue, RouteScene, SyncPhone } from "./op-bits";
import { OpDesk } from "./op-desk";
import "./op.css";

export function OperatorsPage() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <FxPage id="operators" pf="chakra">
      <FxHero name="Field operators" eyebrow="Junewell for field operators"
        title="Record it once. The paperwork writes itself."
        lede="For the teams that catch, treat, sterilise, vaccinate and release. Capture the work on a phone as it happens, and the same record serves the vet, the coordinator, the funder's report and the claim."
        actions={<><Btn href="/demo?type=demo">Request a demo</Btn><Btn href="/partner-apply" line>Apply for a workspace</Btn></>}
        visual={<HeroScene />} />

      <section className="fx-strip op-strip" aria-label="Field partners">
        <div className="sy-wrap fx-strip-in">
          <p className="fx-eyebrow"><i className="op-live" aria-hidden />Live today with {partners.length} field partners in {cities} cities</p>
          <ul>{partners.map((p) => <li key={p.name}>{p.name}<small>{p.city}</small></li>)}</ul>
          <Go href="/customers">How each partner works with us</Go>
        </div>
      </section>

      <FxSec name="A day in the field" eyebrow="A day in the field" title="From the morning queue to complete evidence."
        lede="One record follows the animal through the day. Nobody copies it into a register afterwards.">
        <Spine label="A day in the field" steps={[
          { name: "The queue", title: "Start with what needs a person", body: "Checks that are due, evidence that is missing and drafts from yesterday arrive as one list, sorted before the team leaves.", visual: <div className="op-fig"><MorningQueue /></div> },
          { name: "The route", title: "Walk the day on the map", body: "Each stop is an animal and a reason. The team sees where to go and what to record when it gets there.", visual: <RouteScene /> },
          { name: "Capture", title: "Record with or without signal", body: "Photograph, place and status are saved on the phone the moment they are taken. When the phone finds signal, everything sends itself.", visual: <div className="op-fig"><SyncPhone /></div> },
          { name: "Evidence", title: "See each unit come complete", body: "Every procedure collects its required evidence as the work is done. A unit with all of it is ready to claim. One without says exactly what is missing.", visual: <div className="op-fig"><EvidenceBoard /></div>, more: <Go href="/abc-operations">Animal population management</Go> },
        ]} />
      </FxSec>

      <FxSec name="The desk" tone="tint" center eyebrow="Try it" title="A queue, a record, one action."
        lede="This is the coordinator's morning. Choose an item, read the record behind it and take the action it needs.">
        <Wrap><OpDesk /></Wrap>
      </FxSec>



      <FxDark name="Your records" eyebrow="Ownership" title="What you record is yours."
        lede="Junewell hosts your organisation's records. Hosting gives Junewell no ownership of them and no right to sell or share them."
        more={<><Btn href="/data-governance" night line>Data governance</Btn></>}>
        <FxPoints cols={4} items={[
          ["You decide who sees it", "A funder or an office sees only what you submit to it."],
          ["It leaves as it arrived", "Registers, evidence and reports export to spreadsheet, CSV and PDF at any time, with their sources attached."],
          ["Old registers stay labelled", "A spreadsheet you bring in keeps its file and batch. Imported history is never shown as today's work."],
          ["Running on real records", "Field capture, field operations, programme steps and evidence checks are live with partner organisations today."],
        ]} />
      </FxDark>


      <FxCta title="Start with the register you already keep." lede="Bring a spreadsheet and one programme. We walk through your own workflow, from capture to report, before anything is agreed.">
        <Btn href="/demo?type=demo">Request a demo</Btn><Btn href="/platforms/chakra" line>Explore Chakra</Btn><Btn href="/platforms/sangam" line>Explore Sangam</Btn>
      </FxCta>
    </FxPage>
  );
}
