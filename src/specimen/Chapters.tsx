/* Chapters 05 and 06: the evidence from the first application, and a way in.

   Figures: animal records, cities and organisations are Junewell's own counts
   (December 2026); the record count includes historical registers imported
   from partners. Rescue requests and partners are read from the partner
   records the site publishes (src/sp3/customers.ts). The re-identification
   figure is the model library's evaluation on simulated data. */

import Link from "next/link";
import { STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { Phones } from "@/survey/FieldSheet";
import { Rise } from "./Rise";

const n = (v: number) => v.toLocaleString("en-IN");

export function Evidence() {
  const lead = STORIES.find((s) => s.relationship === "operational");
  const requests = lead?.results[0]?.n ?? 0;
  const partners = fieldPartnerStrip();
  const figures: [string, string][] = [
    ["30,000+", "animal records across 28 cities, including historical registers imported from partners"],
    ["20", "animal welfare organisations onboarded"],
    ...(requests ? [[n(requests), "rescue requests documented in one partner's register"] as [string, string]] : []),
  ];
  return (
    <section className="sx-ev" id="evidence" aria-labelledby="sx-ev-h">
      <div className="sx-ev-in">
        <div className="sx-ev-head">
          <Rise id="sx-ev-h" text="Canine health and rabies prevention in India." after="Our first application." />
          <p className="sx-ev-lede">Animal welfare organisations run vaccination, sterilisation and rescue on Junewell. Every programme adds connected records of individual animals, their care and their places: the baseline for measuring coverage and outcomes over time.</p>
        </div>
        <dl className="sx-ev-figs">
          {figures.map(([v, k]) => (<div key={k}><dt>{v}</dt><dd>{k}</dd></div>))}
        </dl>
        <div className="sx-ev-body">
          <div className="sx-ev-q">
            <h3>What this work is testing</h3>
            <dl>
              <div><dt>Preliminary</dt><dd>Recognising individual dogs from photographs, without tags. The right animal ranked first in 63% of trials on simulated data; not yet tested in the field.</dd></div>
              <div><dt>Open question</dt><dd>Does vaccination coverage measured ward by ward predict bite cases? The question a municipal pilot would test.</dd></div>
              <div><dt>Open question</dt><dd>Which mix of sterilisation and vaccination keeps a population protected for longest, measured on the same animals over years.</dd></div>
            </dl>
            <Link className="sx-ev-link" href="/our-work">Our work in canine health</Link>
          </div>
          <figure className="sx-ev-stage">
            <Phones />
            <figcaption>The field app, used on the street. Demo data.</figcaption>
          </figure>
        </div>
        <div className="sx-ev-partners" aria-labelledby="sx-ev-p">
          <h3 id="sx-ev-p">Field partners</h3>
          <div className="sx-mq">
            {[0, 1].map((copy) => (
              <ul key={copy} aria-hidden={copy === 1 ? true : undefined}>
                {partners.map((p) => (
                  <li key={p.name}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : <i aria-hidden="true">{p.name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")}</i>}
                    <span><b>{p.name}</b><small>{p.city}</small></span>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

const WHO: [string, string][] = [
  ["Governments and public health", "Surveillance, vaccination programmes and evidence that the work was delivered."],
  ["Agriculture and dairy", "Herd and flock health followed across farms, and disease acted on before it costs a season."],
  ["Animal health and pharmaceuticals", "Governed real-world evidence on disease patterns and on how vaccines and medicines are used."],
  ["Research", "Datasets brought together, studies run, and models developed and validated with us."],
];

export function Close() {
  return (
    <section className="sx-close" aria-labelledby="sx-close-h">
      <figure className="sx-close-art">
        <picture>
          <source media="(max-width: 759px)" srcSet="/specimen/drawer-phone.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/specimen/drawer.webp" alt="A hen, a carp, a dog, a goat, a pig, a deer and a cow standing in a row on a field at dusk, at true relative scale." loading="lazy" decoding="async" />
        </picture>
        <figcaption>At true relative scale.</figcaption>
      </figure>
      <div className="sx-close-in">
        <Rise id="sx-close-h" text="A better understanding of life starts with the records that describe it." />
        <p className="sx-close-lede">Junewell connects an institution&apos;s records, applies models chosen for its question, and runs the programme that follows, with every source and decision kept.</p>
        <dl className="sx-who">
          {WHO.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        </dl>
        <ul className="sx-paths">
          <li><Link href="/contact?topic=deployment"><b>Deploy Junewell</b><span>For governments, public health and agricultural institutions.</span></Link></li>
          <li><Link href="/contact?topic=research"><b>Research with us</b><span>For scientists who want to study or validate with us.</span></Link></li>
          <li><Link href="/contact?topic=partnership"><b>Partner commercially</b><span>For animal health companies and data partners.</span></Link></li>
        </ul>
      </div>
    </section>
  );
}
