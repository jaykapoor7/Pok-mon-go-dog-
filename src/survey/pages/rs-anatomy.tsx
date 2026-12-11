"use client";

/* A dataset, taken apart. The sheet in the middle is a real entry from
   the research catalogue; the four notes around it name the parts every
   entry carries. Pointing at a note (or tabbing to it) lights the part
   of the sheet it describes, and the other way round. */

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ACCESS_LABEL, DATASETS, type Access } from "@/sp4/research/catalogue";

type Part = "provenance" | "coverage" | "limits" | "access";
const PARTS: { id: Part; mark: string; name: string; line: string }[] = [
  { id: "provenance", mark: "A", name: "Provenance", line: "The holder of the data and the route by which it reached the catalogue. Imported rows keep their file and batch." },
  { id: "coverage", mark: "B", name: "Coverage", line: "The places and the kind of record. Historical data is labelled as historical." },
  { id: "access", mark: "C", name: "Access terms", line: "Open, available from its publisher, or released by approved request. Third-party data is credited and obtained from its publisher." },
  { id: "limits", mark: "D", name: "Limits", line: "What the data cannot show, as stated by its holder." },
];
const SHORT: Record<Access, string> = { open: "Open", request: "From its publisher", restricted: "By approved request" };
const TAB: Record<string, string> = { "published-surveys": "Published surveys", "jamshedpur-cnvr": "Jamshedpur clinic records", "ranchi-mission-rabies": "Ranchi vaccination drive", "iiser-kolkata": "West Bengal observations", "partner-operations": "Partner programme records" };

/* how an entry reached the catalogue, in three stops, by the kind of entry it is */
const chain = (d: (typeof DATASETS)[number]): string[] => d.access === "open" ? ["Survey on Junewell", "Organisation publishes", "Catalogue"] : d.access === "restricted" ? ["Field record", "Evidence and sign-off", "Catalogue"] : ["Holder's release", "Import, file and batch kept", "Catalogue"];

export function RsAnatomy() {
  const [id, setId] = useState(DATASETS[DATASETS.length - 1].id);
  const [part, setPart] = useState<Part | null>(null);
  const d = DATASETS.find((x) => x.id === id) ?? DATASETS[0];
  const ext = d.obtain.href.startsWith("http");
  const note = (p: (typeof PARTS)[number]) => (
    <button key={p.id} type="button" className={`rs-an-note is-${p.id}`} aria-pressed={part === p.id}
      onMouseEnter={() => setPart(p.id)} onMouseLeave={() => setPart(null)} onFocus={() => setPart(p.id)} onBlur={() => setPart(null)} onClick={() => setPart(p.id)}>
      <i aria-hidden>{p.mark}</i><b>{p.name}</b><span>{p.line}</span>
    </button>
  );
  const zone = (p: Part) => ({ className: `rs-an-zone is-${p}${part === p ? " is-on" : ""}`, onMouseEnter: () => setPart(p), onMouseLeave: () => setPart(null) });
  return (
    <div className="rs-an" data-part={part ?? ""}>
      <div className="rs-an-tabs" role="group" aria-label="Choose a catalogue entry">
        {DATASETS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => setId(x.id)}>{TAB[x.id] ?? x.title}</button>)}
      </div>
      <div className="rs-an-grid">
        <div className="rs-an-side is-l">{PARTS.slice(0, 2).map(note)}</div>
        <article className="rs-an-sheet" key={d.id} aria-label={`Catalogue entry: ${d.title}`}>
          <header>
            <p className="rs-an-kind">{d.kind}</p>
            <h3>{d.title}</h3>
          </header>
          <div {...zone("provenance")}>
            <i aria-hidden>A</i>
            <p className="rs-an-k">Held by</p><p className="rs-an-v">{d.holder}</p>
            <p className="rs-an-t">{d.provenance}</p>
            <ol className="rs-an-chain">{chain(d).map((c) => <li key={c}>{c}</li>)}</ol>
          </div>
          <div {...zone("coverage")}>
            <i aria-hidden>B</i>
            <p className="rs-an-k">Covers</p><p className="rs-an-v">{d.geography}</p>
          </div>
          <div {...zone("limits")}>
            <i aria-hidden>D</i>
            <p className="rs-an-k">Cannot show</p>
            <ul>{d.limitations.map((l) => <li key={l}>{l}</li>)}</ul>
          </div>
          <div {...zone("access")}>
            <i aria-hidden>C</i>
            <p className="rs-an-k">Access</p><p className="rs-an-v"><em className={`rs-an-acc is-${d.access}`}>{SHORT[d.access]}</em><span className="rs-an-sr">{ACCESS_LABEL[d.access]}</span></p>
            <p className="rs-an-t">{d.licence}</p>
            {ext ? <a className="sy-link" href={d.obtain.href} target="_blank" rel="noreferrer">{d.obtain.label}<ArrowRight size={14} aria-hidden /></a> : <Link className="sy-link" href={d.obtain.href} prefetch={false}>{d.obtain.label}<ArrowRight size={14} aria-hidden /></Link>}
          </div>
        </article>
        <div className="rs-an-side is-r">{PARTS.slice(2).map(note)}</div>
      </div>
    </div>
  );
}
