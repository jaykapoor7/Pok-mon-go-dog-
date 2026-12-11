/* /platforms/kaju. The intelligence layer.

   Told as Felt tells a page, every section carried by one painting with
   the answer drawn on it: a question asked at the banyan; what Kaju does
   on any record (understand, retrieve, prepare, hand over) as four tabs
   on the connected world; the one place it is at work today, a
   hospital's question about a bite; where it could go next, marked for
   how far each has got, with every application by stage. Names, lines
   and stages are read from platforms.ts. */

import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";
import { KjHero, KjNext, KjStory, KjToday } from "./kj-scenes";
import { PfArch } from "./pf-arch";
import { PfNextSec, PfSec, ShownHere } from "./pf-shared";
import "./kaju.css";

export function KajuPage() {
  const p = platform("kaju");
  return (
    <FxPage id="kaju" pf="kaju">
      <FxHero name={p.name} glyph="kaju" eyebrow={<>Kaju <span className="pf-eb">{p.role}</span></>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn><ShownHere>Shown here: claims in animal health, our first deployment.</ShownHere></>}
        visual={<KjHero />} />

      <KjStory />

      <PfArch pf="kaju" name="Kaju" title="What Kaju is made of." lede="Six parts, each marked for how far it has got today." />

      <PfSec id="today" name="In use today" eyebrow="In use today" title="Animal health, the first application."
        lede="A hospital's question, answered with the records behind it, and nothing linked without a person."
        art={<KjToday />} />

      <PfNextSec pf="kaju" title="The same pattern, other records."
        lede="A question, the records that answer it, and work a person confirms, on any governed record.">
        <KjNext />
      </PfNextSec>

      <FxCta title="Ask your own record a question." lede="Start with one programme and the people who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
