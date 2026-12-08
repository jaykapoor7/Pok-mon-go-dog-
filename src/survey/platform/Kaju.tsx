/* /platforms/kaju. Artificial intelligence, with people in control.

   The page lets a visitor do what Kaju is for: ask the painted ward a
   question and watch what it reads, run a job and check each step,
   follow a request through the tools to a draft, see it at work in the
   other three platforms, and confirm, edit or discard a change it has
   prepared. How Kaju runs today is stated once, in the trust card. */

import { FxCta, FxDark, FxFaq, FxHero, FxPage, FxPlatforms, FxPoints, FxSec, FxShipping, FxWindow, Btn, Go, Wrap } from "../fx/parts";
import { KajuDemo } from "../KajuDemo";
import { platform } from "../platforms";
import { DOG } from "../story";
import { KjApprove } from "./kj-approve";
import { KjFlow } from "./kj-flow";
import { KjHero } from "./kj-hero";
import { KjTrio } from "./kj-trio";
import "../kaju-demo.css";
import "./kaju.css";

export function KajuPage() {
  const p = platform("kaju");
  return (
    <FxPage id="kaju" pf="kaju">
      <FxHero name={p.name} glyph="kaju" eyebrow={<>Kaju &middot; {p.role}</>}
        title="AI that shows its work."
        lede="Kaju investigates, checks and drafts across your data, maps and operations. It reads with your permissions, cites every record, and waits for a person before anything changes."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#how" line>How Kaju works</Btn></>}
        visual={<KjHero />} />

      <FxSec name="Ask" eyebrow="Try it" title="Ask for the job. Check every step." flip
        lede="Pick a question. Kaju lists what it read and what it checked, then answers with the records behind it. Anything it prepares waits for you."
        more={<Go href="/demo">See it on your own programme</Go>}
        side={<div className="kj-demo"><KajuDemo /></div>} />

      <FxSec name="How it works" id="how" tone="night" eyebrow="Under the hood" title="Your question. Your tools. Your records."
        lede="Kaju does not answer from memory. It calls the product's own tools on the records you are allowed to open, and hands back a draft.">
        <Wrap><KjFlow /></Wrap>
      </FxSec>

      <FxSec name="Everywhere" eyebrow="Kaju in every platform" title="One intelligence, three kinds of work."
        lede="Kaju is a platform of its own, and the intelligence inside Sangam, Drishti and Chakra.">
        <Wrap><KjTrio /></Wrap>
      </FxSec>

      <FxSec name="People decide" tone="tint" center eyebrow="Human approval" title="Nothing is saved until you confirm."
        lede="Every change Kaju prepares arrives as a preview. Confirm it, edit it first, or discard it. Try all three.">
        <Wrap><FxWindow className="kj-ap-win" title={<>Animal record &middot; {DOG.id}</>}><KjApprove /></FxWindow></Wrap>
      </FxSec>

      <FxSec name="Applications" eyebrow="The platform" title="What Kaju ships today, and what is next."
        lede="Twelve applications, each marked with the stage it has really reached.">
        <Wrap><FxShipping pf="kaju" /></Wrap>
      </FxSec>

      <FxDark name="Trust" eyebrow="Trust" title="Built so you can check it."
        lede="Kaju is made for institutions that answer for their decisions. The same rules bind it that bind the people it works for."
        more={<Btn href="/data-governance" night line>Data governance and security</Btn>}>
        <FxPoints cols={3} items={[
          ["Your permissions, never more", "Kaju reads with the session of the person signed in. It sees what they may see, and nothing else."],
          ["Every step shown", "Each answer lists what Kaju read and what it checked, in order. The steps are kept with the record."],
          ["Every answer cited", "Answers name the records behind them. Where there is no record, Kaju says so."],
          ["People decide", "Kaju cannot authorise a procedure, accept a report or approve a payment. A person confirms every change."],
          ["Model-agnostic, with limits", "By design, models are connected deliberately, evaluated against known answers, and given a spending limit."],
          ["How it runs today", "On record tools and fixed rules, with no language model called."],
        ]} />
      </FxDark>

      <FxSec name="Questions" eyebrow="FAQ" title="Common questions">
        <FxFaq items={[
          ["Can Kaju change a record on its own?", "No. A change is shown as a preview and saved only when a person confirms it. The record's history names that person."],
          ["What can Kaju see?", "Exactly what the person asking may open. A hospital's Kaju cannot read a claim, and an operator's Kaju cannot read a patient."],
          ["Where do its answers come from?", "From your own records, read through the product's tools. Each answer lists the records it used, and says so plainly when no record holds the answer."],
          ["Can it read our registers and forms?", "Document Intelligence reads registers, forms and field notes into draft records for a person to check. It is in staging, on sample records."],
          ["Can we build our own agents?", "Not yet. A workflow builder is in development, and agent and application builders are research. The applications list above gives each one's stage."],
          ["What is kept of what Kaju did?", "Every step it took, in order, with the record it worked on. So a decision can always be traced back to what was read."],
        ]} />
      </FxSec>

      <FxSec name="Platforms" tone="tint" eyebrow="One foundation" title="Kaju works inside the other three."
        lede="In Sangam it investigates records. In Drishti it builds maps and runs analysis. In Chakra it checks claims and prepares documents.">
        <FxPlatforms except="kaju" />
      </FxSec>

      <FxCta title="Ask your own record a question." lede="Start with one programme and the people who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/platforms/sangam" line>Start with the data</Btn>
      </FxCta>
    </FxPage>
  );
}
