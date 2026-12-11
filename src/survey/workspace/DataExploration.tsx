/* ════════════════════════════════════════════════════════════════════
   /capabilities/data-exploration

   A short page around one working thing: the workspace. The opening is
   the painted city with the sample's wards shaded on it; then the
   workspace itself, sitting on a painting; then a plain account of what
   is live in the product, what works only in this demo, and what is
   planned; then a way to talk to us.
   ════════════════════════════════════════════════════════════════════ */

import { ArrowDown } from "lucide-react";
import { Btn, Crop, FxCta, FxPage } from "../fx/parts";
import { Painting } from "../Painting";
import { DeHero } from "./hero";
import { WorkspaceBlock } from "./WorkspaceBlock";
import "./workspace.css";
import "./de.css";

type Item = [name: string, line: string];
const STATUS: { word: string; cls: string; means: string; items: Item[] }[] = [
  {
    word: "Live", cls: "is-live", means: "In the signed-in product today",
    items: [
      ["Maps and H3 areas", "Every record by place, in signed-in workspaces."],
      ["Spreadsheet imports", "Staged, with provenance. Animal registers today."],
      ["Exports", "PDF, Word, Excel, CSV, PowerPoint, GeoJSON and KML."],
      ["Governed sharing", "Data requests and extracts by role, every access recorded."],
    ],
  },
  {
    word: "In the demo", cls: "is-demo", means: "On this page, in your browser",
    items: [
      ["The seven steps", "Sample data or your own CSV, nothing uploaded."],
      ["Model runs", "Vaccination coverage and the intervention plan, on the rows."],
      ["Kaju's steps", "Fixed rules stand in for the model, every step shown."],
    ],
  },
  {
    word: "Planned", cls: "is-ahead", means: "Described in the roadmap, not built",
    items: [
      ["Projects", "Saved under your organisation's rules."],
      ["Entity definitions", "Stored types with identity rules, not code."],
      ["Dashboards", "Saved maps with their charts and filters."],
      ["Read-only SQL", "Over a project's datasets."],
      ["Connectors", "Postgres, BigQuery and Sheets, read-only."],
    ],
  },
];

export function DataExplorationPage() {
  return (
    <FxPage id="data-exploration">
      <section className="fx-hero de-hero" data-sy-sheet="1" data-sy-name="Data exploration" aria-labelledby="fx-h">
        <div className="sy-wrap fx-hero-in">
          <div className="fx-hero-copy">
            <h1 id="fx-h" className="fx-h1">Bring data. See it. Ask it.</h1>
            <p className="fx-lede">Open a dataset, say what it describes, map it, run a model and ask Kaju. All in your browser.</p>
            <div className="sy-acts">
              <a className="sy-btn is-ink" href="#workspace">Open the workspace<ArrowDown size={16} aria-hidden /></a>
              <Btn href="/demo" line>Request a demo</Btn>
            </div>
          </div>
          <div className="fx-hero-visual"><DeHero /></div>
        </div>
      </section>

      <section className="de-ws" id="workspace" aria-labelledby="de-ws-h" data-sy-sheet="" data-sy-name="Workspace">
        <div className="sy-wrap de-ws-head">
          <h2 id="de-ws-h" className="fx-h2">One workspace, from file to dashboard.</h2>
          <p className="fx-p">Each step runs here, on sample data or your own CSV. Nothing is uploaded or saved.</p>
        </div>
        <div className="de-ws-stage">
          <div className="de-ws-art fx-wash is-wide" aria-hidden><Painting name="ward" sizes="(max-width: 900px) 200vw, 100vw" scale={false} /></div>
          <div className="sy-wrap de-ws-frame"><WorkspaceBlock /></div>
        </div>
      </section>

      <section className="fx-sec de-st" aria-labelledby="de-st-h" data-sy-sheet="" data-sy-name="What works today">
        <div className="sy-wrap de-st-in">
          <div className="de-st-k">
            <h2 id="de-st-h" className="fx-h2">What works today.</h2>
            <p className="fx-p">The demo runs in your browser. Here is what the signed-in product does now, and what comes next.</p>
            <Crop art="office" focus={[0.5, 0.52]} zoom={1.35} ratio="4 / 3" className="de-st-art" />
          </div>
          <div className="de-st-cols">
            {STATUS.map((g) => (
              <div key={g.word} className="de-st-col">
                <p className="de-st-h"><span className={`sy-st ${g.cls}`}>{g.word}</span><span>{g.means}</span></p>
                <dl>{g.items.map(([n, l]) => <div key={n}><dt>{n}</dt><dd>{l}</dd></div>)}</dl>
              </div>
            ))}
          </div>
        </div>
      </section>

      <FxCta title="Bring a dataset and a question." lede="Tell us what you record and the decision it should support. We will say plainly what is live.">
        <Btn href="/demo">Request a demo</Btn>
        <Btn href="/capabilities/applied-models" line>See the model library</Btn>
      </FxCta>
    </FxPage>
  );
}
