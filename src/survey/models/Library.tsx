/* /capabilities/applied-models: the Model Library.

   The library is organised by capability family: spatial analysis,
   statistical estimation, clustering, forecasting, optimisation and
   identity matching. Each family shows one of its models' outputs on
   sample data, then its models as rows that open the Model Studio: the
   name, what the model computes, and its method. General models come
   first; models that apply one of them to animal health follow under
   their own label. Below the library, the contract every model
   implements, and how to contribute one. */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import { MODELS, getModel, kajuTool, modelsIn, runModel } from "@/lib/models/registry";
import { FAMILIES, FAMILY_WORD, type Family, type ModelSpec } from "@/lib/models/types";
import type { HotspotOut } from "@/lib/models/spatial";
import type { ProportionOut } from "@/lib/models/estimation";
import type { KmeansIn, KmeansOut } from "@/lib/models/clustering";
import type { ForecastIn, ForecastOut } from "@/lib/models/forecasting";
import type { LocateIn, LocateOut } from "@/lib/models/optimisation";
import type { ReidOut } from "@/lib/models/reid";
import { Btn, Crop, FxPage, Go } from "../fx/parts";
import { Hero, Rows, Sec } from "../pages/cw";
import { FacilityMap, ForecastChart, HotspotMap, KmeansView, ProportionRows } from "./charts";
import { ReidList } from "./outputs";
import { FAMILY_LINE, HERO_ART, whereItRuns } from "./meta";
import "./studio.css";

const WORD = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen", "twenty"];
const say = (n: number) => WORD[n] ?? String(n);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** One model's output on its own sample input, as the figure a family is introduced with. */
const SHOWN: Record<Family, string> = {
  spatial: "hotspot-getis-ord", estimation: "proportion-interval", clustering: "kmeans-silhouette",
  forecasting: "holt-winters", optimisation: "facility-location-p-median", identity: "reidentification-traits",
};
function figureFor(family: Family): { spec: ModelSpec; node: ReactNode } | null {
  const spec = getModel(SHOWN[family]);
  if (!spec?.run) return null;
  const r = runModel(spec, spec.example);
  if (!r.ok) return null;
  const o = r.output, i = spec.example;
  const node =
    family === "spatial" ? <HotspotMap o={o as HotspotOut} compact />
    : family === "estimation" ? <ProportionRows o={o as ProportionOut} compact />
    : family === "clustering" ? <KmeansView o={o as KmeansOut} points={(i as KmeansIn).points} compact />
    : family === "forecasting" ? <ForecastChart o={o as ForecastOut} series={(i as ForecastIn).series} compact />
    : family === "optimisation" ? <FacilityMap o={o as LocateOut} demand={(i as LocateIn).demand} compact />
    : <ReidList o={o as ReidOut} compact limit={3} />;
  return { spec, node };
}

function ModelRow({ m }: { m: ModelSpec }) {
  return (
    <li>
      <Link href={`/capabilities/applied-models/${m.id}`} className="mdl-row">
        <span className="mdl-name"><b>{m.name}</b><span>{m.summary}</span></span>
        <span className="mdl-method"><i>Method</i>{m.method.name}</span>
        {m.run ? null : <span className="mdl-where">{whereItRuns(m)}</span>}
        <ArrowRight className="mdl-go" size={18} aria-hidden />
      </Link>
    </li>
  );
}

function FamilyBlock({ family }: { family: Family }) {
  const all = modelsIn(family);
  const general = all.filter((m) => !m.appliedIn), applied = all.filter((m) => m.appliedIn);
  const fig = figureFor(family);
  const hid = `mdl-fam-${family}`;
  return (
    <section className="mdl-fam" id={family} aria-labelledby={hid}>
      <div className="mdl-fam-head">
        <h3 id={hid} className="mdl-fam-h">{FAMILY_WORD[family]}</h3>
        <p className="mdl-fam-p">{FAMILY_LINE[family]}</p>
        {fig ? (
          <div className="mdl-fig">
            {fig.node}
            <p className="mdl-fig-cap">{fig.spec.name}, version {fig.spec.versions.at(-1)?.version}</p>
          </div>
        ) : null}
      </div>
      <div className="mdl-fam-rows">
        {general.length ? <ul className="mdl-rows">{general.map((m) => <ModelRow key={m.id} m={m} />)}</ul> : null}
        {applied.length ? (
          <>
            <p className="mdl-applied">Applied in animal health</p>
            <ul className="mdl-rows">{applied.map((m) => <ModelRow key={m.id} m={m} />)}</ul>
          </>
        ) : null}
      </div>
    </section>
  );
}

function Library() {
  const runs = MODELS.filter((m) => m.run).length;
  return (
    <section className="cw-sec mdl-lib" id="library" data-sy-sheet="" data-sy-name="Models by family" aria-labelledby="mdl-lib-h">
      <div className="sy-wrap">
        <div className="mdl-lib-head">
          <h2 id="mdl-lib-h" className="fx-h2">Models by capability</h2>
          <p className="fx-p">
            Each model has a page with a form, a run button and its documentation. {cap(say(runs))} of the {say(MODELS.length)} are TypeScript functions that execute in the browser.
            The figures beside each family are outputs of the named model. <span className="sy-st is-demo mdl-sample">Sample data</span>
          </p>
          <nav className="mdl-jump" aria-label="Capability families">
            {FAMILIES.map((f) => <a key={f} href={`#${f}`}>{FAMILY_WORD[f]}<span>{modelsIn(f).length}</span></a>)}
          </nav>
        </div>
        {FAMILIES.map((f) => <FamilyBlock key={f} family={f} />)}
        <p className="mdl-avail">Availability by feature is on the <Link href="/roadmap">roadmap</Link>.</p>
      </div>
    </section>
  );
}

/** A real spec as its Kaju tool definition: what the registry hands to the assistant for the forecast model. */
function ContractFigure() {
  const spec = getModel("holt-winters")!;
  const tool = kajuTool(spec);
  const shown = {
    id: spec.id, family: spec.family, version: spec.versions.at(-1)?.version,
    method: spec.method.name,
    inputs: Object.fromEntries(spec.inputs.map((f) => [f.key, f.optional ? `${f.type}, optional` : f.type])),
    outputs: Object.fromEntries(spec.outputs.map((f) => [f.key, f.type])),
    assumptions: `${spec.assumptions.length} stated`, limits: `${spec.limits.length} stated`,
    kajuTool: tool.name,
  };
  return (
    <figure className="ctb-file">
      <figcaption className="ctb-file-bar"><b>ModelSpec</b><span>{spec.name}, abridged from src/lib/models/forecasting.ts</span></figcaption>
      <pre className="ctb-json" tabIndex={0} aria-label={`The specification of ${spec.name}, abridged`}><code>{JSON.stringify(shown, null, 2)}</code></pre>
    </figure>
  );
}

export function LibraryPage() {
  const families = FAMILIES.length;
  return (
    <FxPage id="applied-models" pf="drishti">
      <Hero name="Model library" eyebrow="Scientific intelligence" title="Model library"
        lede={`${cap(say(MODELS.length))} documented models in ${say(families)} capability families, from hotspot detection to facility location. Each states its method, assumptions, limits and measured error.`}
        actions={<><Btn href="#library">Browse the models</Btn><Btn href="/capabilities/applied-models/contribute" line>Contribute a model</Btn></>}
        art={<Crop art={HERO_ART.art} focus={HERO_ART.focus} zoom={HERO_ART.zoom} ratio="4 / 3" />} className="mdl-hero" />

      <Library />

      <Sec name="Model contract" id="contract" title="Model contract"
        lede="Every model implements the same TypeScript type, ModelSpec. The Model Studio form, the agent's tool definition and the documentation on each page are generated from it."
        art={<ContractFigure />} flip>
        <Rows items={[
          { name: "Typed inputs with validation", line: "A model declares its fields and returns errors and warnings for a given input before it runs." },
          { name: "Method and reference", line: "The estimator or algorithm is named with the publication it comes from." },
          { name: "Assumptions and limits", line: "Stated per model and returned with every result, including results the agent reports." },
          { name: "Evaluation by seeded simulation", line: "One script regenerates every published metric, such as interval coverage or the gap to an exhaustive optimum." },
          { name: "Read-only agent tools", line: "Each runnable model is registered as a tool that computes from the figures passed to it and writes no records." },
          { name: "Domain presets", line: "A preset fixes the vocabulary and defaults of a general model for one field. Vaccination coverage in animal health, the first deployment, calls the proportion model." },
        ]} />
      </Sec>

      <section className="cw-sec mdl-end" data-sy-sheet="" data-sy-name="Contribute" aria-labelledby="mdl-end-h">
        <div className="sy-wrap mdl-end-in">
          <div>
            <h2 id="mdl-end-h" className="fx-h2">Contributing a model</h2>
            <p className="fx-p">TypeScript models that implement ModelSpec run in the library today. Python and R models are submitted as a folder with a specification, pinned dependencies and a reproducible evaluation, and will execute through a runner service that is on the roadmap.</p>
            <div className="fx-more"><Go href="/capabilities/applied-models/contribute">Submission format and review</Go></div>
          </div>
          <div>
            <h2 className="fx-h2">Applying a model to your data</h2>
            <p className="fx-p">Describe the decision and the data available. We will identify the model that fits, or specify what a new one would need to assume and measure.</p>
            <div className="sy-acts"><Btn href="/contact">Contact us</Btn><Btn href="/demo" line>Request a demo</Btn></div>
          </div>
        </div>
      </section>
    </FxPage>
  );
}
