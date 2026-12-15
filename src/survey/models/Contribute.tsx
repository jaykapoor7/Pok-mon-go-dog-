/* /capabilities/applied-models/contribute: how a model is submitted.

   From docs/MODELS.md: one folder, the contract every model in the
   library follows, an evaluation that reproduces from a fixed seed, a
   review, then release. TypeScript models run today; the runner for
   Python and R is on the roadmap, and the page says so once. The
   model.json shown is a real model's own description, the two-sample
   abundance estimate's, without its code. */

import { MODELS, getModel } from "@/lib/models/registry";
import Link from "next/link";
import { Btn, Crop, FxPage, Go } from "../fx/parts";
import { Hero, Rows, Sec } from "../pages/cw";
import "./studio.css";

/** A real spec as the model.json a contributor would write: every field but validate and run. */
function modelJson() {
  const spec = getModel("abundance-capture-recapture")!;
  const { validate: _v, run: _r, ...rest } = spec;
  void _v; void _r;
  return JSON.stringify({ ...rest, runtime: { kind: "python", entry: "model.py" } }, null, 2);
}

const COUNT = ["No", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen"];

export function ContributePage() {
  const runs = MODELS.filter((m) => m.run).length;
  return (
    <FxPage id="contribute-model" pf="drishti">
      <Hero name="Contribute a model" eyebrow="Model library" title="Contributing a model"
        lede="A model is submitted as one folder: a specification, the code, pinned dependencies, a reproducible evaluation and a licence."
        actions={<><Btn href="/contact">Propose a model</Btn><Btn href="/capabilities/applied-models" line>Model library</Btn></>}
        art={<Crop art="lab" focus={[0.5, 0.48]} zoom={1.05} ratio="4 / 3" />} />

      <Sec name="Submission folder" id="folder" title="Submission folder"
        lede="The specification uses the same fields as every model in the library, so the Model Studio page and the agent's tool definition are generated from it."
        art={(
          <figure className="ctb-file">
            <figcaption className="ctb-file-bar"><b>model.json</b><span>The two-sample abundance model, written as a Python submission</span></figcaption>
            <pre className="ctb-json" tabIndex={0} aria-label="An example model.json"><code>{modelJson()}</code></pre>
          </figure>
        )}>
        <Rows items={[
          { name: "model.json", line: "The question, family, inputs, outputs, assumptions, limits, method, versions, contributor and licence." },
          { name: "model.py or model.R", line: "A run function that takes the declared inputs and returns the declared outputs." },
          { name: "requirements.txt or DESCRIPTION", line: "Every dependency with its version pinned." },
          { name: "evaluate.py or evaluate.R", line: "Reproduces every metric in model.json from a fixed seed." },
          { name: "LICENSE", line: "The licence the model is shared under." },
        ]} />
      </Sec>

      <Sec name="Review" id="review" title="Review before release" flip
        lede="A reviewer checks three things before a model joins the library."
        more={<Go href="/capabilities/applied-models">Models by capability</Go>}>
        <Rows cols={3} items={[
          { name: "The evaluation reproduces", line: "The reviewer runs the evaluation script and obtains the published numbers. Results from simulated data are labelled as simulated." },
          { name: "Assumptions and limits are stated", line: "They are shown on the model's page and returned with every result." },
          { name: "The model only computes", line: "It returns a result from its inputs and has no access to records. Any change to records goes through an operational workflow, where a reviewer approves it." },
        ]} />
      </Sec>

      <Sec name="Runtimes" id="status" title="Runtimes"
        lede={`${COUNT[runs] ?? runs} TypeScript models run in the library today, in the browser. Python and R models will run through a runner service that reuses the job queue of the photo-matching worker.`}
        more={<p className="mdl-avail">Availability by feature is on the <Link href="/roadmap">roadmap</Link>.</p>} />

      <section className="cw-sec mdl-end" data-sy-sheet="" data-sy-name="Propose a model" aria-labelledby="mdl-end-h">
        <div className="sy-wrap mdl-end-in">
          <div>
            <h2 id="mdl-end-h" className="fx-h2">Proposing a model</h2>
            <p className="fx-p">Send the question the model answers, its method and how it was evaluated. We will reply with what the submission needs.</p>
            <div className="sy-acts"><Btn href="/contact">Propose a model</Btn></div>
          </div>
        </div>
      </section>
    </FxPage>
  );
}
