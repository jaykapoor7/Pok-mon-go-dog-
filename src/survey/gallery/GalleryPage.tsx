/* /gallery. Interactive pieces that show what the infrastructure does
   across fields: datasets, maps, analyses and models, all computed in the
   page from the seeded sample datasets in samples.ts. */

import { Btn, FxPage } from "../fx/parts";
import { Gallery } from "./Gallery";
import { GalleryTeaser } from "./Teaser";
import "./gallery.css";

export function GalleryPage() {
  return (
    <FxPage id="gallery" pf="drishti">
      <Gallery />
      <div id="tz" className="sy-wrap" style={{ paddingBlock: 60 }}><GalleryTeaser /></div>
      <section className="gl-close" aria-labelledby="gl-close-h">
        <div className="sy-wrap gl-close-in">
          <h2 id="gl-close-h" className="fx-h2">Open any dataset in Try Junewell</h2>
          <p className="fx-lede">Each sample in the gallery opens in the workspace with its rows and schema. The models are documented in the model library with their methods, assumptions and limits.</p>
          <div className="sy-acts"><Btn href="/studio">Open Try Junewell</Btn><Btn href="/capabilities/applied-models" line>Model library</Btn></div>
        </div>
      </section>
    </FxPage>
  );
}
