/* /capabilities/applied-models/contribute: how a scientist brings a model.

   From docs/MODELS.md, plainly: one folder, the same contract every
   model in the library follows, an evaluation that reproduces from a
   fixed seed, a review, then release. The runner that will run Python
   and R models is planned, and the page says so before anything else.
   The model.json shown is a real model's own description, the
   population estimate's, without its code. */

import { MODELS, getModel } from "@/lib/models/registry";
import { Btn, Crop, FxCta, FxPage, Go } from "../fx/parts";
import { Hero, Rows, Sec } from "../pages/cw";
import "./studio.css";

/** A real spec as the model.json a contributor would write: every field but validate, run and the sample input's code. */
function modelJson() {
  const spec = getModel("population-mark-resight")!;
  const { validate: _v, run: _r, ...rest } = spec;
  void _v; void _r;
  return JSON.stringify({ ...rest, runtime: { kind: "python", entry: "model.py" } }, null, 2);
}

export function ContributePage() {
  return (
    <FxPage id="contribute-model" pf="drishti">
      <Hero name="Contribute a model" eyebrow="Applied models" title="Contribute a model."
        lede="Bring a Python or R model with its evaluation. The runner that will run it is planned."
        actions={<><Btn href="/contact">Propose a model</Btn><Btn href="/capabilities/applied-models" line>The Model Library</Btn></>}
        art={<div className="ctb-art"><Crop art="lab" focus={[0.5, 0.48]} zoom={1.05} ratio="4 / 3"><span className="sy-st is-ahead ctb-tag">Runner planned</span></Crop></div>} />

      <Sec name="What you send" id="folder" eyebrow="What you send" title="One folder."
        lede="Everything the library needs to run, check and explain your model, in one place."
        art={(
          <figure className="ctb-file">
            <figcaption className="ctb-file-bar"><b>model.json</b><span>The population estimate&apos;s own description, as a contributor would write it</span></figcaption>
            <pre className="ctb-json" tabIndex={0} aria-label="An example model.json"><code>{modelJson()}</code></pre>
          </figure>
        )}>
        <Rows items={[
          { name: "model.json", line: "The question, inputs, outputs, assumptions, limits, method, versions, contributor and licence." },
          { name: "model.py or model.R", line: "A run function that takes the inputs and returns the outputs. Nothing else." },
          { name: "requirements.txt or DESCRIPTION", line: "Every dependency, with its version pinned." },
          { name: "evaluate.py or evaluate.R", line: "Reproduces every metric in model.json from a fixed seed." },
          { name: "LICENSE", line: "The licence your model is shared under." },
        ]} />
      </Sec>

      <Sec name="Review" id="review" eyebrow="Before release" title="Reviewed before release." flip
        lede="A model joins the library only when three things hold."
        art={<Crop art="office" focus={[0.5, 0.5]} zoom={1.08} ratio="4 / 3" />}>
        <Rows items={[
          { name: "The evaluation reproduces", line: "We run your evaluation and get your numbers. Simulation is labelled as simulation." },
          { name: "Assumptions and limits are stated", line: "In plain words, shown beside every result the model gives." },
          { name: "It cannot act on records", line: "A model computes and proposes. A person decides what happens next." },
        ]} />
      </Sec>

      <Sec name="Where it stands" id="status" eyebrow="Where it stands" title="What runs today."
        lede="TypeScript models run today. Python and R models wait for the runner."
        more={<Go href="/capabilities/applied-models">See every model and its stage</Go>}>
        <Rows cols={3} items={[
          { name: "TypeScript models", line: `${["None", "One", "Two", "Three", "Four", "Five", "Six"][MODELS.filter((m) => m.run).length] ?? MODELS.filter((m) => m.run).length} run in the library today, in the browser, on sample data.`, tag: <span className="sy-st is-demo">In the demo</span> },
          { name: "The Python and R runner", line: "One runner built on the AnimalID worker's job queue.", tag: <span className="sy-st is-ahead">Planned</span> },
          { name: "Outside contributions", line: "Submission, shared evaluation, reviewer sign-off, release.", tag: <span className="sy-st is-ahead">Planned</span> },
        ]} />
      </Sec>

      <FxCta title="Have a model in mind?" lede="Tell us the question it answers and how it was evaluated. We will tell you what it needs.">
        <Btn href="/contact">Propose a model</Btn>
      </FxCta>
    </FxPage>
  );
}
