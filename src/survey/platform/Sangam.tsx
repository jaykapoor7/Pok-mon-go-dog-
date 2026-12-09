/* /platforms/sangam. Data infrastructure.

   The idea is a confluence: many sources becoming one governed record.
   The page shows it happening (four sources meeting at one animal),
   then how (a four-step story on one stage), then lets the visitor
   walk a connected record, trace a value to its source, and open the
   model underneath. Facts and stages are read from platforms.ts. */

import { FxCta, FxHero, FxPage, FxSec, FxShipping, Btn, Wrap } from "../fx/parts";
import { platform } from "../platforms";
import { RecordExplorer } from "../RecordExplorer";
import { SgConfluence } from "./sg-confluence";
import { SgStory } from "./sg-story";
import "./sangam.css";

export function SangamPage() {
  const p = platform("sangam");
  const live = p.apps.filter((a) => a.stage === "live").length;
  return (
    <FxPage id="sangam" pf="sangam">
      <FxHero name={p.name} glyph="sangam" eyebrow={<>Sangam <span className="sg-eb">{p.role}</span></>}
        title="Every source. One record."
        lede="Sangam connects field data, registers and documents into one governed record. Every value keeps its origin, and every institution sees exactly what it should."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#explore" line>Open a record</Btn></>}
        visual={<SgConfluence />} />

      <FxSec name="How it works" eyebrow="How it works" title="From raw source to governed record."
        lede="Four steps turn what an institution already keeps into something every desk can rely on.">
        <SgStory />
      </FxSec>

      <FxSec name="Record explorer" id="explore" tone="night" eyebrow="Try it" title="Open one animal. Follow it anywhere."
        lede="One animal, four institutions and the records that join them. Open any record, follow its links, then change who is looking.">
        <Wrap className="sy-data"><RecordExplorer /></Wrap>
      </FxSec>



      <FxSec name="Applications" tone="tint" eyebrow="Applications" title="What ships today, and what comes next."
        lede={`${p.apps.length} applications on one record. ${live} run in the product today, and the rest are marked for exactly what they are.`}>
        <Wrap><FxShipping pf="sangam" /></Wrap>
      </FxSec>




      <FxCta title="Bring your sources together." lede="Start with one programme and the registers you already keep.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/platform" line>Technology and architecture</Btn>
      </FxCta>
    </FxPage>
  );
}
