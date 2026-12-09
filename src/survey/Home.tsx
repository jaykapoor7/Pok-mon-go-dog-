/* ════════════════════════════════════════════════════════════════════
   The Junewell homepage: "Making complex systems work together."

   The painted ward, read five ways, opens the page. Under it: who works
   with Junewell today, the four platforms as four painted doors, the
   problem (data that exists but does not connect), the platforms as one
   stack lifted off the street, then each platform shown working, where
   it is used, the terms on which an institution's data is held, and one
   thing to do next. Shown only when next.config.mjs says "survey".
   ════════════════════════════════════════════════════════════════════ */

import { PageView } from "@/components/analytics/PageView";
import { fieldPartnerStrip } from "@/sp3/customers";
import { DataSheet } from "./DataSheet";
import { Collage, FieldSheet } from "./FieldSheet";
import { SV_FONTS } from "./fonts";
import { Fragments } from "./Fragments";
import { Btn, FxCta, FxDark, FxPlatforms, FxPoints, FxSec, FxTiles, Go } from "./fx/parts";
import { LayerMap } from "./fx/LayerMap";
import { Hero } from "./Hero";
import { KajuSheet } from "./KajuSheet";
import { SOLUTIONS } from "./platforms";
import { ReviewSheet } from "./ReviewSheet";
import { Stack } from "./Stack";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · Making complex systems work together",
  description: "Junewell is data and intelligence infrastructure for institutions. Four platforms on one foundation: Sangam for data, Drishti for spatial intelligence, Chakra for operations, and Kaju for AI.",
};

const FOCUS: Record<string, [number, number]> = { gov: [0.5, 0.52], health: [0.52, 0.5], animal: [0.42, 0.44], research: [0.5, 0.5], enterprise: [0.3, 0.4], ngo: [0.5, 0.5] };
const ART: Record<string, "office" | "hospital" | "centre" | "tank" | "banyan" | "plot" | "ward"> = { gov: "office", health: "hospital", animal: "centre", research: "tank", enterprise: "ward", ngo: "plot" };

export default function SurveyHome() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const uses = ["gov", "health", "animal", "research", "enterprise", "ngo"].map((k) => SOLUTIONS.find((s) => s.key === k)!);
  return (
    <div className={`sy sy-home fx ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Hero />

        <div className="fx-strip">
          <div className="sy-wrap fx-strip-in">
            <p className="fx-eyebrow">In the field with {partners.length} partner organisations across {cities} cities</p>
            <ul>{partners.map((p) => <li key={p.name}>{p.name}<small>{p.city}</small></li>)}</ul>
          </div>
        </div>

        <FxSec name="Four platforms" eyebrow="The platforms" title="Four platforms. One foundation."
          lede="Connect your data, see it clearly, run the work, and put AI on all of it. Each platform stands alone. Together they are one system."
          more={<Go href="/platform">How they fit together</Go>}>
          <FxPlatforms />
        </FxSec>

        <Fragments />
        <Stack />
        <DataSheet />

        <FxSec name="Drishti" tone="tint" eyebrow="Drishti · Spatial and scientific intelligence" title="Watch a programme reach a city."
          lede="Drishti reads the connected record by place and over time. Switch layers, play the months, and see where nobody has been yet."
          more={<Go href="/platforms/drishti">Explore Drishti</Go>}>
          <div className="sy-wrap fx-body" data-pf="drishti">
            <LayerMap />
            <FxPoints cols={4} items={[
              [<><small>01</small>Layers</>, "Animals, vaccination coverage and bite reports on one map. Switch each on or off."],
              [<><small>02</small>Change over time</>, "Play the months and watch a programme spread from street to street."],
              [<><small>03</small>Honest gaps</>, "Areas nobody has surveyed stay hatched. They are never drawn as zero."],
              [<><small>04</small>Down to the record</>, "Every count opens to the records behind it, each with its source."],
            ]} />
          </div>
        </FxSec>

        <FieldSheet />

        <ReviewSheet />
        <KajuSheet />

        <Collage />

        <FxSec name="Solutions" eyebrow="Solutions" title="Built for institutions that run the physical world."
          lede="Public programmes and animal health are where Junewell works today. The foundation underneath is general.">
          <FxTiles cols={3} ratio="16 / 10" items={uses.map((s) => ({ art: ART[s.key], focus: FOCUS[s.key], zoom: s.key === "enterprise" ? 2.4 : 1.5, title: s.name, line: s.line, href: s.href }))} />
        </FxSec>

        <FxDark name="Your data" eyebrow="Governance" title="Your data stays yours."
          lede="Junewell is infrastructure. The institution that records the data owns it, decides who sees it, and can take it with it."
          more={<Btn href="/data-governance" night line>Data governance and security</Btn>}>
          <FxPoints cols={3} items={[
            ["Access by role", "Every institution opens only what its role allows. Permissions are enforced in the database, not in the interface."],
            ["Every change kept", "Who recorded a value, from which source, and who changed it since. Nothing is overwritten silently."],
            ["AI under the same rules", "Kaju reads with the permissions of the person asking, and nothing changes until a person confirms."],
          ]} />
        </FxDark>

        <FxCta title="See it on your own operation." lede="A thirty-minute walkthrough, on your programme and your questions.">
          <Btn href="/demo">Request a demo</Btn><Btn href="/platform" line>Explore the platforms</Btn>
        </FxCta>
      </main>
      <SurveyFooter />
    </div>
  );
}
