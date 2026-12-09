/* /platforms/chakra. Institutional operations.

   Chakra means wheel, and the page is the wheel turning: a field round
   live on the painted ward, one unit of work followed from its terms to
   its decision, a month of claims an officer can actually review, the
   programme seen from above, and the wheel itself as a diagram that
   names what each part does. Stages are read from platforms.ts. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { StageMark } from "../PlatformBits";
import { platform } from "../platforms";
import { Review } from "../Review";
import { CkCapture, CkDecide, CkDispatch, CkPlan, CkVerify } from "./ck-figs";
import { CkHero } from "./ck-hero";
import { CkWheel } from "./ck-wheel";
import "../review.css";
import "./chakra.css";

export function ChakraPage() {
  const p = platform("chakra");
  return (
    <FxPage id="chakra" pf="chakra">
      <FxHero name={p.name} glyph="chakra" eyebrow={<>Chakra &middot; {p.role}</>}
        title="Operations you can prove."
        lede="Plan the work, send teams into the field, and verify every unit before it is accepted. One record carries it from the terms to the decision."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#review" line>Review a month of claims</Btn></>}
        visual={<CkHero />} />

      <FxSec name="The wheel" eyebrow="How work moves" title="Follow one unit of work round the wheel."
        lede="Chakra means wheel. Work is planned, sent out, evidenced, checked and decided, and what is decided shapes the next plan.">
        <Spine label="One unit of work, from plan to decision" steps={[
          { name: "Plan", title: "Agree the terms once.", body: "Set the rate, the steps and the evidence every unit must carry. Every claim is then checked against the same terms.", visual: <CkPlan />,
            more: <p className="ck-stage"><StageMark stage="live" />Programmes. Contract terms are in development.</p> },
          { name: "Dispatch", title: "Send work to the street.", body: "Assignments reach a team's phones with the place and the animal attached. The plan lives on the map, not in a message thread.", visual: <CkDispatch />,
            more: <p className="ck-stage"><StageMark stage="live" /></p> },
          { name: "Capture", title: "Evidence, recorded as it happens.", body: "Photograph, place and time are captured together, with or without signal. Nobody types it up afterwards.", visual: <CkCapture />,
            more: <p className="ck-stage"><StageMark stage="live" /></p> },
          { name: "Verify", title: "Eight checks before anyone reads it.", body: "Each claim is tested against its evidence, its sign-offs and its rate. Problems arrive listed, each with its reason.", visual: <CkVerify />,
            more: <p className="ck-stage"><StageMark stage="live" /></p> },
          { name: "Decide", title: "Accept or return, by name.", body: "An officer decides each line. Returned work comes round again with its reason, and the trail keeps every turn.", visual: <CkDecide />,
            more: <p className="ck-stage"><StageMark stage="staging" />Review by the paying office.</p> },
        ]} />
      </FxSec>

      <FxSec name="Review" id="review" tone="tint" eyebrow="Try it" title="A month of claims, reviewed in minutes."
        lede="Open any claim to see its evidence and its checks. Accept what passes in one action, and return the rest with the reason already written.">
        <Wrap><Review /></Wrap>
      </FxSec>


      <FxSec name="Applications" tone="tint" center eyebrow="The platform" title="One wheel. Twelve applications."
        lede="Each part of the wheel is done by applications that share one record. Point at a segment to see what happens there.">
        <Wrap>
          <CkWheel />
          <h3 className="ck-ship-h">What runs today, and what is coming.</h3>
          <FxShipping pf="chakra" />
        </Wrap>
      </FxSec>




      <FxCta title="Put one programme on the wheel." lede="Start with one programme and the operator you already fund.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/for-governments" line>Junewell for government</Btn>
      </FxCta>
    </FxPage>
  );
}
