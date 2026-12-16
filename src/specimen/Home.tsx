/* The Junewell homepage, six chapters. 01 to 03 share one world (Collection):
   the collection of animals, one animal followed from observation to action,
   and the same infrastructure applied to six kinds of animal. Then the
   product, the evidence from the first application, and a way in. */

import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "@/survey/fonts";
import { SurveyNav } from "@/survey/SurveyNav";
import { SurveyFooter } from "@/survey/SurveyFooter";
import { Collection } from "./Collection";
import { Product } from "./Product";
import { Close, Evidence } from "./Chapters";
import "@/survey/survey.css";
import "@/survey/pages/op.css";
import "./home.css";

export const metadata = {
  title: "Junewell · A better understanding of life",
  description: "Data and intelligence infrastructure for animal health, agriculture and public health: connecting observations, scientific models and institutional action.",
};

export default function SpecimenHome() {
  return (
    <div className={`sy sx ${SV_FONTS}`}>
      <PageView name="landing_view" />
      <SurveyNav night />
      <main id="sy-main">
        <Collection />
        <Product />
        <Evidence />
        <Close />
      </main>
      <SurveyFooter />
    </div>
  );
}
