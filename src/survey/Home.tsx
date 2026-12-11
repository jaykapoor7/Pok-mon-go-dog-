/* ════════════════════════════════════════════════════════════════════
   The Junewell homepage, in seven sections (docs/HOMEPAGE-STORYBOARD.md):
   1. Hero: a better understanding of life.
   2. The problem: the living world is connected; its data isn't.
   3. Our infrastructure: one painted ward read by four platforms.
   4. Our data and scientific advantage.
   5. Applied intelligence: questions we're working to answer.
   6. Our work and partners.
   7. Work with us.
   Shown only when next.config.mjs says "survey".
   ════════════════════════════════════════════════════════════════════ */

import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "./fonts";
import { CityStory } from "./Hero";
import { Advantage } from "./home/Advantage";
import { Field } from "./home/Field";
import { Pathways } from "./home/Pathways";
import { Converge } from "./home/Converge";
import { Opening } from "./home/Opening";
import { Questions } from "./home/Questions";
import { Stack } from "./Stack";
import { SurveyFooter } from "./SurveyFooter";
import { SurveyNav } from "./SurveyNav";
import "./survey.css";
import "./home.css";

export const metadata = {
  title: "Junewell · A better understanding of life",
  description: "Data and intelligence infrastructure for animal welfare, scientific research and public health. Four platforms, Sangam, Drishti, Chakra and Kaju, share one data model.",
};

export default function SurveyHome() {
  return (
    <div className={`sy sy-home fx ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Opening />
        <Converge />
        <CityStory />
        <Stack />
        <Advantage />
        <Questions />
        <Field />
        <Pathways />
      </main>
      <SurveyFooter />
    </div>
  );
}
