/* /platforms/chakra. Institutional operations.

   Told as infrastructure first: what Chakra does for any institution's
   work (plan, coordinate, verify, decide), each with its own picture;
   then the one place it is at work today, a month of claims reviewed in
   animal health; then where it could go next, marked as not built; then
   the wheel itself with the stage of every application, read from
   platforms.ts. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { Spine } from "../fx/Spine";
import { StageMark } from "../PlatformBits";
import { platform } from "../platforms";
import { Review } from "../Review";
import { CkDecide, CkDispatch, CkPlan, CkVerify } from "./ck-figs";
import { CkHero } from "./ck-hero";
import { CkWheel } from "./ck-wheel";
import { NEXT_NOTE, PfNext, PfToday, ShownHere } from "./pf-shared";
import "../review.css";
import "./chakra.css";

export function ChakraPage() {
  const p = platform("chakra");
  const mark = (name: string, note?: string) => { const s = p.apps.find((a) => a.name === name)?.stage; return s ? <p className="ck-stage"><StageMark stage={s} />{name}{note ? `. ${note}` : ""}</p> : null; };
  return (
    <FxPage id="chakra" pf="chakra">
      <FxHero name={p.name} glyph="chakra" eyebrow={<>Chakra &middot; {p.role}</>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn></>}
        visual={<><CkHero /><ShownHere>Shown here: a field round in animal health, our first deployment.</ShownHere></>} />

      <FxSec name="What it does" id="does" eyebrow="What it does" title="From a plan to a decision someone signs."
        lede="Chakra means wheel. Four capabilities carry any unit of work round it, and what is decided shapes the next plan.">
        <Spine label="What Chakra does, in four capabilities" steps={[
          { name: "Plan", title: "Terms and required evidence", body: "Set what is to be done, on what basis, and the evidence every unit of work must carry. Everything after is checked against the same terms.", visual: <CkPlan />,
            more: <>{mark("Programme Management")}{mark("Contract Management")}</> },
          { name: "Coordinate", title: "Teams and assignments", body: "Assignments reach each team with the place and the subject attached, and evidence is recorded where the work happens. The plan lives on the map, not in a message thread.", visual: <CkDispatch />,
            more: mark("Field Operations") },
          { name: "Verify", title: "Each unit of work against its evidence", body: "Every unit is tested against its evidence, its sign-offs and its terms before anyone reads it. Problems arrive listed, each with its reason.", visual: <CkVerify />,
            more: mark("Evidence Verification") },
          { name: "Decide", title: "Named decisions that shape the next plan", body: "A named person accepts or returns each line. Returned work comes round again with its reason, and the trail keeps every turn.", visual: <CkDecide />,
            more: mark("Approvals") },
        ]} />
        <div className="sy-wrap"><ShownHere /></div>
      </FxSec>

      <FxSec name="In use today" id="review" tone="tint" eyebrow="In use today" title="At work today: animal health."
        lede="A month of sterilisation claims, reviewed in minutes. Open any claim to see its evidence and its checks, accept what passes, and return the rest with the reason already written."
        more={<PfToday pf="chakra" apps={["Evidence Verification", "Government Procurement", "Approvals"]} />}>
        <Wrap><Review /></Wrap>
      </FxSec>

      <FxSec name="Where it goes next" eyebrow="Where it goes next" title="The same wheel, for other work."
        lede="Any work that is planned, done in the field and accepted on evidence turns the same way.">
        <Wrap>
          <PfNext items={[
            { tag: "Emerging", field: "Public health", glyph: "ck-response", title: "Surveillance response workflows", line: "A confirmed signal could open a response with its steps, its owners and the evidence that each step was done." },
            { tag: "Research", field: "Life sciences", glyph: "ck-sites", title: "Multi-site trial and field-study operations", line: "The same protocol could be run across many sites, with each site's visits and samples checked against it as they are recorded." },
            { tag: "Emerging", field: "Public programmes", glyph: "ck-verify", title: "Programme verification beyond animal health", line: "Any funded unit of work could be accepted on its evidence, by a named person, before it is counted." },
          ]} />
          <p className="pf-next-note">{NEXT_NOTE}</p>
        </Wrap>
      </FxSec>

      <FxSec name="Applications" tone="tint" center eyebrow="The platform" title={`One wheel. ${p.apps.length} applications.`}
        lede="Each part of the wheel is done by applications that share one record. Point at a segment to see what happens there.">
        <Wrap>
          <CkWheel />
          <h3 className="ck-ship-h">What ships today, and what comes next.</h3>
          <FxShipping pf="chakra" />
        </Wrap>
      </FxSec>

      <FxCta title="Put one programme on the wheel." lede="Start with one programme and the teams who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
