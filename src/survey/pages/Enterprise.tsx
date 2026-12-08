import { FxCta, FxHero, FxPage, Btn } from "../fx/parts";

/* /solutions/enterprise. To be built. */
export function EnterprisePage() {
  return (
    <FxPage id="enterprise">
      <FxHero name="Enterprise" eyebrow="Junewell for enterprise" title="One foundation for complex operations." lede="" actions={<Btn href="/demo">Request a demo</Btn>} visual={null} />
      <FxCta title="Talk to us about your operation."><Btn href="/demo">Request a demo</Btn></FxCta>
    </FxPage>
  );
}
