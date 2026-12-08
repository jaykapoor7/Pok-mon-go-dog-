import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { KajuDemo } from "./KajuDemo";

/* Sheet 07: Kaju, the AI platform, stated as four rules and shown
   working. A platform of its own and the intelligence layer inside the
   other three. The note on how it runs today is kept: it is true. */
const RULES: [string, string][] = [
  ["Your permissions, never more", "Kaju reads with the session of the person signed in. It sees what they may see, and nothing else."],
  ["Every step shown", "Each answer lists what Kaju read and what it checked, in order."],
  ["Every answer cited", "Answers name the records behind them. Where there is no record, Kaju says so."],
  ["People decide", "A change is shown as a preview and saved only when a person confirms it. Kaju cannot authorise a procedure, accept a report or approve a payment."],
];

export function KajuSheet() {
  return (
    <section className="sy-sec sy-kaju" data-sy-sheet="7" data-sy-name="Kaju" data-pf="kaju" aria-labelledby="sy-kaju-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>07</b> Kaju <i>Artificial intelligence platform</i></span><span className="sy-m">Illustrative records</span></div>
        <div className="sy-kaju-grid">
          <div className="sy-kaju-copy">
            <h2 id="sy-kaju-h" className="sy-h2">Kaju reads the record, so people can decide.</h2>
            <p className="sy-p is-lg">Kaju connects AI to governed data, tools and authorised actions. In Sangam it investigates records. In Drishti it builds maps and runs analysis. In Chakra it checks claims and prepares documents. Everywhere, it stops before anything is saved, approved or sent.</p>
            <dl className="sy-rules">
              {RULES.map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}
            </dl>
            <p className="sy-kaju-now"><b>How it runs today.</b> On record tools and fixed rules, with no language model called. Kaju is model-agnostic by design: models are connected deliberately, evaluated, and given a spending limit.</p>
            <Link className="sy-link" href="/platforms/kaju">Kaju, in full<ArrowRight size={15} aria-hidden /></Link>
          </div>
          <KajuDemo />
        </div>
      </div>
    </section>
  );
}
