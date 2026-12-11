/* /platforms/drishti. Spatial and scientific intelligence.

   Opens on a sample dataset drawn with the explorer's own map and
   series, then states what Drishti does capability by capability, as the
   audit in docs/PLATFORM-ROADMAP.md records it, and shows one example
   from the first deployment: vaccination coverage by area. */

import { DrToday } from "./dr-scenes";
import { PfPage } from "./pf-page";
import { DrWindow } from "./pf-ui";
import "./drishti.css";

export function DrishtiPage() {
  return (
    <PfPage pf="drishti" title="Spatial and scientific intelligence"
      lede="Drishti presents the records Sangam holds as maps, time series and model results, and every figure opens the records it was computed from."
      visual={<DrWindow />}
      does={{ title: "What Drishti does", lede: "Analysis runs on governed records, so a map or a model result respects the same permissions as the rows beneath it." }}
      caps={[
        { name: "Map layers", line: "Located records are drawn on MapLibre maps and aggregated to H3 hexagons at resolution 8 with PostGIS. A workspace map carries three layers that can be switched on and off." },
        { name: "Dashboards", line: "Programme dashboards report counts by area and period for the record types an organisation keeps, and saved list views hold a filter for reuse." },
        { name: "Charts and time series", line: "Monthly series are computed for dated records, and an automation flags a month that departs sharply from the months before it.", href: "/capabilities/data-exploration", go: "Chart a CSV of your own" },
        { name: "Cohorts", line: "Records are grouped into cohorts by place, period and category, and an analysis can be scoped to one spatial area." },
        { name: "Model library", line: "Four versioned models run on tabular inputs: a mark-resight population estimate, vaccination coverage with a Wilson interval, an intervention plan and re-identification by traits. Each publishes its assumptions, limits and evaluation.", href: "/capabilities/applied-models", go: "Applied models" },
        { name: "Spatial services", line: "Area summaries and map embeds are served from spatial endpoints, and public views round every location to its area." },
      ]}
      ahead="On the roadmap: a layer editor for any dataset, saved dashboards, read-only SQL over a project's datasets, and model runs stored inside a workspace."
      example={{ title: "Vaccination coverage by area",
        lede: "Coverage is counted from the animals on record in each area, month by month. An area that no team has surveyed carries no figure, so a gap in the survey is visible on the map.",
        art: <DrToday /> }}
      cta={{ title: "See Drishti on your own records", lede: "A demo starts from one programme and the records it already makes.", second: ["Explore a dataset", "/capabilities/data-exploration"] }} />
  );
}
