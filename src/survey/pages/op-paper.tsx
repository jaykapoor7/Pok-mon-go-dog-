"use client";

/* The paperwork writes itself. On the left, the month's field entries
   as they were recorded. On the right, a document assembled from them.
   Three documents can be asked for, and each is the same entries read a
   different way. Choosing one runs the entries into it again. */

import { useRef, useState, type CSSProperties } from "react";
import { Camera, Check, FileSpreadsheet, FileText, MapPin, Stethoscope, Syringe } from "lucide-react";
import { useInView } from "../fx/useInView";
import { CLAIMS, FLAGGED, PACKAGE, PASSING, rupees } from "../story";

const ENTRIES: { at: string; what: string; id: string; icon: "s" | "v" | "c" | "p" }[] = [
  { at: "2 Sep", what: "Sterilisation, vet sign-off", id: "SP-D-4K7M2Q", icon: "s" },
  { at: "2 Sep", what: "Rabies vaccine", id: "SP-D-4K7M2Q", icon: "v" },
  { at: "2 Sep", what: "Capture photo and place", id: "SP-D-9T3HXA", icon: "c" },
  { at: "4 Sep", what: "Post-operative check", id: "SP-D-R5VJ8E", icon: "s" },
  { at: "4 Sep", what: "Release, photo and place", id: "SP-D-2HNP6C", icon: "p" },
  { at: "9 Sep", what: "Sterilisation, vet sign-off", id: "SP-D-F9B3YM", icon: "s" },
];
const ICON = { s: Stethoscope, v: Syringe, c: Camera, p: MapPin };
const TOTAL = CLAIMS.reduce((n, c) => n + c.amount, 0);
const WEEKS = [0, 7, 14, 21].map((d) => CLAIMS.filter((c) => { const n = parseInt(c.date, 10); return n > d && n <= d + 7; }).length);

type DocId = "report" | "claim" | "register";
const DOCS: { id: DocId; tab: string; title: string; sub: string; file: string }[] = [
  { id: "report", tab: "Funder report", title: "Monthly programme report", sub: `${PACKAGE.period}, animal birth control`, file: "PDF" },
  { id: "claim", tab: "Claim package", title: `Claim package ${PACKAGE.ref}`, sub: `${PACKAGE.period}, for the office that funds the programme`, file: "PDF and spreadsheet" },
  { id: "register", tab: "Register export", title: "Programme register", sub: "Every line with its source", file: "Spreadsheet and CSV" },
];
const i = (n: number) => ({ "--i": n } as CSSProperties);
const Y = (k: number) => 30 + k * 60;

export function OpPaper() {
  const root = useRef<HTMLDivElement>(null);
  const seen = useInView(root, "0px 0px -25% 0px");
  const [doc, setDoc] = useState<DocId>("report");
  const d = DOCS.find((x) => x.id === doc)!;
  return (
    <div ref={root} className={`op-pp${seen ? " is-in" : ""}`}>
      <div className="op-pp-in">
        <ol className="op-pp-feed" aria-label="Field entries recorded in September. Demo data.">
          {ENTRIES.map((e, k) => { const I = ICON[e.icon]; return <li key={k} style={i(k)}><I size={15} aria-hidden /><span><b>{e.what}</b><small><span className="sy-code">{e.id}</span>{e.at}</small></span></li>; })}
          <li className="op-pp-more" style={i(ENTRIES.length)}>and every other entry this month</li>
        </ol>
        <svg className="op-pp-flow" key={`f-${doc}`} viewBox="0 0 200 420" preserveAspectRatio="none" aria-hidden focusable="false">
          {ENTRIES.map((_, k) => <g key={k} style={i(k)}><path className="is-line" pathLength={1} d={`M0 ${Y(k)} C90 ${Y(k)} 110 210 200 210`} /><path className="is-pulse" pathLength={1} d={`M0 ${Y(k)} C90 ${Y(k)} 110 210 200 210`} /></g>)}
        </svg>
        <div className="op-pp-out">
          <div className="op-seg" role="group" aria-label="Which document to assemble">
            {DOCS.map((x) => <button key={x.id} type="button" aria-pressed={x.id === doc} onClick={() => setDoc(x.id)}>{x.tab}</button>)}
          </div>
          <article className="op-doc" key={doc} aria-live="polite">
            <header>{doc === "register" ? <FileSpreadsheet size={18} aria-hidden /> : <FileText size={18} aria-hidden />}<span><b>{d.title}</b><small>{d.sub}</small></span></header>
            {doc === "report" ? <>
              <ul className="op-doc-nums">
                <li style={i(0)}><b>{CLAIMS.length}</b><span>sterilisations</span></li>
                <li style={i(1)}><b>{CLAIMS.length - 1}</b><span>animals, each with a record</span></li>
                <li style={i(2)}><b>{PASSING}</b><span>units with complete evidence</span></li>
              </ul>
              <div className="op-doc-weeks" style={i(3)}><p>By week</p><div>{WEEKS.map((n, k) => <span key={k} style={{ "--v": n / Math.max(...WEEKS), "--i": k } as CSSProperties}><i /><small>{n}</small></span>)}</div></div>
            </> : doc === "claim" ? <ul className="op-doc-lines">
              <li style={i(0)}><span>Claim lines</span><b>{CLAIMS.length}</b></li>
              <li style={i(1)}><span><Check size={13} aria-hidden />Pass every check</span><b>{PASSING}</b></li>
              <li style={i(2)}><span>Held back, each with its reason</span><b>{FLAGGED}</b></li>
              <li style={i(3)}><span>Amount claimed</span><b>{rupees(TOTAL)}</b></li>
            </ul> : <div className="op-doc-tbl" role="table" aria-label="First lines of the register">
              <p role="row"><span role="columnheader">Animal</span><span role="columnheader">Entry</span><span role="columnheader">Source</span></p>
              {ENTRIES.slice(0, 4).map((e, k) => <p role="row" key={k} style={i(k)}><span role="cell" className="sy-code">{e.id}</span><span role="cell">{e.what}</span><span role="cell">{e.icon === "s" ? "Surgery register" : "Phone, field team"}</span></p>)}
            </div>}
            <footer style={i(4)}><span>Assembled from the record, not typed again</span><em>{d.file}</em></footer>
          </article>
        </div>
      </div>
      <p className="fx-cap"><span>Demo data</span><span>Junewell does not process payments</span></p>
    </div>
  );
}
