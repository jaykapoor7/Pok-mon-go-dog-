/* /capabilities/applied-models: the Model Library.

   The opening painting carries three answers the library's models give
   about the painted city, run on their sample inputs (LibraryArt). Then
   every model in the library, grouped by how far it has got, each a
   hairline row that opens its Model Studio: the question it answers, its
   kind, where it runs, its stage and latest version. Then how a model
   works in Junewell, over the municipal office where decisions are made,
   and how a scientist brings a model of their own. Four models run today
   on this site; one runs only in signed-in workspaces; one is planned.
   The page says which is which. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { MODELS, getModel, runModel } from "@/lib/models/registry";
import type { PlanOut } from "@/lib/models/planning";
import { KIND_WORD, RUNTIME_WORD, STAGE_MEANS, STAGE_WORD, type ModelSpec, type Stage } from "@/lib/models/types";
import { Btn, Crop, FxCta, FxPage, Go } from "../fx/parts";
import { Hero, Rows, Sec } from "../pages/cw";
import { LibraryArt } from "./LibraryArt";
import { STAGE_CLASS, whereItRuns } from "./meta";
import "./studio.css";

const ORDER: Stage[] = ["in-use", "available", "research", "planned"];
const WORD = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine"];
const say = (n: number) => WORD[n] ?? String(n);

const runtimeOf = (m: ModelSpec) => (m.runtime.kind === "service" ? `${m.runtime.name} service` : RUNTIME_WORD[m.runtime.kind]);

function Library() {
  const runs = MODELS.filter((m) => m.run).length;
  const workspace = MODELS.filter((m) => !m.run && m.runtime.kind === "service").length;
  const planned = MODELS.filter((m) => m.stage === "planned").length;
  return (
    <section className="cw-sec mdl-lib" id="library" data-sy-sheet="" data-sy-name="The library" aria-labelledby="mdl-lib-h">
      <div className="sy-wrap">
        <div className="mdl-lib-head">
          <p className="fx-eyebrow">The library</p>
          <h2 id="mdl-lib-h" className="fx-h2">{say(MODELS.length)} models, each with a page.</h2>
          <p className="fx-p">
            {say(runs)} run today, here in your browser, on sample data or figures you type. {say(workspace)} runs only inside signed-in workspaces. {say(planned)} {planned === 1 ? "is" : "are"} planned and not built.
          </p>
        </div>
        {ORDER.map((stage) => {
          const ms = MODELS.filter((m) => m.stage === stage);
          if (!ms.length) return null;
          return (
            <div className="mdl-group" key={stage}>
              <h3 className="mdl-group-h"><span className={`sy-st ${STAGE_CLASS[stage]}`}>{STAGE_WORD[stage]}</span><span>{STAGE_MEANS[stage]}</span></h3>
              <ul className="mdl-rows">
                {ms.map((m) => {
                  const v = m.versions.at(-1);
                  return (
                    <li key={m.id}>
                      <Link href={`/capabilities/applied-models/${m.id}`} className="mdl-row">
                        <span className="mdl-name"><b>{m.name}</b><span>{m.question}</span></span>
                        <span className="mdl-facts">
                          <span><i>Kind</i>{KIND_WORD[m.kind]}</span>
                          <span><i>Runtime</i>{runtimeOf(m)}</span>
                          <span><i>Version</i>{v ? v.version : "None yet"}</span>
                        </span>
                        <span className="mdl-where">{whereItRuns(m)}</span>
                        <ArrowRight className="mdl-go" size={18} aria-hidden />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* how a model works here, on the painted municipal office, with the one card that shows it happening:
   the plan model's own answer on its sample input, as Kaju would return it */
function HowArt() {
  const spec = getModel("intervention-planning")!;
  const r = runModel(spec, spec.example);
  const art = <Crop art="office" focus={[0.52, 0.5]} zoom={1.1} ratio="4 / 3" />;
  if (!r.ok) return art;
  const o = r.output as PlanOut, t = o.tasks[0], n = o.rows.length;
  return (
    <div className="mdl-how-art">
      {art}
      <div className="sy-card mdl-flow" aria-hidden>
        <header><code>{spec.connects.kaju}</code><span className="sy-st is-demo">Sample data</span></header>
        <p><b>{t.area} first, {t.teamDays} team-days.</b> {o.reaching} of {n} wards reach {Math.round(o.target * 100)}% with this plan; {o.baseline.reaching} if the days were split by population.</p>
        <p className="mdl-flow-draft"><span>Draft for Chakra</span>{o.tasks.length} field tasks, waiting for a person to approve.</p>
      </div>
    </div>
  );
}

export function LibraryPage() {
  return (
    <FxPage id="applied-models" pf="drishti">
      <Hero name="Applied models" eyebrow="Applied models" title="Models that answer real questions."
        lede="Each answer comes with its uncertainty, assumptions, version and limits, so a person can decide."
        actions={<><Btn href="#library">See the models</Btn><Btn href="/capabilities/applied-models/contribute" line>Bring your own model</Btn></>}
        art={<LibraryArt />} className="mdl-hero" />

      <Library />

      <Sec name="How models work" id="how" eyebrow="How models work" title="Models compute. People decide."
        lede="A model reads figures and returns an answer with its interval. It never changes a record."
        art={<HowArt />} flip>
        <Rows items={[
          { name: "Inputs and assumptions in", line: "Each model states what it takes, what it assumes and where it stops.", tag: <span className="sy-st is-demo">In the demo</span> },
          { name: "A result with its interval out", line: "Every answer carries its interval, the model's version and the limits that apply.", tag: <span className="sy-st is-demo">In the demo</span> },
          { name: "Kaju can call it", line: "The four runnable models are read-only Kaju tools, where an organisation has Kaju switched on.", tag: <span className="sy-st is-live">Wired in the product</span> },
          { name: "Chakra can draft from it", line: "The intervention plan becomes draft field tasks. Each is saved only when a person confirms it.", tag: <span className="sy-st is-live">Wired in the product</span> },
          { name: "A person decides", line: "Nothing is sent, merged or changed until a person approves it." },
        ]} />
      </Sec>

      <Sec name="Bring your own model" id="contribute" eyebrow="Bring your own model" title="Bring your own model."
        lede="Scientists can bring a model in Python or R, with its evaluation. It joins the library after review."
        art={<Crop art="lab" focus={[0.5, 0.5]} zoom={1.1} ratio="4 / 3" />}
        more={<Go href="/capabilities/applied-models/contribute">How to contribute a model</Go>}>
        <Rows items={[
          { name: "One folder", line: "The model, its description, pinned dependencies, an evaluation and a licence." },
          { name: "The same contract", line: "Inputs, outputs, assumptions and limits, described like every model here." },
          { name: "A review before release", line: "The evaluation must reproduce, and the model must not act on records." },
          { name: "The Python and R runner", line: "Contributed models run through it once it is built.", tag: <span className="sy-st is-ahead">Planned</span> },
        ]} />
      </Sec>

      <FxCta title="Bring us a question." lede="Tell us the decision you need to make. We will say which model fits, or build one with you.">
        <Btn href="/contact">Talk to us</Btn><Btn href="/demo" line>Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}

