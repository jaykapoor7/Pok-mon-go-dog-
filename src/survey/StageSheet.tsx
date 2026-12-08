import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Glyph, StageMark } from "./PlatformBits";
import { PLATFORMS, STAGES, type Stage } from "./platforms";

/* Sheet 09: where it stands. An institution should know what it is being
   shown. Every application named on this site carries one of four stages,
   and here they are counted, platform by platform, from the same list the
   platform pages read (platforms.ts). The field partners are read from
   the list the customers page keeps: names and cities, no logos. */
export function StageSheet() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const of = (id: string, s: Stage) => PLATFORMS.find((p) => p.id === id)!.apps.filter((a) => a.stage === s);
  return (
    <section className="sy-sec sy-stage" data-sy-sheet="9" data-sy-name="Where it stands" aria-labelledby="sy-stage-h">
      <div className="sy-wrap">
        <div className="sy-sh"><span className="sy-m"><b>09</b> Where it stands</span><span className="sy-m">Stated plainly</span></div>
        <div className="sy-duo">
          <h2 id="sy-stage-h" className="sy-h2">An early company, building in the open.</h2>
          <p className="sy-p is-lg">The four platforms are not finished, and this site does not pretend they are. Every application is marked with one of four stages, here and on its platform&apos;s page.</p>
        </div>
        <div className="sy-stage-table" role="table" aria-label="Applications by platform and stage">
          <div role="row" className="sy-stage-head">
            <span role="columnheader" className="sy-m">Platform</span>
            {STAGES.map((s) => <span key={s.id} role="columnheader"><StageMark stage={s.id} /><small>{s.means}</small></span>)}
          </div>
          {PLATFORMS.map((p) => (
            <div role="row" key={p.id} data-pf={p.id}>
              <Link role="rowheader" href={p.href} className="sy-stage-pf"><Glyph id={p.id} size={30} /><b>{p.name}</b><small>{p.role}</small></Link>
              {STAGES.map((s) => { const apps = of(p.id, s.id); return (
                <span role="cell" key={s.id} data-stage={STAGES.find((x) => x.id === s.id)!.label}>
                  {apps.length ? <ul>{apps.map((a) => <li key={a.name}>{a.name}</li>)}</ul> : <i className="sy-stage-none" aria-label="None" />}
                </span>
              ); })}
            </div>
          ))}
        </div>
        <div className="sy-partners">
          <h3 className="sy-m"><b>{partners.length}</b> field partners in <b>{cities}</b> cities work with StrayPaw today</h3>
          <ul>{partners.map((p) => <li key={p.name}>{p.name}<small>{p.city}</small></li>)}</ul>
          <Link className="sy-link" href="/customers">In what capacity<ArrowRight size={14} aria-hidden /></Link>
        </div>
        <p className="sy-s sy-stage-note">StrayPaw holds no ISO 27001, SOC 2 or government empanelment, and no municipal office has accepted a package on it yet. Records imported from partners are labelled as imported, and are not presented as independently verified.</p>
      </div>
    </section>
  );
}
