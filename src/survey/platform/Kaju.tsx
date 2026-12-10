/* /platforms/kaju. Artificial intelligence, with people in control.

   Told as infrastructure first: what Kaju does on any authorised data
   (understand, retrieve and reason, prepare, hand to a person), shown as
   one working bench that changes at each step; then the one place it is
   at work today, a question answered with its evidence in animal
   health; then where the same pattern could go next, marked as not
   built; then the stage of every application, read from platforms.ts. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { KajuDemo } from "../KajuDemo";
import { platform } from "../platforms";
import { KjHero } from "./kj-hero";
import { KjWork } from "./kj-work";
import { NEXT_NOTE, PfNext, PfToday, ShownHere } from "./pf-shared";
import "../kaju-demo.css";
import "./kaju.css";

export function KajuPage() {
  const p = platform("kaju");
  return (
    <FxPage id="kaju" pf="kaju">
      <FxHero name={p.name} glyph="kaju" eyebrow={<>Kaju &middot; {p.role}</>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See it work</Btn></>}
        visual={<><KjHero /><ShownHere>Shown here: three questions in animal health, our first deployment.</ShownHere></>} />

      <FxSec name="What it does" id="does" eyebrow="What it does" title="From a question to work a person confirms."
        lede="Four capabilities, the same on any authorised data. Step through them and watch one question change the bench.">
        <KjWork />
        <div className="sy-wrap"><ShownHere /></div>
      </FxSec>

      <FxSec name="In use today" id="ask" tone="tint" eyebrow="In use today" title="At work today: animal health." flip
        lede="Pick a question a programme coordinator would ask. Kaju lists what it read and what it checked, then answers with the records behind it."
        more={<PfToday pf="kaju" apps={["Kaju Workspace", "Tool Integrations", "Human Approval", "Execution History"]} />}
        side={<div className="kj-demo"><KajuDemo /></div>} />

      <FxSec name="Where it goes next" eyebrow="Where it goes next" title="The same pattern, on other records."
        lede="Read with permission, show the evidence, prepare the work, wait for a person. Wherever Sangam, Drishti and Chakra go, Kaju could work the same way.">
        <Wrap>
          <PfNext items={[
            { tag: "Emerging", field: "With Sangam", glyph: "kj-read", title: "Reading two sources into one draft record", line: "A herd register and a laboratory export could be read together into draft records, each value citing its line, for a person to accept." },
            { tag: "Research", field: "With Drishti", glyph: "kj-brief", title: "A surveillance brief with its evidence", line: "A weekly summary could be drafted from the signals on the map, with every statement opening the reports it rests on." },
            { tag: "Research", field: "With Chakra", glyph: "kj-plan", title: "A site plan prepared for a coordinator", line: "A study site's next visits could be prepared from its protocol and its records, and wait for a coordinator to confirm." },
          ]} />
          <p className="pf-next-note">{NEXT_NOTE}</p>
        </Wrap>
      </FxSec>

      <FxSec name="Applications" tone="tint" eyebrow="The platform" title="What ships today, and what comes next."
        lede={`${p.apps.length} applications, each marked with the stage it has really reached.`}>
        <Wrap><FxShipping pf="kaju" /></Wrap>
      </FxSec>

      <FxCta title="Ask your own record a question." lede="Start with one programme and the people who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
