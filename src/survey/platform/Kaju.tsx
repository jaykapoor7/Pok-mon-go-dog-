import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";

/* /platforms/kaju. To be built. */
export function KajuPage() {
  const p = platform("kaju");
  return (
    <FxPage id="kaju" pf="kaju">
      <FxHero name={p.name} glyph="kaju" eyebrow={p.role} title={p.name} lede={p.lede} actions={<Btn href="/demo">Request a demo</Btn>} visual={null} />
      <FxCta title="Start with one programme."><Btn href="/demo">Request a demo</Btn></FxCta>
    </FxPage>
  );
}
