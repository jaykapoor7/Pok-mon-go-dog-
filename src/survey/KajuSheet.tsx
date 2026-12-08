import { FxPoints, Go } from "./fx/parts";
import { KajuDemo } from "./KajuDemo";

/* Kaju on the homepage: ask for a job, and watch it read the record,
   show its steps and stop for a person. */
export function KajuSheet() {
  return (
    <section className="sy-sec sy-kaju" data-sy-sheet="" data-sy-name="Kaju" data-pf="kaju" aria-labelledby="sy-kaju-h">
      <div className="sy-wrap">
        <div className="sy-kaju-grid">
          <div className="sy-kaju-copy fx-head">
            <p className="fx-eyebrow">Kaju · Artificial intelligence</p>
            <h2 id="sy-kaju-h" className="fx-h2">Ask for the job. Check every step.</h2>
            <p className="fx-p">Kaju investigates records in Sangam, builds maps in Drishti and checks claims in Chakra. It works with your permissions, cites every record, and waits for a person before anything changes.</p>
            <FxPoints cols={2} items={[
              ["Your permissions", "Kaju sees what the person asking may see."],
              ["Every step shown", "What it read and what it checked, in order."],
              ["Every answer cited", "Each claim names the records behind it."],
              ["People decide", "Changes are previews until someone confirms."],
            ]} />
            <div className="fx-more"><Go href="/platforms/kaju">Explore Kaju</Go></div>
          </div>
          <KajuDemo />
        </div>
      </div>
    </section>
  );
}
