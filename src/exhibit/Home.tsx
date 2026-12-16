/* The Junewell homepage. One real place, recorded six ways, carries the story
   of what Junewell does (Story). Then the product, the applications, the
   first deployment and a way in. */

import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "@/survey/fonts";
import { SurveyNav } from "@/survey/SurveyNav";
import { SurveyFooter } from "@/survey/SurveyFooter";
import { Story } from "./Story";
import { Product } from "./Product";
import { Places } from "./Places";
import { Evidence, Close } from "./Chapters";
import "@/survey/survey.css";
import "@/survey/pages/op.css";
import "./home.css";

export const metadata = {
  title: "Junewell · A better understanding of life",
  description: "Data and intelligence infrastructure for animal health, livestock and agriculture, animal welfare and public health: connecting records, scientific models and institutional action.",
};

export default function ExhibitHome() {
  return (
    <div className={`sy ex ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav />
      <main id="sy-main">
        <Story />
        <Product />
        <Places />
        <Evidence />
        <Close />
      </main>
      <SurveyFooter />
    </div>
  );
}
