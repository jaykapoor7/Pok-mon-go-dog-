"use client";

/* Sangam's opening picture: the ontology registry the product reads
   (src/lib/ontology/registry.ts), type by type. The page derives the
   list on the server and hands it in; choosing a type shows what it
   means, its properties with their kinds, what it links to and who may
   read it. These are the product's own definitions, not sample data. */

import { useState } from "react";
import { FxWindow } from "../fx/parts";

export type OgType = { id: string; name: string; means: string; fields: { label: string; kind: string }[]; links: { to: string; name: string; label: string }[]; access: string };

export function SgOntology({ types, first }: { types: OgType[]; first: string }) {
  const [sel, setSel] = useState(types.some((t) => t.id === first) ? first : types[0].id);
  const t = types.find((x) => x.id === sel)!;
  return (
    <div className="pfu">
      <FxWindow title={`Ontology registry: ${types.length} object types`} tag={null}>
        <div className="pfu-og">
          <ul className="pfu-og-types" aria-label="Object types">
            {types.map((x) => <li key={x.id}><button type="button" aria-pressed={sel === x.id} onClick={() => setSel(x.id)}>{x.name}</button></li>)}
          </ul>
          <div className="pfu-og-main" aria-live="polite">
            <p className="pfu-og-means"><b>{t.name}.</b> {t.means}</p>
            <table>
              <thead><tr><th scope="col">Property</th><th scope="col">Kind</th></tr></thead>
              <tbody>{t.fields.map((f) => <tr key={f.label}><th scope="row">{f.label}</th><td>{f.kind}</td></tr>)}</tbody>
            </table>
            {t.links.length ? <p className="pfu-og-links"><span>Links to</span>{t.links.map((l) => <button key={l.to + l.label} type="button" onClick={() => setSel(l.to)}>{l.name}</button>)}</p> : null}
            <p className="pfu-og-access"><span>Read rule</span>{t.access}</p>
          </div>
        </div>
      </FxWindow>
    </div>
  );
}
