/* ════════════════════════════════════════════════════════════════════
   The Junewell homepage, in six sections (docs/HOMEPAGE-STORYBOARD.md):
   1. Company identity: the painted world, full screen (Opening).
   2. The scientific problem: the camera flies into the painting, down to
      a cell, back out to a herd, a region and a live map (Opening), and
      the scattered records tie into one (Converge).
   3. Our platforms: the painted ward read four ways, then pulled apart
      into its four layers (CityStory, Stack).
   4. From data to discovery: records, models and the workspace (Discovery).
   5. Our work: canine health, the first applied use case (Field).
   6. Work with us (Pathways).
   Shown only when next.config.mjs says "survey".
   ════════════════════════════════════════════════════════════════════ */

import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "./fonts";
import { CityStory } from "./Hero";
import { Discovery } from "./home/Discovery";
import { Field } from "./home/Field";
import { Pathways } from "./home/Pathways";
import { Converge } from "./home/Converge";
import { Opening } from "./home/Opening";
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
        <Discovery />
        <Field />
        <Pathways />
      </main>
      <SurveyFooter />
    </div>
  );
}
