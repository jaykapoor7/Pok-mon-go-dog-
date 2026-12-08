/* /platforms/sangam. Data infrastructure.

   The idea is a confluence: many sources becoming one governed record.
   The page shows it happening (four sources meeting at one animal),
   then how (a four-step story on one stage), then lets the visitor
   walk a connected record, trace a value to its source, and open the
   model underneath. Facts and stages are read from platforms.ts. */

import { FxCta, FxDark, FxFaq, FxHero, FxPage, FxPlatforms, FxPoints, FxSec, FxShipping, Btn, Go, Wrap } from "../fx/parts";
import { platform } from "../platforms";
import { RecordExplorer } from "../RecordExplorer";
import { SgConfluence } from "./sg-confluence";
import { SgLineage } from "./sg-lineage";
import { SgOntology } from "./sg-ontology";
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

      <FxSec name="Lineage" eyebrow="Provenance" title="Every value knows where it came from."
        lede="Point at any value to see its source, the moment it was entered and who entered it. What no source holds is shown as not recorded."
        more={<Go href="/data-governance">How provenance is kept</Go>}
        side={<SgLineage />} />

      <FxSec name="Ontology" tone="deep" center eyebrow="The ontology" title="One model of the world, shared by everything."
        lede="Thirteen object types and the links between them. Maps, operations and AI all work on the same definitions.">
        <Wrap><SgOntology /></Wrap>
        <Wrap className="sg-og-more"><p className="fx-cap"><span>These types are the records the product holds today. Ontology Manager, for working on the model itself, is in development.</span></p><Go href="/platform">Technology and architecture</Go></Wrap>
      </FxSec>

      <FxSec name="Applications" tone="tint" eyebrow="Applications" title="What ships today, and what comes next."
        lede={`${p.apps.length} applications on one record. ${live} run in the product today, and the rest are marked for exactly what they are.`}>
        <Wrap><FxShipping pf="sangam" /></Wrap>
      </FxSec>

      <FxDark name="Governance" eyebrow="Governance" title="Your records stay yours."
        lede="Recording or hosting data gives Junewell no ownership of it. The rules that bind people bind exports and AI too."
        more={<Btn href="/data-governance" night line>Data governance and security</Btn>}>
        <FxPoints cols={4} items={[
          ["Owned by its institution", "Records belong to the organisation that made them, and leave as spreadsheets, PDF and GeoJSON."],
          ["Access by role and record", "Each organisation and role opens what it is allowed to. Public views show areas, never exact locations."],
          ["Nothing overwritten", "Every change is kept in order, with who made it, when, and from which source."],
          ["AI under the same rules", "Kaju reads what the person asking may read, and prepares corrections for a person to confirm."],
        ]} />
      </FxDark>

      <FxSec name="Questions" eyebrow="FAQ" title="Common questions">
        <FxFaq items={[
          ["What can Sangam read today?", "Field captures from a phone, and the registers and spreadsheets an organisation already keeps, each labelled by source. Records leave as spreadsheets, PDF and GeoJSON. Scheduled pipelines and governed APIs are in development."],
          ["Can it recognise the same animal in two registers?", "A coordinator can merge duplicate records today, with a reason, and both histories are kept. Suggesting those matches automatically, with a stated confidence, is research."],
          ["Who owns the data?", "The institution that recorded it. Hosting it gives Junewell no ownership, and it can be exported at any time."],
          ["Do we have to replace our existing systems?", "No. Sangam reads what you already keep and sits beside the systems you run. Integrations are built with an institution when it asks for them."],
          ["How does Sangam work with the other platforms?", `${p.with.takes} ${p.with.gives} ${p.with.kaju}`],
        ]} />
      </FxSec>

      <FxSec name="Platforms" eyebrow="One foundation" title="The record every other platform works on."
        lede="Drishti reads it. Chakra writes to it as work is done. Kaju works across it, with a person in control.">
        <FxPlatforms except="sangam" />
      </FxSec>

      <FxCta title="Bring your sources together." lede="Start with one programme and the registers you already keep.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/platform" line>Technology and architecture</Btn>
      </FxCta>
    </FxPage>
  );
}
