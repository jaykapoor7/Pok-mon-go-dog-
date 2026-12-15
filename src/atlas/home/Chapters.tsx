/* The homepage after the landscape story: the method and the first
   application's evidence, who the system is for, and a way in.

   Figures: animal records, cities and organisations are Junewell's own
   counts (December 2026); the record count includes imported historical
   registers. Rescue requests and partners are read from the partner
   records the site publishes (src/sp3/customers.ts). The re-identification
   figure is the model library's evaluation on simulated data. */

import Link from "next/link";
import { STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { Phones } from "@/survey/FieldSheet";

const METHOD: [string, string][] = [
  ["Question", "A decision an institution has to make, stated so that it can be tested."],
  ["Baseline", "What is known before anything changes, and how well it is known."],
  ["Integrate", "Every source joined, with its provenance and its gaps kept."],
  ["Model", "An analysis chosen for the question, its assumptions written down."],
  ["Intervene", "The programme runs through the same system, so what was done is recorded."],
  ["Measure", "Outcomes recorded against the baseline."],
  ["Validate", "Models checked against what happened, then revised."],
];

const n = (v: number) => v.toLocaleString("en-IN");

export function Evidence() {
  const lead = STORIES.find((s) => s.relationship === "operational");
  const requests = lead?.results[0]?.n ?? 0;
  const partners = fieldPartnerStrip();
  const findings: { kind: "Observed" | "Preliminary" | "Open question"; text: string }[] = [
    { kind: "Observed", text: "30,000+ animal records across 28 cities, including historical registers imported from partners." },
    { kind: "Observed", text: "20 animal welfare organisations onboarded." },
    ...(requests ? [{ kind: "Observed" as const, text: `${n(requests)} rescue requests documented in one partner's register.` }] : []),
    { kind: "Preliminary", text: "Re-identifying dogs from photographs: the right animal ranked first in 63% of trials on simulated data. Not yet tested in the field." },
    { kind: "Open question", text: "Does vaccination coverage measured ward by ward predict bite cases? The question a municipal pilot would test." },
  ];
  return (
    <section className="at-ev" id="evidence" aria-labelledby="at-ev-h">
      <div className="at-wrap">
        <h2 id="at-ev-h">Understanding must be grounded in evidence.</h2>
        <p className="at-lead">Every deployment starts from a question and ends with a measured result.</p>
        <ol className="at-method">
          {METHOD.map(([t, d]) => (<li key={t}><b>{t}</b><span>{d}</span></li>))}
        </ol>

        <article className="at-case" aria-labelledby="at-case-h">
          <div className="at-case-copy">
            <p className="at-kicker">First application</p>
            <h3 id="at-case-h">Canine health and rabies prevention in India.</h3>
            <p>Animal welfare organisations run vaccination, sterilisation and rescue programmes on Junewell. Each programme adds connected records of individual animals, their care and their places, the foundation for measuring coverage and outcomes over time.</p>
            <dl className="at-findings">
              {findings.map((f) => (
                <div key={f.text} className={`is-${f.kind.toLowerCase().replace(" ", "-")}`}><dt>{f.kind}</dt><dd>{f.text}</dd></div>
              ))}
            </dl>
            <Link className="at-link" href="/our-work">Our work in canine health</Link>
          </div>
          <div className="at-case-stage">
            <Phones />
            <p className="at-tag">The field app. Demo data.</p>
          </div>
        </article>

        <div className="at-partners" aria-labelledby="at-partners-h">
          <h3 id="at-partners-h">Field partners</h3>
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

const WHO: [string, string][] = [
  ["Governments", "Run surveillance and vaccination programmes across districts, and verify what was delivered."],
  ["Public health institutions", "See where zoonotic risk is rising, and coordinate prevention with veterinary services."],
  ["Dairy cooperatives and producers", "Follow herd health over time, and act before disease costs a season's milk."],
  ["Agricultural enterprises", "Track flock and herd health across farms, and anticipate operational risk."],
  ["Animal health companies", "Understand disease patterns and the real-world use of vaccines and medicines, with governed data."],
  ["Research institutions", "Bring datasets together, run studies, and develop and validate models."],
  ["Veterinary networks", "Keep longitudinal records of animals and populations across clinics."],
  ["Insurers", "Assess animal health risk with validated, governed evidence."],
  ["Animal welfare and conservation organisations", "Know their populations, set priorities and measure outcomes."],
];

export function Institutions() {
  return (
    <section className="at-who" aria-labelledby="at-who-h">
      <div className="at-wrap">
        <div className="at-who-head">
          <h2 id="at-who-h">Built for consequential decisions.</h2>
          <p>The institutions the system is designed for, and the decisions it supports. Today it is used by animal welfare organisations.</p>
        </div>
        <dl className="at-who-list">
          {WHO.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
        </dl>
      </div>
    </section>
  );
}

export function Closing() {
  return (
    <section className="at-close" aria-labelledby="at-close-h">
      <picture className="at-close-img" aria-hidden="true">
        <source media="(max-width: 759px)" srcSet="/atlas/hero/close-phone.avif" type="image/avif" />
        <source srcSet="/atlas/hero/close-desktop.avif" type="image/avif" />
        <img src="/atlas/hero/close-desktop.webp" alt="" loading="lazy" decoding="async" />
      </picture>
      <div className="at-wrap at-close-in">
        <h2 id="at-close-h">Better understanding. Earlier intervention. Healthier lives.</h2>
        <ul className="at-paths">
          <li><Link href="/contact?topic=deployment"><b>Institutional deployments</b><span>For governments, public health and agricultural institutions.</span></Link></li>
          <li><Link href="/contact?topic=research"><b>Scientific collaborations</b><span>For researchers who want to study or validate with us.</span></Link></li>
          <li><Link href="/contact?topic=partnership"><b>Commercial partnerships</b><span>For animal health companies and data partners.</span></Link></li>
        </ul>
      </div>
    </section>
  );
}
