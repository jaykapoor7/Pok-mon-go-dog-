/* /roadmap on the survey site. What we are building, in plain words and
   in order: now, next and later, and no dates beyond those three words.
   Read from docs/PLATFORM-ROADMAP.md, section 6, with the internals
   (table names, file paths, outside products) left out. The status words
   are the ones every platform page uses: now is In build, next and later
   are Planned. What already works is on each platform page. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Btn, FxCta, FxHero, FxPage, Go } from "../fx/parts";
import { StatusWord, type PartStatus } from "../platform/pf-arch";
import { RmHero } from "./rm-scene";
import "../platform/pf-shared.css";
import "../platform/pf-arch.css";
import "./roadmap.css";

type Item = { name: string; line: string; href?: string; go?: string };
type Horizon = { id: "now" | "next" | "later"; word: string; status: PartStatus; line: string; items: Item[] };

const MODELS = "/capabilities/applied-models";

const HORIZONS: Horizon[] = [
  {
    id: "now", word: "Now", status: "build", line: "Being built, starting with models on an organisation's own records.",
    items: [
      { name: "Models on your own records", line: "The coverage and population models run in Drishti on a workspace's own surveys and sightings, under the permissions it already has.", href: MODELS, go: "The models" },
      { name: "Every model run kept", line: "Each run stored with its inputs, results, model version, who ran it and when. Reviewed before it changes the database." },
      { name: "Models in Kaju's planner", line: "Kaju already runs the four models in conversation, as read-only tools. Its planner gets them after review." },
      { name: "A whole plan, approved once", line: "Kaju turns a plan into tasks a person confirms one by one. Next, a whole plan with a single approval." },
      { name: "Model tests on every change", line: "The model and record-structure tests run automatically before anything ships." },
    ],
  },
  {
    id: "next", word: "Next", status: "planned", line: "Making the platform general: your own data, your own maps and your own forms.",
    items: [
      { name: "Projects and datasets", line: "Datasets with columns you choose, kept beside the animal records and brought in through the same checked import." },
      { name: "Record types you define", line: "The kinds of record an organisation keeps, stored in the platform rather than in code, with actions on them." },
      { name: "Layers and saved dashboards", line: "Any dataset as a map layer, with charts and filters saved with the map.", href: "/capabilities/data-exploration", go: "Explore a dataset" },
      { name: "Read-only SQL", line: "Questions in SQL over a project's datasets, which can read and never change them." },
      { name: "Forms and workflows you design", line: "Chakra's builder in the product, with each organisation's forms stored as its own. The preview is in build.", href: "/capabilities/application-development", go: "Try the preview" },
      { name: "Models in Python and R", line: "One runner for models written in Python or R, under the same contract as the rest.", href: `${MODELS}/contribute`, go: "Model contribution" },
      { name: "Photo matching, calibrated", line: "Animal photo matching tested on confirmed matches before it is called anything but research." },
    ],
  },
  {
    id: "later", word: "Later", status: "planned", line: "Opening the record to other systems and other teams, with the riskiest change last.",
    items: [
      { name: "Warehouse connections", line: "Databases and warehouses connected read-only and refreshed on a schedule." },
      { name: "Outside models, reviewed", line: "Models from other teams, evaluated on a shared benchmark and signed off by a reviewer before release." },
      { name: "Search across your documents", line: "Kaju finding answers in an organisation's own documents, not only in its records." },
      { name: "A versioned public API", line: "Stable access for the systems that build on the record, with each version kept." },
      { name: "One model of an organisation", line: "The different kinds of organisation in the product brought into one. The riskiest change, so it comes last." },
    ],
  },
];

export function RoadmapPage() {
  const [now, next, later] = HORIZONS.map((h) => h.items.length);
  const starts = HORIZONS.map((_, i) => HORIZONS.slice(0, i).reduce((a, h) => a + h.items.length, 0));
  return (
    <FxPage id="roadmap">
      <FxHero name="Roadmap" eyebrow={<>Roadmap <span className="pf-eb">Product direction</span></>}
        title="Now, next and later."
        lede="What we are building, in the order we mean to build it. Order, not dates."
        actions={<><Btn href="#order">Read the roadmap</Btn><Btn href="/demo" line>Request a demo</Btn></>}
        visual={<RmHero now={now} next={next} later={later} />} />

      <section className="pf-sec rm-sec" id="order" aria-labelledby="rm-h" data-sy-sheet="" data-sy-name="In order">
        <div className="sy-wrap">
          <div className="pf-copy rm-head">
            <h2 id="rm-h" className="pf-h2">In the order we build.</h2>
            <p className="pf-lede">Three tests: it makes the platform general, it helps programmes running today, it risks little that works.</p>
          </div>
          <div className="rm-cols">
            {HORIZONS.map((h, hi) => (
              <section key={h.id} className={`rm-col is-${h.id}`} aria-labelledby={`rm-${h.id}`}>
                <header className="rm-col-h">
                  <h3 id={`rm-${h.id}`}>{h.word}</h3>
                  <StatusWord s={h.status} />
                </header>
                <p className="rm-col-l">{h.line}</p>
                <ol className="rm-items" start={starts[hi] + 1}>
                  {h.items.map((x, k) => (
                    <li key={x.name}>
                      <span className="rm-n" aria-hidden>{String(starts[hi] + k + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="rm-name">{x.name}</p>
                        <p className="rm-line">{x.line}{x.href ? <> <Link href={x.href} className="pf-parts-go">{x.go}<ArrowRight size={13} aria-hidden /></Link></> : null}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
          <p className="rm-foot">What works today is marked, part by part, on each platform page. <Go href="/platform">Platform architecture</Go></p>
        </div>
      </section>

      <FxCta title="Tell us what comes first." lede="Pilots change the order. Start with one programme and the work it needs.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Contact us</Btn>
      </FxCta>
    </FxPage>
  );
}
