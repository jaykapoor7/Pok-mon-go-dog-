/* /capabilities/applied-models/[id]: the Model Studio for one model.

   The model's name and what it computes, then the run panel (Run.tsx):
   the model's sample input in a form, Run, and the result drawn. Under
   that, the documentation generated from the model's own spec: method
   and reference, inputs and outputs, assumptions, limits, the evaluation
   from scripts/models-evaluate.ts, versions, licence, and the Kaju tool
   definition with its JSON schema. A preset links to the general model
   it applies, and a general model to its presets. */

import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { evaluationsFor, getModel, kajuTool, modelsIn, presetsOf } from "@/lib/models/registry";
import { FAMILY_WORD, RUNTIME_WORD, type Field, type Metric } from "@/lib/models/types";
import { FxPage } from "../fx/parts";
import { Run } from "./Run";
import "./studio.css";

const metricValue = (m: Metric) => (m.unit === "%" ? `${m.value}%` : m.unit === "dogs" ? `${m.value} dogs` : `${m.value}`);

const TYPE_WORD: Record<Field["type"], string> = {
  count: "Whole number", number: "Number", proportion: "Share, 0 to 1", text: "Text", list: "List", date: "Date", boolean: "Yes or no",
  choice: "One of a set", table: "Table", matrix: "Grid of numbers", points: "Points (x, y)", series: "Ordered numbers",
};

function Part({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) {
  const id = `std-${title.toLowerCase().replace(/[^a-z]+/g, "-")}`;
  return (
    <section className={`std-part${wide ? " is-wide" : ""}`} aria-labelledby={id}>
      <h3 className="std-part-h" id={id}>{title}</h3>
      {children}
    </section>
  );
}

function Fields({ fields, caption }: { fields: Field[]; caption: string }) {
  return (
    <div className="std-fields" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption>{caption}</caption>
        <thead><tr><th scope="col">Field</th><th scope="col">Type</th><th scope="col">Notes</th></tr></thead>
        <tbody>
          {fields.map((f) => (
            <tr key={f.key}>
              <th scope="row"><code>{f.key}</code><span>{f.label}</span></th>
              <td>{TYPE_WORD[f.type]}{f.optional ? ", optional" : ""}</td>
              <td>{f.columns ? `Columns: ${f.columns.map((c) => `${c.label.toLowerCase()}${c.optional ? " (optional)" : ""}`).join(", ")}.` : f.help ?? (f.choices ? f.choices.join(", ") : "")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function StudioPage({ id }: { id: string }) {
  const spec = getModel(id);
  if (!spec) return null;
  const evals = evaluationsFor(spec.id);
  const tool = kajuTool(spec);
  const latest = spec.versions.at(-1);
  const family = spec.family ?? "estimation";
  const base = spec.basedOn ? getModel(spec.basedOn) : null;
  const presets = presetsOf(spec.id);
  const related = modelsIn(family).filter((m) => m.id !== spec.id);
  const runtime = spec.runtime.kind === "service" ? `${spec.runtime.name} service` : spec.runtime.kind === "typescript" ? "TypeScript, in the browser" : RUNTIME_WORD[spec.runtime.kind];

  return (
    <FxPage id="model-studio" pf="drishti">
      <section className="std-head" data-sy-sheet="1" data-sy-name={spec.name} aria-labelledby="fx-h">
        <div className="sy-wrap std-head-in">
          <div className="std-head-copy">
            <nav className="std-crumb" aria-label="Breadcrumb">
              <Link href="/capabilities/applied-models"><ArrowLeft size={14} aria-hidden />Model library</Link>
            </nav>
            <p className="fx-eyebrow">{FAMILY_WORD[family]}</p>
            <h1 id="fx-h" className="std-q">{spec.name}</h1>
            <p className="fx-lede">{spec.summary}</p>
            {base ? (
              <p className="std-rel">Applied in {spec.appliedIn?.toLowerCase()}. The calculation is <Link href={`/capabilities/applied-models/${base.id}`}>{base.name}</Link> with this field&apos;s vocabulary and defaults.</p>
            ) : presets.length ? (
              <p className="std-rel">Applied in animal health as {presets.map((p, i) => <span key={p.id}>{i ? ", " : ""}<Link href={`/capabilities/applied-models/${p.id}`}>{p.name}</Link></span>)}.</p>
            ) : null}
          </div>
          <dl className="std-meta">
            <div><dt>Question</dt><dd>{spec.question}</dd></div>
            <div><dt>Method</dt><dd>{spec.method.name}</dd></div>
            <div><dt>Runtime</dt><dd>{runtime}</dd></div>
            <div><dt>Version</dt><dd>{latest ? `${latest.version}, ${latest.date}` : "No release"}</dd></div>
          </dl>
        </div>
      </section>

      <section className="std-run" aria-label="Run the model">
        <div className="sy-wrap"><Run id={spec.id} /></div>
      </section>

      <section className="std-about" data-sy-sheet="" data-sy-name="Documentation" aria-labelledby="std-about-h">
        <div className="sy-wrap">
          <h2 id="std-about-h" className="fx-h2">Documentation</h2>
          <div className="std-parts">
            <Part title="Methodology" wide>
              <p className="std-text"><b>{spec.method.name}</b></p>
              {spec.method.reference ? <p className="std-text">{spec.method.reference}</p> : null}
              <p className="std-text std-dim">Typical uses: {spec.domains.join("; ").toLowerCase()}.</p>
              <div className="std-io">
                <Fields fields={spec.inputs} caption="Inputs" />
                <Fields fields={spec.outputs} caption="Outputs" />
              </div>
            </Part>
            <Part title="Assumptions">
              <ul className="std-list">{spec.assumptions.map((a) => <li key={a}>{a}</li>)}</ul>
            </Part>
            <Part title="Limits">
              <ul className="std-list">{spec.limits.map((a) => <li key={a}>{a}</li>)}</ul>
            </Part>
            <Part title="Evaluation" wide>
              {evals ? (
                <>
                  <p className="std-text">{evals.how} The figures are regenerated by <code className="std-inline">npm run models:evaluate</code> from a fixed seed.</p>
                  <ul className="std-metrics">
                    {evals.metrics.map((m) => (
                      <li key={m.name}><b>{metricValue(m)}</b><span>{m.name}<small>{m.on}</small></span></li>
                    ))}
                  </ul>
                </>
              ) : (
                <p className="std-text">{spec.id === "reidentification-photo" ? "Identification accuracy is unmeasured. An evaluation on labelled field photographs is required before any accuracy figure is published." : "No evaluation exists yet. One is required before release."}</p>
              )}
            </Part>
            <Part title="Versions">
              {spec.versions.length ? (
                <ul className="std-versions">{[...spec.versions].reverse().map((v) => <li key={v.version}><b>{v.version}</b><time dateTime={v.date}>{v.date}</time><span>{v.note}</span></li>)}</ul>
              ) : <p className="std-text">No version has been released.</p>}
            </Part>
            <Part title="Contributor and licence">
              <p className="std-text"><b>{spec.contributor.name}</b></p>
              <p className="std-text">Licence: {spec.contributor.licence}</p>
              {spec.contributor.kind === "external" ? <p className="std-text"><Link className="sy-link" href="/capabilities/applied-models/contribute">Submission format<ArrowRight size={15} aria-hidden /></Link></p> : null}
            </Part>
            {spec.run ? (
              <Part title="Agent tool" wide>
                <p className="std-text">
                  Registered as the read-only tool <code className="std-code">{tool.name}</code>. The agent passes figures to it, receives the result with the model&apos;s version, assumptions and limits, and cites this page.
                  {spec.id === "intervention-planning" ? " Inside a workspace the plan's draft tasks become task proposals in a workflow, each saved when a reviewer confirms it." : ""}
                </p>
                <details className="std-schema">
                  <summary>Tool definition (JSON Schema)</summary>
                  <pre tabIndex={0} aria-label={`Agent tool definition for ${tool.name}`}><code>{JSON.stringify(tool, null, 2)}</code></pre>
                </details>
              </Part>
            ) : null}
          </div>
          <p className="mdl-avail">Availability by feature is on the <Link href="/roadmap">roadmap</Link>.</p>
        </div>
      </section>

      <section className="std-more" data-sy-sheet="" data-sy-name="Related models" aria-labelledby="std-more-h">
        <div className="sy-wrap">
          <h2 id="std-more-h" className="std-part-h">{related.length ? `Other ${FAMILY_WORD[family].toLowerCase()} models` : "Model library"}</h2>
          <ul className="std-others">
            {related.map((m) => (
              <li key={m.id}>
                <Link href={`/capabilities/applied-models/${m.id}`}>
                  <b>{m.name}</b>
                  <span>{m.method.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <p className="std-back"><Link className="sy-link" href="/capabilities/applied-models">All models by capability<ArrowRight size={15} aria-hidden /></Link></p>
        </div>
      </section>
    </FxPage>
  );
}
