/* The shape all four platform pages share: what the platform is, in one
   sentence, beside its own software; what it does, as a list of
   capabilities in full sentences, with one line on what is still ahead;
   the first deployment, as one example from animal health; and the way
   in. Per-feature availability is on /roadmap and nowhere else. */

import type { ReactNode } from "react";
import { Btn, Crop, FxCta, FxHero, FxPage } from "../fx/parts";
import { platform, type PlatformId } from "../platforms";
import { PfSec } from "./pf-shared";
import { Ahead, CapList, type Cap } from "./pf-ui";

/* each platform's own picture: a worktable, a bench, a field desk, a lamp-lit table */
const PF_ART = { sangam: "loom", drishti: "bench", chakra: "desk", kaju: "lantern" } as const;

export function PfPage({ pf, title, lede, visual, does, caps, ahead, example, cta }: {
  pf: PlatformId; title: string; lede: ReactNode; visual: ReactNode;
  does: { title: string; lede: ReactNode }; caps: Cap[]; ahead: ReactNode;
  example: { title: string; lede: ReactNode; art: ReactNode };
  cta: { title: string; lede: string; second: [string, string] };
}) {
  const p = platform(pf);
  return (
    <FxPage id={pf} pf={pf}>
      <FxHero name={p.name} glyph={pf} eyebrow={p.name}
        title={title} lede={lede}
        actions={<><Btn href="/demo">Request a demo</Btn><Btn href="#does" line>Capabilities</Btn></>}
        visual={visual} />

      <section className="pf-sec pfu-sec" id="does" aria-labelledby="pf-does-h" data-sy-sheet="" data-sy-name="Capabilities">
        <div className="sy-wrap">
          <div className="pf-head pfu-head">
            <div>
              <h2 id="pf-does-h" className="pf-h2">{does.title}</h2>
              <p className="pf-lede">{does.lede}</p>
            </div>
            <Crop art={PF_ART[pf]} focus={[0.5, 0.5]} zoom={1.04} ratio="15 / 11" className="pfu-art" />
          </div>
          <CapList items={caps} label={`What ${p.name} does`} />
          <Ahead>{ahead}</Ahead>
        </div>
      </section>

      <PfSec id="today" name="First deployment" eyebrow="First deployment: animal health" title={example.title} lede={example.lede} art={example.art} />

      <FxCta title={cta.title} lede={cta.lede}>
        <Btn href="/demo">Request a demo</Btn><Btn href={cta.second[1]} line>{cta.second[0]}</Btn>
      </FxCta>
    </FxPage>
  );
}
