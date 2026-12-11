/* /platforms/sangam. Data infrastructure.

   Told as Felt tells a page, every section carried by one painting with
   the data drawn on it: the connected world, where four sources resolve
   onto one animal; what Sangam does to any set of sources (ingest,
   resolve, link, govern), as four tabs on one painted ward; the one
   place it is at work today, a centre's surgery register read in; where
   the same capabilities could go next, marked for how far each has got,
   with every application by stage. Names, lines and stages are read
   from platforms.ts. */

import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";
import { PfArch } from "./pf-arch";
import { PfNextSec, PfSec, ShownHere } from "./pf-shared";
import { SgHero, SgNext, SgStory, SgToday } from "./sg-scenes";
import "./sangam.css";

export function SangamPage() {
  const p = platform("sangam");
  return (
    <FxPage id="sangam" pf="sangam">
      <FxHero name={p.name} glyph="sangam" eyebrow={<>Sangam <span className="pf-eb">{p.role}</span></>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn><ShownHere>Shown here: four sources in animal health, our first deployment.</ShownHere></>}
        visual={<SgHero />} />

      <SgStory />

      <PfArch pf="sangam" name="Sangam" title="What Sangam is made of." lede="Seven parts, each marked for how far it has got today." />

      <PfSec id="today" name="In use today" eyebrow="In use today" title="Animal health, the first application."
        lede="A birth control centre's own surgery register, read in line by line. Choose a line to see where it went."
        art={<SgToday />} />

      <PfNextSec pf="sangam" title="The same record, other fields."
        lede="Wherever several institutions write down the same thing, the four capabilities apply unchanged.">
        <SgNext />
      </PfNextSec>

      <FxCta title="Bring your sources together." lede="Start with one programme and the records you already keep.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
