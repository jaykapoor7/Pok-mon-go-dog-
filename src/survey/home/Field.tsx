/* ════════════════════════════════════════════════════════════════════
   Chapter 5, our work: the first implementation, with its real traction.

   Every figure is read from the partner records the site already
   publishes (src/sp3/customers.ts): confirmed partners, their cities,
   and the one operational partner's documented register. Nothing is
   rounded up and nothing is added. The phones show how the work is
   recorded, with demo data, and say so.
   ════════════════════════════════════════════════════════════════════ */

import { STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { Phones } from "../FieldSheet";
import { Crop, FxSec, Go } from "../fx/parts";
import "./field.css";

const n = (v: number) => v.toLocaleString("en-IN");

export function Field() {
  const partners = fieldPartnerStrip();
  const places = [...new Set(partners.map((p) => p.city))];
  const cities = places.length;
  const lead = STORIES.find((s) => s.relationship === "operational");
  const requests = lead?.results[0];
  return (
    <FxSec name="Our work" tone="tint" eyebrow="Our work" title="Animal health, first."
      lede="Our first implementation is rabies prevention and humane population management, run with partner organisations in the field."
      more={<><Go href="/our-work">Current deployments</Go><Go href="/customers">Case studies</Go></>}
      side={<div className="fd-stage"><Crop art="plot" focus={[0.5, 0.5]} zoom={1.25} ratio="5 / 4" className="fd-ground" /><Phones /></div>} flush>
      <div className="sy-wrap">
        <dl className="fd-figs">
          <div><dt>Field partners</dt><dd>{n(partners.length)}</dd><p>Organisations confirmed to work with us</p></div>
          <div><dt>Cities</dt><dd>{n(cities)}</dd><p>{cities > 3 ? `${places.slice(0, 3).join(", ")} and ${cities - 3} more` : places.join(", ")}</p></div>
          {lead && requests ? <div><dt>Rescue requests documented</dt><dd>{n(requests.n)}</dd><p>{lead.name}, {lead.city}, from its own register</p></div> : null}
          <div><dt>Municipal verification</dt><dd className="is-word">In staging</dd><p>Claims checked against evidence before a city pays</p></div>
        </dl>
      </div>
      <div className="sy-belt" aria-label={`Field partners: ${partners.map((p) => `${p.name}, ${p.city}`).join("; ")}`}>
        <div className="sy-belt-run">
          {[0, 1].map((k) => (
            <ul key={k} aria-hidden>
              {partners.map((p) => (
                <li key={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : null}
                  <span><b>{p.name}</b><small>{p.city}</small></span>
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </FxSec>
  );
}
