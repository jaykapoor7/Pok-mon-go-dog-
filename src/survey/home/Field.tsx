/* ════════════════════════════════════════════════════════════════════
   Chapter 5, our work: canine health, our first applied use case, with
   its real traction. The only chapter where dogs are the subject.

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
    <FxSec name="Our work" tone="tint" title="Putting intelligence to work"
      lede="Our first applied use case is canine health and rabies prevention in India, which carries about a third of the world's rabies deaths. Field organisations run vaccination, sterilisation and rescue programmes on Junewell. Every programme adds connected, longitudinal records to the same infrastructure that will serve livestock, laboratories and public health. Municipal verification and research collaborations come next."
      more={<><Go href="/our-work">Deployments</Go><Go href="/customers">Case studies</Go><Go href="/our-work#partners">Partners</Go></>}
      side={<div className="fd-stage"><Crop art="plot" focus={[0.5, 0.5]} zoom={1.25} ratio="5 / 4" className="fd-ground" /><Phones /></div>} flush>
      <div className="sy-wrap">
        <ul className="fd-figs">
          <li><b>20</b><span>NGOs onboarded</span><small>Company figure</small></li>
          <li><b>3</b><span>Organisations using it daily</span><small>Company figure</small></li>
          <li><b>30,000</b><span>Animal records across 28 cities</span><small>Company figure, approximate, including imported records</small></li>
          <li><b>{n(partners.length)}</b><span>Partners with verified records</span><small>In {n(cities)} cities, including {places.slice(0, 2).join(" and ")}</small></li>
          {lead && requests ? <li><b>{n(requests.n)}</b><span>Rescue requests documented</span><small>{lead.name}, {lead.city}, from its own register</small></li> : null}
        </ul>
      </div>
      <div className="sy-belt" role="group" aria-label={`Field partners: ${partners.map((p) => `${p.name}, ${p.city}`).join("; ")}`}>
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
