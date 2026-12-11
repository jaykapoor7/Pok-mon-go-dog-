/* /customers and /customers/[slug] on the Junewell site: case studies.

   Everything here is read from src/sp3/customers.ts, which is checked
   against the database and the partners' own confirmation, and whose
   figures come only from the published programme archive. Nothing is
   added: no quote, no outcome, no figure that file does not carry. */

import Link from "next/link";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { RELATIONSHIP_LABEL, STORIES, fieldPartnerStrip, type Story } from "@/sp3/customers";
import { Btn, Crop, FxCta, FxHero, FxPage, FxSec, Wrap } from "../fx/parts";
import "./cs.css";

const n = (v: number | string) => Number(v).toLocaleString("en-IN");
const month = (iso: string | null) => (iso ? new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" }) : "Not recorded");

function Figures({ s, big = false }: { s: Story; big?: boolean }) {
  return (
    <div className={`cs-figs${big ? " is-big" : ""}`}>
      <dl>
        {s.results.map((r) => (
          <div key={r.label}>
            <dt>{r.label}</dt>
            <dd><b>{n(r.n)}</b><small>{r.note}</small></dd>
          </div>
        ))}
      </dl>
      <p>From {s.name}&rsquo;s own registers</p>
    </div>
  );
}

function Mark({ s }: { s: Story }) {
  return (
    <span className="cs-mark">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {s.logo ? <img src={s.logo} alt="" width={40} height={40} /> : <i aria-hidden>{s.name.charAt(4)}</i>}
      <span><b>{s.name}</b><small>{s.city} · {RELATIONSHIP_LABEL[s.relationship]}</small></span>
    </span>
  );
}

export function CaseStudiesPage() {
  const all = fieldPartnerStrip();
  const cities = new Set(all.map((p) => p.city)).size;
  const lead = STORIES[0];
  return (
    <FxPage id="case-studies">
      <FxHero name="Case studies" eyebrow="Case studies"
        title="Case studies"
        lede="Two partner organisations imported several years of programme registers into Junewell. Each figure on this page is a count from those registers."
        actions={<><Btn href="/our-work">Current deployments</Btn><Btn href="/contact" line>Work with us</Btn></>}
        visual={
          <div className="cs-hero">
            <Crop art="plot" focus={[0.5, 0.5]} zoom={1.3} ratio="5 / 4" />
            <div className="cs-hero-card"><Mark s={lead} /><Figures s={lead} /></div>
          </div>
        } />

      <FxSec name="Stories" eyebrow="Programmes" title="Partner programmes"
        lede="Each case study describes the records the organisation kept before, how it uses Junewell, and the programmes now on record.">
        <Wrap className="cs-list">
          {STORIES.map((s) => (
            <article key={s.slug} className="cs-row">
              <div className="cs-row-text">
                <Mark s={s} />
                <h3 className="sy-h3">{s.summary}</h3>
                <p className="sy-p">{s.problem}</p>
                <Link href={`/customers/${s.slug}`} className="sy-link">Read the case study<ArrowRight size={15} aria-hidden /></Link>
              </div>
              <Figures s={s} />
            </article>
          ))}
        </Wrap>
      </FxSec>

      <FxSec name="Partners" tone="tint" eyebrow="Partners" title={`${all.length} partner organisations in ${cities} cities`}
        lede="Each organisation is listed with its relationship to Junewell as our partner records state it.">
        <Wrap>
          <ul className="cs-ledger">
            {all.map((p) => {
              const story = STORIES.find((s) => s.name === p.name);
              return (
                <li key={p.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <span className="cs-ledger-logo">{p.logo ? <img src={p.logo} alt="" width={32} height={32} loading="lazy" /> : null}</span>
                  <b>{p.name}</b>
                  <span>{p.city}</span>
                  <span className="cs-ledger-rel">{RELATIONSHIP_LABEL[p.relationship]}</span>
                  {story ? <Link href={`/customers/${story.slug}`} className="sy-link">Case study<ArrowRight size={14} aria-hidden /></Link> : <span aria-hidden />}
                </li>
              );
            })}
          </ul>
        </Wrap>
      </FxSec>

      <FxCta title="Import your own registers" lede="A first import takes the register you already keep, in the format it is in.">
        <Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}

export function CaseStudyPage({ s }: { s: Story }) {
  return (
    <FxPage id="case-study">
      <FxHero name={s.name} eyebrow={<Link href="/customers" className="cs-back"><ArrowLeft size={14} aria-hidden />Case studies</Link>}
        title={s.name} lede={s.summary}
        actions={<p className="cs-rel">{s.city} · {RELATIONSHIP_LABEL[s.relationship]}</p>}
        visual={<div className="cs-hero is-figs"><Figures s={s} big /></div>} />

      <FxSec name="The problem" eyebrow="Before Junewell" title="Records before Junewell" lede={s.problem}>
        <Wrap>
          <div className="cs-how">
            <h3 className="sy-h3">How Junewell is used</h3>
            <ul>{s.how.map((h) => <li key={h}><Check size={16} aria-hidden />{h}</li>)}</ul>
          </div>
        </Wrap>
      </FxSec>

      <FxSec name="Programmes" tone="tint" eyebrow="Programmes" title="Programmes on record"
        lede="Each programme is listed with its period and the number of animals recorded.">
        <Wrap>
          <div className="cs-table" role="region" aria-label="Programmes on record" tabIndex={0}>
            <table>
              <thead><tr><th scope="col">Programme</th><th scope="col">Period</th><th scope="col">Animals recorded</th></tr></thead>
              <tbody>{s.programmes.map((p) => (
                <tr key={p.id}>
                  <td><Link href={`/city/programmes/${p.id}`}>{p.name}</Link></td>
                  <td>{month(p.starts_on)} to {month(p.ends_on)}</td>
                  <td>{n(p.animals_recorded)}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          {s.limits.map((l) => <p key={l} className="cs-limit">{l}</p>)}
        </Wrap>
      </FxSec>

      <FxCta title="Import your own registers" lede="A first import takes the register you already keep, in the format it is in.">
        <Btn href="/contact">Work with us</Btn><Btn href="/customers" line>All case studies</Btn>
      </FxCta>
    </FxPage>
  );
}
