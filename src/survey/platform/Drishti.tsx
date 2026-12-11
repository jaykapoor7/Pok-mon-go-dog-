/* /platforms/drishti. Spatial and scientific intelligence.

   Told as Felt tells a page, every section carried by one painting with
   the data drawn on it: the connected world in round areas of coverage;
   what Drishti does on any connected record (explore, analyse, model,
   publish) as four tabs on one painted ward; the one place it is at work
   today, coverage area by area in animal health; where it could go next,
   marked for how far each has got, with every application by stage.
   Names, lines and stages are read from platforms.ts. */

import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";
import { DrHero, DrNext, DrStory, DrToday } from "./dr-scenes";
import { PfArch } from "./pf-arch";
import { PfNextSec, PfSec, ShownHere } from "./pf-shared";
import "./drishti.css";

export function DrishtiPage() {
  const p = platform("drishti");
  return (
    <FxPage id="drishti" pf="drishti">
      <FxHero name={p.name} glyph="drishti" eyebrow={<>Drishti <span className="pf-eb">{p.role}</span></>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn><ShownHere>Shown here: vaccination coverage in animal health, our first deployment.</ShownHere></>}
        visual={<DrHero />} />

      <DrStory />

      <PfArch pf="drishti" name="Drishti" title="What Drishti is made of." lede="Seven parts, each marked for how far it has got today." />

      <PfSec id="today" name="In use today" eyebrow="In use today" title="Animal health, the first application."
        lede="Coverage counted from the animals on record, area by area and month by month."
        art={<DrToday />} />

      <PfNextSec pf="drishti" title="The same questions, other fields."
        lede="Where, when, how much and how sure are asked of every connected record, whatever it describes.">
        <DrNext />
      </PfNextSec>

      <FxCta title="See what your records describe." lede="Start with one programme and the records it already makes.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/research" line>Research and datasets</Btn>
      </FxCta>
    </FxPage>
  );
}
