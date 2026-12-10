/* /vision: where the infrastructure goes, said briefly. One painting of
   the connected world with the applications placed on it, each with its
   honest stage (vs-world.tsx), then the invitation. How the company
   began and where it stands are on /our-story; how it is built is on
   /platform. This page does not repeat them. */

import { Btn, FxCta, FxPage } from "../fx/parts";
import { VsWorld } from "./vs-world";
import "./vs.css";

export function VisionPage() {
  return (
    <FxPage id="vision">
      <div className="cw-page">
        <VsWorld />
        <FxCta title="Build it with us." lede="If you hold real-world data that should be doing more, tell us where it is kept today.">
          <Btn href="/contact">Work with us</Btn><Btn href="/our-work" line>See our work</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}
