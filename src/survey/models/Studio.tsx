/* /capabilities/applied-models/[id]: the Model Studio for one model.

   The question the model answers is the headline, beside a painting of
   the place such a question is asked about. Under it, the run panel
   (Run.tsx): the model's sample input in a form, Run, and the answer
   drawn. Under that, everything a careful reader needs before trusting
   the answer, from the model's own spec: assumptions, limits, method and
   reference, the evaluation (a simulation, and labelled so), versions,
   contributor and licence, and what it connects to: the Kaju tool it
   becomes, with its JSON schema, and the Chakra workflow it can draft. */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MODELS, evaluationsFor, getModel, kajuTool } from "@/lib/models/registry";
import { KIND_WORD, RUNTIME_WORD, STAGE_MEANS, STAGE_WORD, type Metric } from "@/lib/models/types";
import { Crop, FxPage } from "../fx/parts";
import { ART_FOR, STAGE_CLASS } from "./meta";
import { Run } from "./Run";
import "./studio.css";

const metricValue = (m: Metric) => (m.unit === "%" ? `${m.value}%` : m.unit === "dogs" ? `${m.value} dogs` : `${m.value}`);

function Part({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) {
  const id = `std-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className={`std-part${wide ? " is-wide" : ""}`} aria-labelledby={id}>
      <h2 className="std-part-h" id={id}>{title}</h2>
      {children}
    </section>
  );
}

export function StudioPage({ id }: { id: string }) {
  const spec = getModel(id);
  if (!spec) return null;
  const evals = evaluationsFor(spec.id);
  const tool = kajuTool(spec);
  const art = ART_FOR[spec.id] ?? ART_FOR["vaccination-coverage"];
  const latest = spec.versions.at(-1);
  const others = MODELS.filter((m) => m.id !== spec.id);
  const lede = spec.run
    ? "Runs here, in your browser, on sample data. Change the inputs and run it again."
    : spec.stage === "planned"
      ? "Described here so it can be built and checked. It does not run yet."
      : "Described here; it runs inside signed-in workspaces, not on this page.";

  return (
    <FxPage id="model-studio" pf="drishti">
      <section className="std-head" data-sy-sheet="1" data-sy-name={spec.name} aria-labelledby="fx-h">
        <div className="sy-wrap std-head-in">
          <div className="std-head-copy">
            <nav className="std-crumb" aria-label="Breadcrumb">
              <Link href="/capabilities/applied-models"><ArrowLeft size={14} aria-hidden />Model Library</Link>
            </nav>
            <p className="fx-eyebrow">{spec.name}</p>
            <h1 id="fx-h" className="std-q">{spec.question}</h1>
            <p className="fx-lede">{lede}</p>
            <dl className="std-meta">
              <div><dt>Stage</dt><dd><span className={`sy-st ${STAGE_CLASS[spec.stage]}`}>{STAGE_WORD[spec.stage]}</span> {STAGE_MEANS[spec.stage]}</dd></div>
              <div><dt>Kind</dt><dd>{KIND_WORD[spec.kind]}</dd></div>
              <div><dt>Runtime</dt><dd>{spec.runtime.kind === "service" ? `${spec.runtime.name} service` : RUNTIME_WORD[spec.runtime.kind]}</dd></div>
              <div><dt>Version</dt><dd>{latest ? latest.version : "None yet"}</dd></div>
            </dl>
          </div>
          <div className="std-head-art" aria-hidden>
            <Crop art={art.art} focus={art.focus} zoom={art.zoom} ratio="4 / 3" />
          </div>
        </div>
      </section>

      <section className="std-run" aria-label="Run the model">
        <div className="sy-wrap"><Run id={spec.id} /></div>
      </section>

      <section className="std-about" data-sy-sheet="" data-sy-name="About this model" aria-labelledby="std-about-h">
        <div className="sy-wrap">
          <h2 id="std-about-h" className="fx-h2">Before you trust it.</h2>
          <p className="fx-p std-about-p">{spec.summary}</p>
          <div className="std-parts">
            <Part title="Assumptions">
              <ul className="std-list">{spec.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
            </Part>
            <Part title="Limits">
              <ul className="std-list">{spec.limits.map((a) => <li key={a}>{a}</li>)}</ul>
            </Part>
            <Part title="Method and reference">
              <p className="std-text"><b>{spec.method.name}</b></p>
              {spec.method.reference ? <p className="std-text">{spec.method.reference}</p> : <p className="std-text">No reference yet.</p>}
              <p className="std-text std-dim">Used for: {spec.domains.join(", ")}.</p>
            </Part>
            <Part title="Evaluation">
              {evals ? (
                <>
                  <p className="std-text"><span className="sy-st is-research">Simulation</span> {evals.how}</p>
                  <ul className="std-metrics">
                    {evals.metrics.map((m) => (
                      <li key={m.name}><b>{metricValue(m)}</b><span>{m.name}<small>{m.on}</small></span></li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="std-text">Not evaluated yet. {spec.stage === "research" ? "Its accuracy has not been measured." : "An evaluation comes with the model, before it is used."}</p>
              )}
            </Part>
            <Part title="Versions">
              {spec.versions.length ? (
                <ul className="std-versions">{[...spec.versions].reverse().map((v) => <li key={v.version}><b>{v.version}</b><time dateTime={v.date}>{v.date}</time><span>{v.note}</span></li>)}</ul>
              ) : <p className="std-text">No version yet.</p>}
            </Part>
            <Part title="Contributor and licence">
              <p className="std-text"><b>{spec.contributor.name}</b>{spec.contributor.kind === "external" ? ", an outside contributor" : ""}</p>
              <p className="std-text">Licence: {spec.contributor.licence}</p>
              {spec.contributor.kind === "external" ? <p className="std-text"><Link className="sy-link" href="/capabilities/applied-models/contribute">How to contribute it<ArrowRight size={15} aria-hidden /></Link></p> : null}
            </Part>
            <Part title="Connects" wide>
              <ul className="std-connects">
                <li>
                  <span className="std-connect-k">Kaju tool</span>
                  <code className="std-code">{tool.name}</code>
                  <span>Read only: running it changes no record. {spec.run ? "In the signed-in product Kaju can call it with figures you give, where an organisation has Kaju switched on." : "Listed for Kaju once the model runs."}</span>
                  <span className={`sy-st ${spec.run ? "is-live" : "is-ahead"}`}>{spec.run ? "Wired in the product" : "Planned"}</span>
                </li>
                <li>
                  <span className="std-connect-k">Chakra workflow</span>
                  <b>{spec.connects.chakra ?? "None yet"}</b>
                  <span>{spec.id === "intervention-planning" ? "In a workspace, Kaju prepares the plan's tasks. Each is saved only when a person confirms it." : spec.connects.chakra ? "The result can draft it. A person approves before anything is sent." : "No workflow is drafted from this model."}</span>
                  {spec.connects.chakra ? spec.id === "intervention-planning" ? <span className="sy-st is-live">Wired in the product</span> : <span className="sy-st is-ahead">In build</span> : null}
                </li>
              </ul>
              <details className="std-schema">
                <summary>The tool definition Kaju reads (JSON Schema)</summary>
                <pre tabIndex={0} aria-label={`Kaju tool definition for ${tool.name}`}><code>{JSON.stringify(tool, null, 2)}</code></pre>
              </details>
            </Part>
          </div>
        </div>
      </section>

      <section className="std-more" data-sy-sheet="" data-sy-name="Other models" aria-labelledby="std-more-h">
        <div className="sy-wrap">
          <h2 id="std-more-h" className="std-part-h">Other models</h2>
          <ul className="std-others">
            {others.map((m) => (
              <li key={m.id}>
                <Link href={`/capabilities/applied-models/${m.id}`}>
                  <b>{m.name}</b>
                  <span>{m.question}</span>
                  <span className={`sy-st ${STAGE_CLASS[m.stage]}`}>{STAGE_WORD[m.stage]}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="std-back"><Link className="sy-link" href="/capabilities/applied-models">The Model Library<ArrowRight size={15} aria-hidden /></Link></p>
        </div>
      </section>
    </FxPage>
  );
}
