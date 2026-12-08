import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RecordExplorer } from "./RecordExplorer";

/* Sheet 04: Sangam, data infrastructure, the foundation. The page goes
   to night here and stays there for two sheets, because data and
   intelligence are one pillar: first the record itself, connected and
   governed, then what a city's worth of it can answer.

   The three properties under the drawing are the ones the security and
   data-governance pages set out in full. */
const FACTS: [string, string][] = [
  ["Sourced", "Every line names the register, person or device it came from. What no source holds is shown as not recorded."],
  ["Governed", "Each institution opens what its role allows. Every change is kept, with who made it and when."],
  ["Portable", "Records leave as they arrived: spreadsheets, PDF and GeoJSON, with their sources attached."],
];

export function DataSheet() {
  return (
    <section className="sy-sec sy-data sy-night" data-sy-sheet="4" data-sy-name="Sangam" data-pf="sangam" aria-labelledby="sy-data-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>04</b> Sangam <i>Data infrastructure</i></span><span className="sy-m">Illustrative records</span></div>
        <div className="sy-duo">
          <h2 id="sy-data-h" className="sy-h2">Every animal, place and event, in one connected record.</h2>
          <p className="sy-p is-lg">Sangam means confluence. It keeps a single record of what a programme touches: animals, places, events, institutions, and the contracts and claims between them. Open any one and follow it to the others.</p>
        </div>
        <RecordExplorer />
        <dl className="sy-trio">
          {FACTS.map(([t, d]) => <div key={t}><dt className="sy-h3">{t}</dt><dd className="sy-s">{d}</dd></div>)}
        </dl>
        <p className="sy-data-more"><Link className="sy-link" href="/platforms/sangam">Sangam, in full<ArrowRight size={15} aria-hidden /></Link><Link className="sy-link" href="/data-governance">How the record is governed<ArrowRight size={15} aria-hidden /></Link></p>
      </div>
    </section>
  );
}
