/* /platforms/chakra. Operations and decisions.

   Told as Felt tells a page, every section carried by one painting with
   the data drawn on it: a vaccination round drawn across the ward; what
   Chakra does for any programme (plan, coordinate, verify, decide) as
   four tabs on the connected world; the one place it is at work today, a
   month of claims reviewed at the office; where it could go next, marked
   for how far each has got, with every application by stage. Names,
   lines and stages are read from platforms.ts. */

import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";
import { CkHero, CkNext, CkStory, CkToday } from "./ck-scenes";
import { PfArch } from "./pf-arch";
import { PfNextSec, PfSec, ShownHere } from "./pf-shared";
import "./chakra.css";

export function ChakraPage() {
  const p = platform("chakra");
  return (
    <FxPage id="chakra" pf="chakra">
      <FxHero name={p.name} glyph="chakra" eyebrow={<>Chakra <span className="pf-eb">{p.role}</span></>}
        title={p.verb}
        lede={p.line}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>See what it does</Btn><ShownHere>Shown here: a vaccination round in animal health, our first deployment.</ShownHere></>}
        visual={<CkHero />} />

      <CkStory />

      <PfArch pf="chakra" name="Chakra" title="What Chakra is made of." lede="Six parts, each marked for how far it has got today." />

      <PfSec id="today" name="In use today" eyebrow="In use today" title="Animal health, the first application."
        lede="A month of sterilisation claims, each checked against its evidence before the office decides."
        art={<CkToday />} />

      <PfNextSec pf="chakra" title="The same wheel, other work."
        lede="Any programme with terms, field work and a decision at the end runs on the same four capabilities.">
        <CkNext />
      </PfNextSec>

      <FxCta title="Put one programme on the wheel." lede="Start with one programme and the teams who already run it.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Work with us</Btn>
      </FxCta>
    </FxPage>
  );
}
