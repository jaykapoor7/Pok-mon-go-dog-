/* ════════════════════════════════════════════════════════════════════
   /capabilities/data-exploration

   A short page that introduces Junewell Studio, the workspace at /studio,
   by showing it at work: its map on a sample, a query run by its SQL
   engine, and a model from the library run on its example input. Every
   panel is the Studio's own code on sample data.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { ModelExample, SqlExample, StudioPreview } from "../studio/preview";
import "./de.css";

const STUDIO = "/studio";

export function DataExplorationPage() {
  return (
    <FxPage id="data-exploration" pf="drishti">
      <section className="fx-hero de-hero" data-sy-sheet="1" data-sy-name="Data exploration" aria-labelledby="fx-h">
        <div className="sy-wrap fx-hero-in">
          <div className="fx-hero-copy">
            <p className="fx-eyebrow">Data exploration</p>
            <h1 id="fx-h" className="fx-h1">Map, query and model your data</h1>
            <p className="fx-lede">Junewell Studio reads CSV files in the browser, draws them as map layers, runs SQL over them and applies models from the library.</p>
            <div className="sy-acts">
              <Btn href={STUDIO}>Open Try Junewell</Btn>
              <Btn href={`${STUDIO}?sample=service-requests`} line>Open a sample project</Btn>
            </div>
            <p className="de-fact">Files are read in the browser and projects are stored in its IndexedDB. They are not sent to a server.</p>
          </div>
          <div className="fx-hero-visual"><StudioPreview /></div>
        </div>
      </section>

      <section className="fx-sec de-sec" aria-labelledby="de-sql-h" data-sy-sheet="" data-sy-name="SQL">
        <div className="sy-wrap fx-split is-flip">
          <div className="fx-head">
            <h2 id="de-sql-h" className="fx-h2">SQL over your datasets</h2>
            <p className="fx-p">Each dataset in a project is a table. Queries are SELECT statements, executed in the page by AlaSQL, with joins, grouping and common table expressions. A result can be saved as a new dataset, drawn as a chart or pinned to a dashboard, where it runs again whenever the data changes.</p>
            <p className="fx-p">The query shown here ran in your browser when this section came into view. It counts the readings outside 2 to 8 °C at each site in a sample log of hourly refrigerator temperatures.</p>
          </div>
          <div className="fx-split-visual"><SqlExample /></div>
        </div>
      </section>

      <section className="fx-sec de-sec" aria-labelledby="de-model-h" data-sy-sheet="" data-sy-name="Models">
        <div className="sy-wrap fx-split">
          <div className="fx-head">
            <h2 id="de-model-h" className="fx-h2">Models, layers and dashboards</h2>
            <p className="fx-p">The Studio lists every model in the Model Library and builds each input form from the model&apos;s specification. An input is typed in, or mapped from a dataset: a column aggregate for a single value, rows for a table. Each run is stored with its model version and exact inputs.</p>
            <p className="fx-p">Any dataset with latitude and longitude columns becomes a map layer of points, a heat surface or H3 hexagonal bins, coloured by a category or a numeric field. Dashboards collect the map, charts, tables, figures and model results, and a project exports as one JSON file.</p>
            <div className="fx-more"><Go href="/capabilities/applied-models">Model library</Go></div>
          </div>
          <div className="fx-split-visual"><ModelExample /></div>
        </div>
      </section>

      <FxCta title="Open the Studio with your own CSV" lede={<>It accepts files up to 2 MB and keeps the first 5,000 rows of each. Availability by feature is on the <Link className="de-inline" href="/roadmap">roadmap</Link>.</>}>
        <Btn href={STUDIO}>Open Try Junewell</Btn>
        <Btn href="/demo" line>Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}
