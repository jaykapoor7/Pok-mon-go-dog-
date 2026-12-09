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
import { Btn, FxCta, FxDark, FxPoints, FxSec, Go } from "./fx/parts";
import { LayerMap } from "./fx/LayerMap";
import { Flywheel, Applications } from "./Flywheel";
import { CityStory, Hero } from "./Hero";
import { KajuSheet } from "./KajuSheet";
import { ReviewSheet } from "./ReviewSheet";
import { Stack } from "./Stack";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · The intelligence infrastructure for a healthier world",
  description: "Junewell is a data and intelligence infrastructure company, starting with animal and public health. Four platforms on one foundation: Sangam for data, Drishti for spatial intelligence, Chakra for operations, and Kaju for AI.",
};

export default function SurveyHome() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <div className={`sy sy-home fx ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Hero />

        <div className="fx-strip">
          <div className="sy-wrap fx-strip-in">
            <p className="fx-eyebrow">In the field with {partners.length} partner organisations across {cities} cities</p>
          </div>
          {/* the same row twice, so the belt can run without a seam; the copy is hidden from screen readers */}
          <div className="sy-belt">
            <div className="sy-belt-run">
              {[0, 1].map((k) => (
                <ul key={k} aria-hidden={k === 1 || undefined}>
                  {partners.map((p) => (
                    <li key={p.name}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      {p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : null}
                      <span><b>{p.name}</b><small>{p.city}</small></span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </div>

        <CityStory />
        <Stack />
        <Flywheel />
        <Applications />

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
          <Btn href="/demo">Request a demo</Btn><Btn href="/platform" line>Explore the platform</Btn>
        </FxCta>
      </main>
      <SurveyFooter />
    </div>
  );
}
