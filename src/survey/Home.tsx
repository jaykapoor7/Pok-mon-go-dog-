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
import { ExplorerBlock } from "./ExplorerSection";
import { SV_FONTS } from "./fonts";
import { Btn, FxCta, FxSec, Go } from "./fx/parts";
import { AppSwitch } from "./AppSwitch";
import { CityStory, Hero } from "./Hero";
import { Field } from "./home/Field";
import { Stack } from "./Stack";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · Make the world\u2019s data work",
  description: "Junewell builds infrastructure to connect real-world data, uncover intelligence and turn it into institutional action, starting with animal and public health. Four platforms on one foundation: Sangam for data, Drishti for spatial intelligence, Chakra for operations, and Kaju for AI.",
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
          <p className="fx-eyebrow">Four platforms</p>
          <h2 id="sy-city-h" className="fx-h2">One world. Four ways to understand it.</h2>
          <p className="sy-shown"><i aria-hidden />Shown here: animal health, our first deployment</p>
        </div>
        <CityStory />
        <Stack />

        {/* 3. explore the capabilities */}
        <FxSec name="Explore" eyebrow="Capabilities" title="Bring your own data. See what it knows."
          lede="Switch datasets, filter by place and time, build a cohort. Or read your own spreadsheet, here in your browser."
          more={<Go href="/capabilities/data-exploration">Data exploration</Go>}>
          <ExplorerBlock />
        </FxSec>

        {/* 4. applied intelligence: placed when the chapter lands */}

        {/* 5. our work */}
        <Field />

        {/* 6. industries */}
        <AppSwitch />

        {/* 7. work with Junewell */}
        <FxCta title="Work with Junewell." lede="Run a programme, bring a dataset or contribute a model. The institution that records data owns it.">
          <Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn>
        </FxCta>
      </main>
      <SurveyFooter />
    </div>
  );
}
