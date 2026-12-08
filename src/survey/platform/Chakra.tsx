import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";
import { platform } from "../platforms";

/* /platforms/chakra. To be built. */
export function ChakraPage() {
  const p = platform("chakra");
  return (
    <FxPage id="chakra" pf="chakra">
      <FxHero name={p.name} glyph="chakra" eyebrow={p.role} title={p.name} lede={p.lede} actions={<Btn href="/demo">Request a demo</Btn>} visual={null} />
      <FxCta title="Start with one programme."><Btn href="/demo">Request a demo</Btn></FxCta>
    </FxPage>
  );
}
