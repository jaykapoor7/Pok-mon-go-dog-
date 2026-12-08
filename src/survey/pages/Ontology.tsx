"use client";

/* The ontology as a graph you can walk. Thirteen object types, read from
   the product's own registry (src/lib/ontology/registry.ts) by the page
   and handed in: what each means, the properties it shows, the types it
   links to, where its values come from and who may read it. Choose a
   type; its links light, and each is a way to the type at its other end.

   On a phone the graph gives way to the same types as a row of names. */

import { useState, type CSSProperties } from "react";
import { ArrowRight } from "lucide-react";

export type OgType = { id: string; name: string; plural: string; means: string; props: string[]; links: { to: string; label: string }[]; provenance: string; access: string };

/* Where each type sits, as fractions of the drawing. Placed by hand so the links cross as little as they can. */
const POS: Record<string, [number, number]> = {
  animal: [50, 47], event: [27, 40], procedure: [34, 71], vaccination: [53, 82], evidence: [71, 69],
  programme: [72, 30], dataset: [89, 50], organisation: [49, 13], location: [22, 11], contract: [76, 8],
  verification: [9, 62], claim: [13, 86], user: [90, 85],
};

export function Ontology({ types }: { types: OgType[] }) {
  const [sel, setSel] = useState("animal");
  const [from, setFrom] = useState<string | null>(null);
  const by = (id: string) => types.find((t) => t.id === id) as OgType;
  const t = by(sel);
  const edges: [string, string][] = [];
  for (const a of types) for (const l of a.links) if (l.to !== a.id && !edges.some(([x, y]) => (x === a.id && y === l.to) || (x === l.to && y === a.id))) edges.push([a.id, l.to]);
  const near = new Set<string>([sel, ...t.links.map((l) => l.to), ...types.filter((x) => x.links.some((l) => l.to === sel)).map((x) => x.id)]);
  const go = (id: string) => { setFrom(sel); setSel(id); };
  const back = types.filter((x) => x.id !== sel && x.links.some((l) => l.to === sel) && !t.links.some((l) => l.to === x.id));
  return (
    <div className="tc-og">
      <div className="tc-og-graph" role="group" aria-label="Object types. Choose one to see its properties and links.">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden focusable="false">
          {edges.map(([a, b]) => { const on = a === sel || b === sel; const walked = from !== null && ((a === sel && b === from) || (b === sel && a === from)); const flip = b === sel;
            const [p, q] = flip ? [POS[a], POS[b]] : [POS[b], POS[a]];
            return <line key={`${a}-${b}${walked ? `-${sel}` : ""}`} className={`tc-og-e${on ? " is-on" : ""}${walked ? " is-walk" : ""}`} pathLength={1} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />; })}
        </svg>
        {types.map((x, i) => (
          <button key={x.id} type="button" className={`tc-og-n${near.has(x.id) ? " is-near" : ""}`} aria-pressed={sel === x.id} onClick={() => go(x.id)}
            style={{ left: `${POS[x.id][0]}%`, top: `${POS[x.id][1]}%`, "--i": i } as CSSProperties}>
            <i aria-hidden />{x.name}
          </button>
        ))}
      </div>
      <div className="tc-og-card" key={t.id} aria-live="polite">
        <p className="tc-og-k">Object type</p>
        <h3 className="fx-h3">{t.name}</h3>
        <p className="tc-og-means">{t.means}</p>
        <p className="tc-og-h">Properties</p>
        <ul className="tc-og-props">{t.props.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="tc-og-h">Linked to</p>
        {t.links.length || back.length ? (
          <ul className="tc-og-links">
            {t.links.map((l, i) => <li key={l.to + i}><button type="button" onClick={() => go(l.to)} aria-label={`${l.label}: open ${by(l.to).name}`}><span>{l.label}</span><b>{by(l.to).name}<ArrowRight size={13} aria-hidden /></b></button></li>)}
            {back.map((x) => <li key={x.id}><button type="button" onClick={() => go(x.id)} aria-label={`Open ${x.name}`}><span>Linked from</span><b>{x.name}<ArrowRight size={13} aria-hidden /></b></button></li>)}
          </ul>
        ) : <p className="tc-og-none">No links of its own. Every action a person takes is written with their name.</p>}
        <dl className="tc-og-facts">
          <div><dt>Source</dt><dd>{t.provenance}</dd></div>
          <div><dt>Access</dt><dd>{t.access}</dd></div>
        </dl>
      </div>
    </div>
  );
}
