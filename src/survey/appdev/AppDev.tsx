/* /capabilities/application-development. Chakra as a place to build the
   applications institutions run: a form, a workflow and its approvals.

   Four sections. The opening: one inspection drawn across the connected
   world, from the farm to the office to the veterinary centre. The
   builder: a working preview in one frame, overlapping the farm it is
   about, client-only, on sample data. What is live today and what the
   builder previews that is still in build, said exactly. Then the way
   in. The status words are the ones every platform page uses. */

import { Btn, FxCta, FxHero, FxPage, Go } from "../fx/parts";
import { PartList, StatusKey, type Part } from "../platform/pf-arch";
import { AdFarm, AdHero, AdOffice } from "./ad-scenes";
import { BuilderBlock } from "./BuilderBlock";
import "../platform/pf-shared.css";
import "./ad.css";

const PARTS: Part[] = [
  { name: "Offline field capture", status: "live", line: "Records made on a phone without signal, encrypted on the device and sent once." },
  { name: "Tasks and workflows", status: "live", line: "Work assigned, handed over and closed, each step with its own state." },
  { name: "Approvals and verification", status: "live", line: "Each unit accepted or returned by a named person, checked against its evidence." },
  { name: "Fixed report types", status: "live", line: "Reports from set templates, delivered as branded PDF." },
  { name: "Configurable forms", status: "build", line: "Forms an organisation designs for itself. Today forms are fixed templates." },
  { name: "Application builder", status: "build", line: "Fields, steps and approvers set without code, as the preview above shows." },
];

export function AppDevPage() {
  return (
    <FxPage id="appdev" pf="chakra">
      <FxHero name="Application development" glyph="chakra" eyebrow={<>Application development <span className="pf-eb">On Chakra</span></>}
        title="From a form to a decision."
        lede="Chakra turns a form, a workflow and its approvals into an application field teams and offices run."
        actions={<><Btn href="#builder">Try the builder</Btn><Btn href="/demo" line>Request a demo</Btn></>}
        visual={<AdHero />} />

      <section className="ad-build" id="builder" aria-labelledby="ad-build-h" data-sy-sheet="" data-sy-name="Try the builder">
        <div className="sy-wrap ad-build-head">
          <div className="pf-copy">
            <h2 id="ad-build-h" className="pf-h2">Build one on this page.</h2>
            <p className="pf-lede">Start from a template, change its fields and steps, and watch the form and the review queue follow.</p>
            <p className="ad-note">A preview of the builder, which is in build. It runs in your browser on sample data, and nothing you make is saved or sent.</p>
          </div>
          <div className="ad-build-art"><AdFarm /></div>
        </div>
        <div className="sy-wrap ad-build-frame"><BuilderBlock /></div>
      </section>

      <section className="pf-sec" id="today" aria-labelledby="ad-today-h" data-sy-sheet="" data-sy-name="Live today">
        <div className="sy-wrap pf-split is-flip">
          <div className="pf-copy">
            <h2 id="ad-today-h" className="pf-h2">Live today, and in build.</h2>
            <p className="pf-lede">The builder is in build. What it assembles already works in the product, as fixed templates.</p>
            <PartList parts={PARTS} label="What is live in Chakra today, and what is in build" />
            <Go href="/platforms/chakra">All of Chakra</Go>
          </div>
          <div className="pf-art"><AdOffice card={<StatusKey parts={PARTS} />} /></div>
        </div>
      </section>

      <FxCta title="Bring us one workflow." lede="Start with one programme and the forms your teams already fill in.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/platforms/chakra" line>See Chakra</Btn>
      </FxCta>
    </FxPage>
  );
}
