/* ════════════════════════════════════════════════════════════════════
   The survey homepage: "The ground truth for animal and public health."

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
import { Hero } from "./Hero";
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
  title: "StrayPaw · The ground truth for animal and public health",
  description: "Data and intelligence infrastructure for animal and public health. Four platforms on one foundation: Sangam for data, Drishti for spatial and scientific intelligence, Chakra for institutional operations, and Kaju for AI.",
};

export default function SurveyHome() {
  return (
    <div className={`sy sy-home ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Hero />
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
