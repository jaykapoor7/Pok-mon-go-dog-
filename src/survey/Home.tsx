/* ════════════════════════════════════════════════════════════════════
   The Junewell homepage, in seven chapters, each with its own job:
   1. Junewell: data and intelligence infrastructure (the connected world).
   2. Four platforms: one painted ward read four ways, then the stack.
   3. Explore the capabilities: the workspace, working, in the page.
   4. Applied intelligence: real models answer real questions.
   5. Our work: animal health, the first implementation, with its traction.
   6. Industries: the same infrastructure, and how far each has got.
   7. Work with Junewell.
   Shown only when next.config.mjs says "survey".
   ════════════════════════════════════════════════════════════════════ */

import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "./fonts";
import { Btn, FxCta } from "./fx/parts";
import { AppSwitch } from "./AppSwitch";
import { CityStory, Hero } from "./Hero";
import { Applied } from "./home/Applied";
import { Capabilities } from "./home/Capabilities";
import { Field } from "./home/Field";
import { Stack } from "./Stack";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · Data infrastructure for the real world",
  description: "Junewell connects fragmented datasets, applies scientific and computational models to them, and turns the results into the daily operations of institutions. Four platforms share one data model: Sangam, Drishti, Chakra and Kaju.",
};

export default function SurveyHome() {
  return (
    <div className={`sy sy-home fx ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        {/* 1. Junewell */}
        <Hero />

        {/* 2. four interconnected platforms */}
        <div className="sy-wrap sy-city-head">
          <h2 id="sy-city-h" className="fx-h2">Four platforms on one data model</h2>
          <p className="fx-p sy-city-lede">Each platform does one job and shares the same entities, identities and permissions. The example follows a single city ward from our first deployment, in animal health.</p>
        </div>
        <CityStory />
        <Stack />

        {/* 3. explore the capabilities */}
        <Capabilities />

        {/* 4. applied intelligence */}
        <Applied />

        {/* 5. our work */}
        <Field />

        {/* 6. industries */}
        <AppSwitch />

        {/* 7. work with Junewell */}
        <FxCta title="Start with your own data" lede="Open a dataset in the browser workspace, or talk to us about a deployment for your institution.">
          <Btn href="/studio">Try Junewell</Btn><Btn href="/demo" line>Request a demo</Btn>
        </FxCta>
      </main>
      <SurveyFooter />
    </div>
  );
}
