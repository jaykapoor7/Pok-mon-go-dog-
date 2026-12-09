/* /platforms/kaju. Artificial intelligence, with people in control.

   The page lets a visitor do what Kaju is for: ask the painted ward a
   question and watch what it reads, run a job and check each step,
   follow a request through the tools to a draft, see it at work in the
   other three platforms, and confirm, edit or discard a change it has
   prepared. How Kaju runs today is stated once, in the trust card. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, FxWindow, Btn, Go, Wrap } from "../fx/parts";
import { KajuDemo } from "../KajuDemo";
import { platform } from "../platforms";
import { DOG } from "../story";
import { KjApprove } from "./kj-approve";
import { KjHero } from "./kj-hero";
import "../kaju-demo.css";
import "./kaju.css";

export function KajuPage() {
  const p = platform("kaju");
  return (
    <FxPage id="kaju" pf="kaju">
      <FxHero name={p.name} glyph="kaju" eyebrow={<>Kaju &middot; {p.role}</>}
        title="AI that shows its work."
        lede="Kaju investigates, checks and drafts across your data, maps and operations. It reads with your permissions, cites every record, and waits for a person before anything changes."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#ask" line>Try a question</Btn></>}
        visual={<KjHero />} />

      <FxSec name="Ask" id="ask" eyebrow="Try it" title="Ask for the job. Check every step." flip
        lede="Pick a question. Kaju lists what it read and what it checked, then answers with the records behind it. Anything it prepares waits for you."
        more={<Go href="/demo">See it on your own programme</Go>}
        side={<div className="kj-demo"><KajuDemo /></div>} />



      <FxSec name="People decide" tone="tint" center eyebrow="Human approval" title="Nothing is saved until you confirm."
        lede="Every change Kaju prepares arrives as a preview. Confirm it, edit it first, or discard it. Try all three.">
        <Wrap><FxWindow className="kj-ap-win" title={<>Animal record &middot; {DOG.id}</>}><KjApprove /></FxWindow></Wrap>
      </FxSec>

      <FxSec name="Applications" eyebrow="The platform" title="What Kaju ships today, and what is next."
        lede="Twelve applications, each marked with the stage it has really reached.">
        <Wrap><FxShipping pf="kaju" /></Wrap>
      </FxSec>




      <FxCta title="Ask your own record a question." lede="Start with one programme and the people who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/platforms/sangam" line>Start with the data</Btn>
      </FxCta>
    </FxPage>
  );
}
