"use client";

/* The record, type by type: choose an object type, see the request that
   would read it and the shape that would come back. Types, fields and
   links are the product's own ontology (handed in by the page from the
   registry). The API that serves them is in development; the window is
   marked as a design preview. */

import { useState } from "react";
import { FxWindow } from "../fx/parts";

export type DvType = { id: string; name: string; path: string; means: string; fields: { key: string; kind: string }[]; links: { path: string; label: string }[]; access: string };

export function DvExplorer({ types }: { types: DvType[] }) {
  const [sel, setSel] = useState(types[0].id);
  const [tab, setTab] = useState<"req" | "res">("res");
  const t = types.find((x) => x.id === sel)!;
  return (
    <div className="dv-ex">
      <ul className="dv-ex-types" aria-label="Object types">
        {types.map((x) => <li key={x.id}><button type="button" aria-pressed={sel === x.id} onClick={() => setSel(x.id)}>{x.name}<small>{x.fields.length} fields</small></button></li>)}
      </ul>
      <div className="dv-ex-main">
        <p className="dv-ex-means"><b>{t.name}.</b> {t.means}</p>
        <FxWindow dark title={`/v1/${t.path}`} tag="Design preview">
          <div className="dv-ex-tabs" role="tablist" aria-label="Request or response">
            <button type="button" role="tab" aria-selected={tab === "req"} onClick={() => setTab("req")}>Request</button>
            <button type="button" role="tab" aria-selected={tab === "res"} onClick={() => setTab("res")}>Response</button>
          </div>
          <div className="dv-code dv-ex-code" key={sel + tab} role="tabpanel">
            {tab === "req" ? (
              <pre><span className="dv-ok">GET</span> /v1/{t.path}?limit=50{"\n"}<span className="dv-c"># read with the signed-in person&apos;s own permissions</span>{"\n\n"}<span className="dv-ok">GET</span> /v1/{t.path}/<span className="dv-n">{"{id}"}</span>{t.links.length ? <>?include=<span className="dv-s">{t.links.slice(0, 2).map((l) => l.path).join(",")}</span></> : null}{"\n"}<span className="dv-c"># {t.access}</span></pre>
            ) : (
              <pre>{"{\n  "}<span className="dv-k">&quot;type&quot;</span>: <span className="dv-s">&quot;{t.id}&quot;</span>,{"\n"}{t.fields.map((f) => <span key={f.key}>{"  "}<span className="dv-k">&quot;{f.key}&quot;</span>: <span className="dv-n">{f.kind}</span>,{"\n"}</span>)}{"  "}<span className="dv-k">&quot;source&quot;</span>: <span className="dv-n">where each value came from</span>,{"\n  "}<span className="dv-k">&quot;links&quot;</span>: [{t.links.map((l, i) => <span key={l.path + i}><span className="dv-s">&quot;{l.path}&quot;</span>{i < t.links.length - 1 ? ", " : ""}</span>)}]{"\n}"}</pre>
            )}
          </div>
        </FxWindow>
        {t.links.length ? <p className="dv-ex-links"><span>Links to</span>{t.links.map((l, i) => { const to = types.find((x) => x.path === l.path); return to ? <button key={l.path + i} type="button" onClick={() => setSel(to.id)}>{to.name}</button> : null; })}</p> : null}
      </div>
    </div>
  );
}
