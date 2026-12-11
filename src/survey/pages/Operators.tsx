/* /for-ngos. Field operators: the animal welfare organisations of the
   first deployment, which catch, treat, sterilise, vaccinate and release.
   The page opens on a visit being captured, follows a team through its
   day and lets the visitor clear a coordinator's queue. Record ownership
   is stated on /data-governance and partner figures on /our-work. */

import { Btn, FxCta, FxHero, FxPage, FxSec, Go, Wrap } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { EvidenceBoard, HeroScene, MorningQueue, RouteScene, SyncPhone } from "./op-bits";
import { OpDesk } from "./op-desk";
import "./op.css";

export function OperatorsPage() {
  return (
    <FxPage id="operators" pf="chakra">
      <FxHero name="Field operators" eyebrow="Field operators"
        title="Field records for animal welfare organisations"
        lede="A team records each catch, treatment, sterilisation, vaccination and release on a phone at the time of the work. The veterinarian, the coordinator, the funder's report and the claim package all read that record."
        actions={<><Btn href="/demo?type=demo">Request a demo</Btn><Btn href="/partner-apply" line>Apply for a workspace</Btn></>}
        visual={<HeroScene />} />

      <FxSec name="A working day" eyebrow="A working day" title="A working day, from queue to evidence"
        lede="The four steps below follow one field team and the records it writes."
        more={<><Go href="/abc-operations">Animal health programmes</Go><Go href="/our-work">Partner organisations</Go></>}>
        <Spine label="A working day" steps={[
          { name: "Queue", title: "The day's queue", body: "Checks that are due, evidence that is missing and drafts from the previous day are listed in priority order before the team leaves.", visual: <div className="op-fig"><MorningQueue /></div> },
          { name: "Route", title: "The route on a map", body: "Each stop is an animal and a reason for the visit, and the record opens with the fields to capture on arrival.", visual: <RouteScene /> },
          { name: "Capture", title: "Capture without signal", body: "The photograph, location and status are saved on the phone when they are taken, encrypted on the device, and synchronised when the phone next has signal.", visual: <div className="op-fig"><SyncPhone /></div> },
          { name: "Evidence", title: "Evidence for each unit of work", body: "Each procedure has a list of required evidence. A unit with every item is ready to claim, and an incomplete unit lists the items it lacks.", visual: <div className="op-fig"><EvidenceBoard /></div> },
        ]} />
      </FxSec>

      <FxSec name="Coordinator queue" tone="tint" center eyebrow="Interactive example" title="The coordinator's queue"
        lede="Choose an item, read the record behind it and take the action it requires. Each action is stored with the name of the person and the time.">
        <Wrap><OpDesk /></Wrap>
      </FxSec>

      <FxCta title="Start with the register you already keep" lede="Bring one spreadsheet and one programme, and we will walk through your workflow from capture to report on your own data.">
        <Btn href="/demo?type=demo">Request a demo</Btn><Btn href="/partner-apply" line>Apply for a workspace</Btn>
      </FxCta>
    </FxPage>
  );
}
