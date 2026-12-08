"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ONTOLOGY, objectType, sourceFor, type ObjectType } from "@/lib/ontology/registry";
import { Shell } from "../../Shell";
import { useLive } from "../../live";
import "./sangam.css";

/* The ontology registry, read straight from src/lib/ontology/registry.ts: each object type, its properties, its
   links, where its values come from and who may read it. The diagram and the lists are the same data. */

const RING = ONTOLOGY.map((t, i) => { const a = (i / ONTOLOGY.length) * Math.PI * 2 - Math.PI / 2; return { t, x: Math.round(300 + Math.cos(a) * 232), y: Math.round(250 + Math.sin(a) * 196) }; });
const at = (id: string) => RING.find((r) => r.t.id === id)!;
const EDGES = ONTOLOGY.flatMap((t) => t.links.filter((l) => l.to !== t.id).map((l) => ({ from: t.id, to: l.to, label: l.label })));

export function OntologyPage() {
  const live = useLive();
  const [on, setOn] = useState<string>("animal");
  const type = objectType(on) as ObjectType;
  const org = live.org ? { workspace: live.org.workspace, source: live.org.source } : null;
  const src = sourceFor(type, org) ?? type.sources[0];
  const inbound = ONTOLOGY.flatMap((t) => t.links.filter((l) => l.to === on && t.id !== on).map((l) => ({ from: t, label: l.label })));
  return (
    <Shell crumb={["Sangam", "Ontology"]}>
      <div className="nx-page sg-onto">
        <div className="nx-head"><div><p className="nx-eyebrow">Sangam</p><h1 className="nx-h1">Ontology</h1><p className="nx-sub">Thirteen object types that every platform shares. Each is defined once: what it means, where it is held, what it links to and who may read it.</p></div></div>
        <div className="sg-onto-grid">
          <div className="sg-graph">
            <svg viewBox="0 0 600 500" role="group" aria-label="Object types and the links between them">
              {EDGES.map((e, i) => { const a = at(e.from), b = at(e.to); const hot = e.from === on || e.to === on; return <path key={i} className={hot ? "is-hot" : undefined} d={`M${a.x} ${a.y}Q300 250 ${b.x} ${b.y}`} />; })}
              {RING.map(({ t, x, y }) => { const linked = t.id === on || EDGES.some((e) => (e.from === on && e.to === t.id) || (e.to === on && e.from === t.id)); return (
                <g key={t.id} className={`sg-node ${t.id === on ? "is-on" : linked ? "is-near" : ""}`} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-pressed={t.id === on} aria-label={t.name} onClick={() => setOn(t.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setOn(t.id); } }}>
                  <rect x={-52} y={-16} width={104} height={32} rx={16} /><text textAnchor="middle" dy="4">{t.name}</text>
                </g>
              ); })}
            </svg>
          </div>
          <article key={on} className="sg-type" aria-live="polite">
            <h2>{type.name}</h2>
            <p className="sg-means">{type.means}</p>
            <h3>Properties</h3>
            <ul className="sg-plist">{src.props.map((p) => <li key={p.key}><span>{p.label}</span><em>{p.kind ?? "text"}</em></li>)}</ul>
            <h3>Links</h3>
            <ul className="sg-llist">
              {type.links.map((l) => <li key={l.label + l.to}><button type="button" onClick={() => setOn(l.to)}><span>{l.label}</span><ArrowRight size={12} aria-hidden /><b>{objectType(l.to)?.name}</b><em>{l.many ? "many" : "one"}</em></button></li>)}
              {inbound.map((l) => <li key={`in-${l.from.id}-${l.label}`}><button type="button" onClick={() => setOn(l.from.id)}><span>Linked from</span><ArrowRight size={12} aria-hidden /><b>{l.from.name}</b><em>{l.label.toLowerCase()}</em></button></li>)}
              {!type.links.length && !inbound.length ? <li className="nx-t3">No links are defined for this type yet.</li> : null}
            </ul>
            <h3>Provenance</h3><p>{type.provenance}</p>
            <h3>Access</h3><p>{type.access}</p>
            <h3>Held in</h3>
            <ul className="sg-held-l">{type.sources.map((s) => <li key={s.table + s.for.join()}><span className="sg-code">{s.table}</span><em>{s.for.map((w) => (w === "ngo" ? "operators" : w === "government" ? (s.office ? "reviewing offices" : "government") : w)).join(", ")}</em></li>)}</ul>
            <Link href={`/sangam?type=${type.id}`} className="nx-btn is-quiet is-sm">Open {type.plural.toLowerCase()} in the explorer</Link>
          </article>
        </div>
        <p className="sg-note">The registry describes the tables Junewell already uses. It adds no table and changes no permission: row-level security in the database remains the rule for every read.</p>
      </div>
    </Shell>
  );
}
