import { SV_FONTS } from "@/survey/fonts";
import { SurveyNav } from "@/survey/SurveyNav";
import { Weave } from "@/survey/home/Weave";
import { ZoomOut } from "@/survey/home/ZoomOut";
import "@/survey/survey.css";
import "@/survey/home.css";

export default function Page() {
  return (
    <div className={`sy sy-home fx ${SV_FONTS}`}>
      <SurveyNav />
      <main id="sy-main">
        <div style={{ height: "60vh" }} />
        <Weave />
        <ZoomOut />
        <div style={{ height: "100vh" }} />
      </main>
    </div>
  );
}
