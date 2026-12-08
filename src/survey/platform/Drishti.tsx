import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";

/* /platforms/drishti. To be built. */
export function DrishtiPage() {
  const p = platform("drishti");
  return (
    <FxPage id="drishti" pf="drishti">
      <FxHero name={p.name} glyph="drishti" eyebrow={p.role} title={p.name} lede={p.lede} actions={<Btn href="/demo">Request a demo</Btn>} visual={null} />
      <FxCta title="Start with one programme."><Btn href="/demo">Request a demo</Btn></FxCta>
    </FxPage>
  );
}
