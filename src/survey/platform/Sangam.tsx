/* /platforms/sangam. Data infrastructure.

   Told as infrastructure first: what Sangam does to any set of sources
   (ingest, resolve, link, govern), shown with real pictures; then the
   one place it is at work today, animal health; then where the same
   capabilities could go next, marked as not built; then the stage of
   every application. Names, lines and stages are read from platforms.ts. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { platform } from "../platforms";
import { RecordExplorer } from "../RecordExplorer";
import { NEXT_NOTE, PfNext, PfToday, ShownHere } from "./pf-shared";
import { SgConfluence } from "./sg-confluence";
import { SgStory } from "./sg-story";
import "./sangam.css";

export function SangamPage() {
  const p = platform("sangam");
  const live = p.apps.filter((a) => a.stage === "live").length;
  return (
    <FxPage id="sangam" pf="sangam">
      <FxHero name={p.name} glyph="sangam" eyebrow={<>Sangam <span className="sg-eb">{p.role}</span></>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn></>}
        visual={<><SgConfluence /><ShownHere>Shown here: four sources in animal health, our first deployment.</ShownHere></>} />

      <FxSec name="What it does" id="does" eyebrow="What it does" title="From scattered sources to one governed record."
        lede="Four capabilities, the same in any field. They turn what an institution already keeps into a record every desk can rely on.">
        <SgStory />
        <div className="sy-wrap"><ShownHere /></div>
      </FxSec>

      <FxSec name="In use today" id="explore" tone="night" eyebrow="In use today" title="At work today: animal health."
        lede="A surgery register, a field team's phone and a hospital's bite register, read into one animal's record. Open it, follow its links, then change who is looking."
        more={<PfToday pf="sangam" apps={["Field Capture", "Data Integration", "Permissions and Governance", "Record Explorer"]} />}>
        <Wrap className="sy-data"><RecordExplorer /></Wrap>
      </FxSec>

      <FxSec name="Where it goes next" eyebrow="Where it goes next" title="The same record, for other fields."
        lede="Anywhere the same real-world thing is written down by several institutions, the four capabilities apply unchanged.">
        <Wrap>
          <PfNext items={[
            { tag: "Emerging", field: "Livestock", glyph: "sg-herd", title: "Herd registers and lab results as one record", line: "A farm's register and a laboratory's export could resolve to the same animal and the same herd, with each value still naming its source." },
            { tag: "Emerging", field: "Public health", glyph: "sg-cold", title: "Vaccine batch and cold-chain records", line: "A dose could be followed from batch to store to the point of use, with every temperature reading attached to the batch it concerns." },
            { tag: "Research", field: "Life sciences", glyph: "sg-research", title: "Multi-institution research datasets", line: "Datasets held by several institutions could be studied together, each under its owner's permissions, with provenance carried into every table." },
          ]} />
          <p className="pf-next-note">{NEXT_NOTE}</p>
        </Wrap>
      </FxSec>

      <FxSec name="Applications" tone="tint" eyebrow="Applications" title="What ships today, and what comes next."
        lede={`${p.apps.length} applications on one record. ${live} run in the product today, and the rest are marked for exactly what they are.`}>
        <Wrap><FxShipping pf="sangam" /></Wrap>
      </FxSec>

      <FxCta title="Bring your sources together." lede="Start with one programme and the records you already keep.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
