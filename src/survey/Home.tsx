/* ════════════════════════════════════════════════════════════════════
   The Junewell homepage: "Making complex systems work together."

   One illustrative ward, painted once (scripts/survey-art) and read all
   the way down the page: the world, then the four platforms that work on
   it. Sangam connects, Drishti discovers, Chakra executes, and Kaju
   brings intelligence across all three. Shown only when next.config.mjs says "survey"; the other
   homepages are untouched and come back with one value.
   ════════════════════════════════════════════════════════════════════ */

import { PageView } from "@/components/analytics/PageView";
import { Closing } from "./Closing";
import { DataSheet } from "./DataSheet";
import { SV_FONTS } from "./fonts";
import { Fragments } from "./Fragments";
import { EcoHero } from "./EcoHero";
import { Intelligence } from "./Intelligence";
import { KajuSheet } from "./KajuSheet";
import { ReviewSheet } from "./ReviewSheet";
import { Solutions } from "./Solutions";
import { Stack } from "./Stack";
import { StageSheet } from "./StageSheet";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import { Thesis } from "./Thesis";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · Making complex systems work together",
  description: "Junewell connects data, operations and artificial intelligence for institutions. Four platforms on one foundation: Sangam for data, Drishti for geospatial intelligence, Chakra for procurement and operations, and Kaju for AI.",
};

export default function SurveyHome() {
  return (
    <div className={`sy sy-home ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <EcoHero />
        <Thesis />
        <Fragments />
        <Stack />
        <DataSheet />
        <Intelligence />
        <ReviewSheet />
        <KajuSheet />
        <Solutions />
        <StageSheet />
        <Closing />
      </main>
      <SurveyFooter />
    </div>
  );
}
