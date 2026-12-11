/* ════════════════════════════════════════════════════════════════════
   Section 05, our work: a portfolio of applied use cases. Canine health
   is the first, and the only one in the field today; the list is built
   so that later use cases sit beside it in the same form.

   The 2,188 rescue requests and the partner list are read from the
   partner records the site publishes (src/sp3/customers.ts). The other
   figures are Junewell's own counts. The phones use demo data and say so.
   ════════════════════════════════════════════════════════════════════ */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { Phones } from "../FieldSheet";
import { Crop } from "../fx/parts";
import "./field.css";

const n = (v: number) => v.toLocaleString("en-IN");

export function Field() {
  const partners = fieldPartnerStrip();
  const lead = STORIES.find((s) => s.relationship === "operational");
  const requests = lead?.results[0]?.n ?? 0;
  return (
    <section className="fd" id="our-work" data-sy-sheet="" data-sy-name="Our work" aria-labelledby="fd-h">
      <div className="sy-wrap">
        <h2 id="fd-h" className="fd-h">Putting intelligence to work.</h2>

        <article className="fd-case" aria-labelledby="fd-c1">
          <div className="fd-case-copy">
            <p className="fd-case-n">01 / Canine health</p>
            <h3 id="fd-c1">Connecting animal populations, veterinary records and public health programmes across India.</h3>
            <p className="fd-case-p">Our first applied use case. Field organisations run vaccination, sterilisation and rescue programmes on Junewell, and every programme adds connected, longitudinal records to the infrastructure that livestock, laboratory and public health work will share. Municipal verification and research collaborations are in preparation.</p>
            <ul className="fd-figs">
              <li><b>30,000+</b><span>Animal records across 28 cities</span></li>
              <li><b>20</b><span>NGOs onboarded</span></li>
              {requests ? <li><b>{n(requests)}</b><span>Rescue requests documented</span></li> : null}
            </ul>
            <Link href="/our-work" className="sy-link">Explore our work<ArrowRight size={15} aria-hidden /></Link>
            <p className="fd-src">Junewell records, December 2026; animal records include imported historical registers. Rescue requests from {lead?.name ?? "a partner"}&rsquo;s register, {lead?.city ?? "India"}.</p>
          </div>
          <div className="fd-stage">
            <Crop art="plot" focus={[0.5, 0.5]} zoom={1.25} ratio="5 / 4" className="fd-ground" />
            <Phones />
            <p className="fd-tag">Field app, demo data</p>
          </div>
        </article>

        <div className="fd-partners" id="partners">
          <p className="fd-partners-h">Field partners</p>
          <ul>
            {partners.map((p) => (
              <li key={p.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : <i aria-hidden>{p.name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")}</i>}
                <span><b>{p.name}</b><small>{p.city}</small></span>
              </li>
            ))}
          </ul>
        </div>

        <div className="fd-next">
          <p className="fd-case-n">02 / Livestock health</p>
          <p>Herd health and disease surveillance on the same infrastructure. In development.</p>
          <Link href="/applications/livestock" className="sy-link">Livestock<ArrowRight size={15} aria-hidden /></Link>
        </div>
      </div>
    </section>
  );
}
