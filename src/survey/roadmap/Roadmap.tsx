/* /roadmap on the survey site: the single home of availability detail.
   First, every feature by platform with its state today; then the order
   of work in three horizons, now, next and later, which give order and
   carry no dates. The data is roadmap/features.ts, read from
   docs/PLATFORM-ROADMAP.md with the internals (table names, file paths)
   left out. Marketing pages link here instead of carrying status lists. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Btn, FxCta, FxHero, FxPage } from "../fx/parts";
import { PF_ROLE } from "../platform/lines";
import { PLATFORMS } from "../platforms";
import { FEATURES, HORIZONS, STATE_ORDER, STATE_WORD, type State } from "./features";
import "../platform/pf-shared.css";
import "../platform/pf-arch.css";
import "./roadmap.css";

function StateWord({ s }: { s: State }) {
  return <span className={`rm-state is-${s}`}><i aria-hidden />{STATE_WORD[s]}</span>;
}

function Summary() {
  const count = (pf: keyof typeof FEATURES, s: State) => FEATURES[pf].filter((f) => f.state === s).length;
  return (
    <div className="rm-sum">
      <table>
        <caption>Features by platform and state</caption>
        <thead><tr><th scope="col">Platform</th>{STATE_ORDER.map((s) => <th key={s} scope="col">{STATE_WORD[s]}</th>)}</tr></thead>
        <tbody>
          {PLATFORMS.map((p) => (
            <tr key={p.id}><th scope="row"><Link href={`#rm-${p.id}`}>{p.cap}</Link></th>{STATE_ORDER.map((s) => <td key={s}>{count(p.id, s) || <span aria-label="none">0</span>}</td>)}</tr>
          ))}
        </tbody>
      </table>
      <dl>
        <div><dt>In the product</dt><dd>Works in the signed-in product today.</dd></div>
        <div><dt>On this site</dt><dd>Runs in the browser on sample data or a file of your own.</dd></div>
        <div><dt>In build</dt><dd>Being built now.</dd></div>
        <div><dt>Planned</dt><dd>Described and ordered, and not started.</dd></div>
        <div><dt>Research</dt><dd>Needs scientific work before it can be relied on.</dd></div>
      </dl>
    </div>
  );
}

export function RoadmapPage() {
  const starts = HORIZONS.map((_, i) => HORIZONS.slice(0, i).reduce((a, h) => a + h.items.length, 0));
  return (
    <FxPage id="roadmap">
      <FxHero name="Roadmap" eyebrow="Roadmap"
        title="Product roadmap"
        lede="This page is the full record of what is available and what is planned. Each feature is listed under its platform with its state today, followed by the order of work in three horizons."
        actions={<><Btn href="#today">Availability by feature</Btn><Btn href="#order" line>Now, next and later</Btn></>}
        visual={<Summary />} />

      <section className="pf-sec rm-sec" id="today" aria-labelledby="rm-today-h" data-sy-sheet="" data-sy-name="Availability">
        <div className="sy-wrap">
          <div className="pf-copy rm-head">
            <h2 id="rm-today-h" className="pf-h2">Availability by feature</h2>
            <p className="pf-lede">The state of each feature as of December 2026, taken from an audit of the product&rsquo;s own code.</p>
          </div>
          <div className="rm-pfs">
            {PLATFORMS.map((p) => (
              <section key={p.id} className="rm-pf" id={`rm-${p.id}`} data-pf={p.id} aria-labelledby={`rm-${p.id}-h`}>
                <header><h3 id={`rm-${p.id}-h`}><Link href={p.capHref}>{p.cap}</Link></h3><p>{PF_ROLE[p.id]}</p></header>
                <ul>
                  {FEATURES[p.id].map((f) => (
                    <li key={f.name}>
                      <b>{f.name}</b>
                      <StateWord s={f.state} />
                      <span>{f.line}{f.href ? <> <Link href={f.href} className="pf-parts-go">{f.go}<ArrowRight size={13} aria-hidden /></Link></> : null}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </section>

      <section className="pf-sec rm-sec" id="order" aria-labelledby="rm-h" data-sy-sheet="" data-sy-name="In order">
        <div className="sy-wrap">
          <div className="pf-copy rm-head">
            <h2 id="rm-h" className="pf-h2">Now, next and later</h2>
            <p className="pf-lede">Work is ordered by three tests: it makes the platform general, it helps programmes running today, and it puts little existing behaviour at risk. The horizons give order and carry no dates.</p>
          </div>
          <div className="rm-cols">
            {HORIZONS.map((h, hi) => (
              <section key={h.id} className={`rm-col is-${h.id}`} aria-labelledby={`rm-${h.id}`}>
                <header className="rm-col-h">
                  <h3 id={`rm-${h.id}`}>{h.word}</h3>
                  <span className="rm-col-s">{h.state}</span>
                </header>
                <p className="rm-col-l">{h.line}</p>
                <ol className="rm-items" start={starts[hi] + 1}>
                  {h.items.map((x, k) => (
                    <li key={x.name}>
                      <span className="rm-n" aria-hidden>{String(starts[hi] + k + 1).padStart(2, "0")}</span>
                      <div>
                        <p className="rm-name">{x.name}</p>
                        <p className="rm-line">{x.line}{x.href ? <> <Link href={x.href} className="pf-parts-go">{x.go}<ArrowRight size={13} aria-hidden /></Link></> : null}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            ))}
          </div>
        </div>
      </section>

      <FxCta title="Tell us which feature you need first" lede="A pilot changes the order of this list. Describe the programme and the work it needs.">
        <Btn href="/demo">Request a demo</Btn><Btn href="/contact" line>Contact us</Btn>
      </FxCta>
    </FxPage>
  );
}
