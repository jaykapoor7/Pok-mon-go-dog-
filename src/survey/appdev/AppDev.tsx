/* /capabilities/application-development. Chakra as a place to build the
   applications institutions run: a form, a workflow and its approvals.

   Two sections. The opening says what an application on Chakra consists
   of, beside one sample inspection. The builder is a working preview in
   one frame, client-only, on sample data, with one line on what the
   product does today. Availability by feature is on /roadmap. */

import Link from "next/link";
import { Btn, FxCta, FxHero, FxPage } from "../fx/parts";
import { AdDesk } from "./ad-scenes";
import { BuilderBlock } from "./BuilderBlock";
import "../platform/pf-shared.css";
import "../platform/pf-arch.css";
import "./ad.css";

export function AppDevPage() {
  return (
    <FxPage id="appdev" pf="chakra">
      <FxHero name="Application development" glyph="chakra" eyebrow="Application development"
        title="Operational applications"
        lede="An operational application is a form, a workflow and a set of approvals over shared records. Field staff collect with the form, the workflow routes each record to its reviewer, and a named person accepts or returns it."
        actions={<><Btn href="#builder">Open the builder preview</Btn><Btn href="/technology#operations" line>Operational infrastructure</Btn></>}
        visual={<AdDesk />} />

      <section className="ad-build" id="builder" aria-labelledby="ad-build-h" data-sy-sheet="" data-sy-name="Builder preview">
        <div className="sy-wrap ad-build-head">
          <div className="pf-copy">
            <h2 id="ad-build-h" className="pf-h2">Builder preview</h2>
            <p className="pf-lede">Choose a template, then change its fields, steps and approvers. The form and the review queue follow each change, and the report is generated from the records that pass review.</p>
            <p className="ad-note">The preview runs in your browser on sample data and is not saved or sent to a server. In the product today, forms and workflows are fixed templates. <Link href="/roadmap" className="pf-parts-go">Availability by feature is on the roadmap</Link></p>
          </div>
        </div>
        <div className="sy-wrap ad-build-frame"><BuilderBlock /></div>
      </section>

      <FxCta title="Start with one workflow" lede="A demo begins with a form your teams already fill in and the approvals it passes through.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/roadmap" line>Product roadmap</Btn>
      </FxCta>
    </FxPage>
  );
}
