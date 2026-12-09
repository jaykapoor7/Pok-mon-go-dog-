/* /platforms/drishti. Spatial and scientific intelligence.

   The idea is seeing: the same ground read as layers and over time,
   with the unknown drawn as unknown. The page opens on the working map,
   then charts a ward, compares six, shows what an honest total looks
   like, widens to a city, opens one area down to one animal, and ends
   in the research workspace. Facts and stages are read from platforms.ts. */

import { FxCta, FxDark, FxHero, FxPage, FxRows, FxSec, FxShipping, Btn, Go, Wrap } from "../fx/parts";
import { LayerMap } from "../fx/LayerMap";
import { Intelligence } from "../Intelligence";
import { platform } from "../platforms";
import { DrTrend, DrWards } from "./dr-charts";
import { DrUnknown } from "./dr-unknown";
import "./drishti.css";

export function DrishtiPage() {
  const p = platform("drishti");
  return (
    <FxPage id="drishti" pf="drishti">
      <FxHero wide name={p.name} glyph="drishti" eyebrow={<>Drishti <span className="dr-eb">{p.role}</span></>}
        title="See the city your records describe."
        lede="Drishti turns connected records into maps, charts and analysis you can act on. Explore by place and over time, find what changed, and plan with the unknown drawn as unknown."
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#unknown" line>See the gaps</Btn></>}
        visual={<LayerMap />} />

      <FxSec name="Analysis" eyebrow="Analysis" title="Every figure opens down to its records."
        lede="Charts are counted from the records underneath, never typed in. Read a year in one drag, and six wards in one glance.">
        <FxRows rows={[
          { kicker: "Over time", title: "Watch a programme take hold", body: "Drag across twelve months of one ward. Animals on record, vaccinations and bite reports share one axis of time, so a change in one can be read against the others.", visual: <DrTrend />, more: <Go href="/for-governments">Junewell for government</Go> },
          { kicker: "Place against place", title: "Compare six wards on one scale", body: "Small multiples with one cursor across all of them. A ward that was not surveyed shows a gap, never a zero.", visual: <DrWards />, more: <Go href="/for-hospitals">Junewell for public health</Go> },
        ]} />
      </FxSec>

      <FxSec name="The unknown" id="unknown" tone="tint" center eyebrow="Honest by construction" title="The unknown stays unknown."
        lede="Most maps quietly fill their gaps. Drishti hatches every area nobody has surveyed, and keeps it out of the total.">
        <Wrap><DrUnknown /></Wrap>
      </FxSec>

      <Intelligence page />



      <FxDark name="Applications" eyebrow="Applications" title="Counted today. Modelled when it is proven."
        lede="Maps, counts and analytics run on real records now. Models will ship with their methods, validation and uncertainty."
        more={<Btn href="/research" night line>Research and datasets</Btn>}>
        <FxShipping pf="drishti" />
      </FxDark>



      <FxCta title="See your own ground, layer by layer." lede="Start with one programme and the records it already makes.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/research" line>Research and datasets</Btn>
      </FxCta>
    </FxPage>
  );
}
