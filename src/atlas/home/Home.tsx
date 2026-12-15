/* The Junewell homepage: a living scientific atlas. One real landscape,
   read from the ground up to coordinated action (Story), then the same
   system at work in other landscapes, the evidence behind it, who it is
   for, and a way in. Shown when next.config.mjs says "survey". */

import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "@/survey/fonts";
import { SurveyNav } from "@/survey/SurveyNav";
import { SurveyFooter } from "@/survey/SurveyFooter";
import { Story } from "./Story";
import { Applications } from "./Applications";
import { Closing, Evidence, Institutions } from "./Chapters";
import "@/survey/survey.css";
import "@/survey/pages/op.css";
import "./story.css";
import "./chapters.css";

export const metadata = {
  title: "Junewell · A better understanding of life",
  description: "Data and intelligence infrastructure for animal health, agriculture and public health: connecting observations, scientific models and institutional action.",
};

export default function AtlasHome() {
  return (
    <div className={`sy at ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Story />
        <Applications />
        <Evidence />
        <Institutions />
        <Closing />
      </main>
      <SurveyFooter />
    </div>
  );
}
