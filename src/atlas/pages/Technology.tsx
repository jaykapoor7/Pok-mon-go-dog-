/* /technology: the system, explained by what it does. Four capabilities
   of one system, each with what is in use and what is being built. The
   lists follow docs/PLATFORM-ROADMAP.md, section 3. */

import Link from "next/link";
import { PageView } from "@/components/analytics/PageView";
import { SV_FONTS } from "@/survey/fonts";
import { SurveyNav } from "@/survey/SurveyNav";
import { SurveyFooter } from "@/survey/SurveyFooter";
import { LOOP } from "../home/copy";
import "@/survey/survey.css";
import "../home/story.css";
import "../home/chapters.css";
import "./pages.css";

type Cap = { id: string; title: string; body: string; inUse: string[]; building: string[]; more?: { href: string; label: string } };

const CAPS: Cap[] = [
  {
    id: "architecture", title: "Data and intelligence architecture",
    body: "Every record keeps its source, its place and who may see it. Animals, encounters, cases, interventions and places are typed and linked over time.",
    inUse: [
      "Imports from spreadsheets and partner registers, every row traced to its batch",
      "Typed, linked records for animals, places, cases and interventions",
      "Permissions enforced in the database on every read and write",
      "An audit log of every change, by whom and when",
      "Exports to PDF, spreadsheets, CSV, GeoJSON and KML",
    ],
    building: [
      "Connections to databases and warehouses, refreshed on a schedule",
      "Entity types each institution defines, including herds and flocks",
      "Lineage shown for every derived dataset and model run",
    ],
    more: { href: "/data-governance", label: "Data governance" },
  },
  {
    id: "science", title: "Scientific intelligence",
    body: "Spatial analysis, epidemiological and statistical models, each published with its method, its assumptions and how it was evaluated.",
    inUse: [
      "Maps on PostGIS, with H3 cells as analysis areas",
      "A model library: hotspots, density, population estimation, clustering, forecasting and facility location",
      "Re-identification of individual animals from photographs, evaluated on simulated data",
      "A data explorer that maps, queries and models a file in the browser",
    ],
    building: [
      "Map layers from any dataset, styled and filtered",
      "Read-only SQL over a project's datasets",
      "Cohorts over entities and time",
    ],
    more: { href: "/capabilities/applied-models", label: "The model library" },
  },
  {
    id: "operations", title: "Operational infrastructure",
    body: "Programmes run through the same records: plans, field teams, approvals and verification. What was done is recorded where it was decided.",
    inUse: [
      "Field capture that works offline, with encrypted sync that never duplicates",
      "Tasks, handoffs, work zones and automations",
      "Verification packages with a decision on every claim and a named sign-off",
      "Reports generated from recorded work",
    ],
    building: [
      "Forms and workflows each institution configures",
      "Verification for programmes beyond animal birth control",
    ],
    more: { href: "/for-governments", label: "Government programmes" },
  },
  {
    id: "ai", title: "Integrated AI",
    body: "An agent that works through the same data, models and permissions as the person using it. It shows its evidence and asks before it acts.",
    inUse: [
      "32 tools over records, maps and documents",
      "Permission levels, with confirmation and read-back before any change",
      "An action log and an approvals queue",
      "Model providers off unless authorised, with spend limits",
    ],
    building: [
      "Models from the library available to the agent",
      "Search over an organisation's own documents",
      "Evaluation sets for each tool",
    ],
  },
];

export function TechnologyPage() {
  return (
    <div className={`sy at ${SV_FONTS}`}>
      <PageView name="landing_view" props={{ page: "technology" }} />
      <SurveyNav />
      <main id="sy-main" className="at-page">
        <header className="at-wrap at-page-head">
          <h1>One system, from observation to action.</h1>
          <p>Junewell connects the records institutions keep about animals, places and events, applies scientific models to them, and turns what they show into coordinated work.</p>
        </header>
        <figure className="at-page-band">
          <picture>
            <source media="(max-width: 759px)" srcSet="/atlas/hero/close-phone.avif" type="image/avif" />
            <source srcSet="/atlas/hero/close-desktop.avif" type="image/avif" />
            <img src="/atlas/hero/close-desktop.webp" alt="The Nilgiris and the Bhavani plains in 3D: on the left as Sentinel-2 imagery, on the right as terrain, contours, rivers and roads." />
          </picture>
          <figcaption className="at-wrap">The same ground read two ways: as it looks, and as data. Nilgiris, Tamil Nadu. Sentinel-2, OpenStreetMap, AWS Terrain Tiles.</figcaption>
        </figure>

        <section className="at-wrap at-page-loop" aria-labelledby="loop-h">
          <h2 id="loop-h">Six steps, one loop.</h2>
          <ol className="at-method">
            {LOOP.steps.map(([t, d]) => (<li key={t}><b>{t}</b><span>{d}</span></li>))}
          </ol>
        </section>

        {CAPS.map((c) => (
          <section key={c.id} id={c.id} className="at-cap" aria-labelledby={`${c.id}-h`}>
            <div className="at-wrap at-cap-in">
              <div>
                <h2 id={`${c.id}-h`}>{c.title}</h2>
                <p>{c.body}</p>
                {c.more && <Link className="at-link" href={c.more.href}>{c.more.label}</Link>}
              </div>
              <div className="at-cap-lists">
                <div><h3>In use</h3><ul>{c.inUse.map((x) => <li key={x}>{x}</li>)}</ul></div>
                <div><h3>Being built</h3><ul>{c.building.map((x) => <li key={x}>{x}</li>)}</ul></div>
              </div>
            </div>
          </section>
        ))}

        <section className="at-wrap at-page-note" aria-labelledby="first-h">
          <h2 id="first-h">Shaped by its first application.</h2>
          <p>The data model was built first for individual dogs, their care and their places. Herds, flocks and other population units are being added beside those structures, without changing the records institutions already keep.</p>
          <div className="at-acts">
            <Link className="at-btn" href="/studio">Open the data explorer</Link>
            <Link className="at-btn is-quiet" href="/contact">Work with us</Link>
          </div>
        </section>
      </main>
      <SurveyFooter />
    </div>
  );
}
