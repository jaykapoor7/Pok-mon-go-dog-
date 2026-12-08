import { Go, FxPoints } from "./fx/parts";
import { RecordExplorer } from "./RecordExplorer";

/* Sangam on the homepage: the page goes to night and the record itself
   is on the table. Open any record and follow it to the others; change
   who is looking and what they may open changes with it. */
export function DataSheet() {
  return (
    <section className="sy-sec sy-data sy-night" data-sy-sheet="" data-sy-name="Sangam" data-pf="sangam" aria-labelledby="sy-data-h">
      <div className="sy-wrap">
        <div className="fx-head sy-data-head">
          <p className="fx-eyebrow">Sangam · Data infrastructure</p>
          <h2 id="sy-data-h" className="fx-h2">Everything you know, in one connected record.</h2>
          <p className="fx-p">Animals, places, events, institutions and the contracts between them. Open any one and follow it to the rest. Switch who is looking, and see exactly what they can open.</p>
          <div className="fx-more"><Go href="/platforms/sangam">Explore Sangam</Go></div>
        </div>
        <RecordExplorer />
        <FxPoints cols={3} items={[
          ["Sourced", "Every value names the register, person or device it came from."],
          ["Governed", "Each institution opens what its role allows. Every change is kept."],
          ["Portable", "Records leave as they arrived: spreadsheets, PDF and GeoJSON."],
        ]} />
      </div>
    </section>
  );
}
