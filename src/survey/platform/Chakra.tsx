/* /platforms/chakra. Institutional operations.

   Told as infrastructure first: the wheel, and what Chakra does at each
   of its four steps for any institution's work (plan, coordinate,
   verify, decide), each with its own picture and the stage of the
   applications that do it; then the one place it is at work today, a
   month of claims reviewed in animal health; then where it could go
   next, marked as not built; then the stage of every application, read
   from platforms.ts. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { platform } from "../platforms";
import { Review } from "../Review";
import { CkHero } from "./ck-hero";
import { CkDoes } from "./ck-wheel";
import { NEXT_NOTE, PfNext, PfToday, ShownHere } from "./pf-shared";
import "../review.css";
import "./chakra.css";

export function ChakraPage() {
  const p = platform("chakra");
  const live = p.apps.filter((a) => a.stage === "live").length;
  return (
    <FxPage id="chakra" pf="chakra">
      <FxHero name={p.name} glyph="chakra" eyebrow={<>Chakra &middot; {p.role}</>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn><ShownHere>Shown here: a field round in animal health, our first deployment.</ShownHere></>}
        visual={<CkHero />} />

      <FxSec name="What it does" id="does" eyebrow="What it does" title="From a plan to a decision someone signs."
        lede="Chakra means wheel. Four steps carry any unit of work round it, and what is decided shapes the next plan. Choose a step.">
        <CkDoes />
        <div className="sy-wrap"><ShownHere /></div>
      </FxSec>

      <FxSec name="In use today" id="review" tone="tint" eyebrow="In use today" title="At work today: animal health."
        lede="A month of sterilisation claims, each checked against its evidence. Open any claim to see its checks, accept what passes, and return the rest with the reason already written. The checks are live. Review by the paying office is in staging."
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

      <FxSec name="Applications" tone="tint" eyebrow="Applications" title="What ships today, and what comes next."
        lede={`${p.apps.length} applications turn the wheel on one record. ${live} run in the product today, and the rest are marked for exactly what they are.`}>
        <Wrap><FxShipping pf="chakra" /></Wrap>
      </FxSec>

      <FxCta title="Put one programme on the wheel." lede="Start with one programme and the teams who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
