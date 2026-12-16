/* The first application, and a way in.

   Figures: animal records, cities and organisations are Junewell's own counts
   (December 2026); the record count includes historical registers imported
   from partners. Rescue requests and partners are read from the partner
   records the site publishes (src/sp3/customers.ts). Studies and archive
   datasets come from the research catalogue (src/sp4/research/catalogue.ts),
   with their own statuses. */

import Link from "next/link";
import { STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { DATASETS, PROJECTS, STATUS_LABEL } from "@/sp4/research/catalogue";
import { Phones } from "@/survey/FieldSheet";

const n = (v: number) => v.toLocaleString("en-IN");

export function Evidence() {
  const lead = STORIES.find((s) => s.relationship === "operational");
  const requests = lead?.results[0]?.n ?? 0;
  const partners = fieldPartnerStrip();
  const holders = Array.from(new Set(DATASETS.filter((d) => d.programmeId).map((d) => d.holder.split(" / ")[0])));
  const figures: [string, string][] = [
    ["30,000+", "animal records across 28 cities, including historical registers imported from partners"],
    ["20", "animal welfare organisations onboarded"],
    ...(requests ? [[n(requests), "rescue requests documented in one partner's register"] as [string, string]] : []),
  ];
  return (
    <section className="ex-ev" id="evidence" aria-labelledby="ex-ev-h">
      <div className="ex-ev-in">
        <div className="ex-ev-head">
          <p className="ex-ev-first">Where Junewell runs today</p>
          <h2 id="ex-ev-h">Canine health and rabies prevention in India.</h2>
          <p className="ex-ev-lede">Animal welfare organisations run vaccination, sterilisation and rescue on Junewell. Each programme adds connected records of individual animals, their care and their places: the baseline for measuring coverage and outcomes over years.</p>
        </div>
        <dl className="ex-ev-figs">
          {figures.map(([v, k]) => (<div key={k}><dt>{v}</dt><dd>{k}</dd></div>))}
        </dl>
        <div className="ex-ev-body">
          <figure className="ex-ev-stage">
            <Phones />
            <figcaption>The field app, used on the street. Demo data.</figcaption>
          </figure>
          <div className="ex-ev-q">
            <h3>What this work is testing</h3>
            <dl>
              <div><dt>Preliminary</dt><dd>Recognising individual dogs from photographs, without tags. The right animal ranked first in 63% of trials on simulated data; not yet tested in the field.</dd></div>
              <div><dt>Open question</dt><dd>Does vaccination coverage measured area by area predict bite cases? The question a municipal pilot would test.</dd></div>
              <div><dt>Open question</dt><dd>Which mix of sterilisation and vaccination keeps a population protected longest, measured on the same animals over years.</dd></div>
            </dl>
            <Link className="ex-link" href="/our-work">Our work in canine health</Link>
          </div>
        </div>
        <div className="ex-ev-research" aria-labelledby="ex-ev-r">
          <div>
            <h3 id="ex-ev-r">Research</h3>
            <p>Studies run on the records Junewell keeps. For methods work we also hold reference copies of published datasets from {holders.join(", ").replace(/, ([^,]*)$/, " and $1")}, on their holders&apos; terms.</p>
            <Link className="ex-link" href="/research">Research and methodology</Link>
          </div>
          <ul>
            {PROJECTS.map((p) => (
              <li key={p.title}><span className={`ex-st is-${p.status}`}>{STATUS_LABEL[p.status]}</span><b>{p.title}</b></li>
            ))}
          </ul>
        </div>
        <div className="ex-ev-partners" aria-labelledby="ex-ev-p">
          <h3 id="ex-ev-p">Field partners</h3>
          <ul>
            {partners.map((p) => (
              <li key={p.name}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : <i aria-hidden="true">{p.name.split(" ").filter((w) => /^[A-Z]/.test(w)).slice(0, 2).map((w) => w[0]).join("")}</i>}
                <span><b>{p.name}</b><small>{p.city}</small></span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

export function Close() {
  return (
    <section className="ex-close" aria-labelledby="ex-close-h">
      <div className="ex-close-in">
        <h2 id="ex-close-h">Bring us a question and the records behind it.</h2>
        <p>Junewell connects an institution&apos;s records, applies the models its question needs, and runs the programme that follows, with every source and decision kept.</p>
        <ul className="ex-paths">
          <li><Link href="/contact?topic=deployment"><b>Deploy Junewell</b><span>Governments, public health and agricultural institutions.</span></Link></li>
          <li><Link href="/contact?topic=research"><b>Research with us</b><span>Scientists who want to study or validate with us.</span></Link></li>
          <li><Link href="/contact?topic=partnership"><b>Partner commercially</b><span>Animal health companies and data partners.</span></Link></li>
        </ul>
      </div>
    </section>
  );
}
