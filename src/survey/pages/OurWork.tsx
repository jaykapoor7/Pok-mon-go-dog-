/* /our-work: the first deployment, animal health. The painted ward with
   three applications in use; partners and usage, with company figures
   kept apart from figures read from partner records; what a deployment
   records over time and who owns it; and the pilots we are looking for.
   Every partner count comes from customers.ts. */

import { RELATIONSHIP_LABEL, STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { arc } from "../geo";
import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { dogs, manifest, thing } from "../fx/Scene";
import { DOG } from "../story";
import type { CSSProperties } from "react";
import { Cam, Demo, Pin, Rows, Sec } from "./cw";
import { OwHero } from "./ow-hero";
import "./ow.css";

const n = (v: number) => v.toLocaleString("en-IN");

/* Usage. Company figures and the figures read from partner records are
   two separate groups, sourced the way home/Field.tsx sources them. */
function Partners() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const lead = STORIES.find((s) => s.relationship === "operational");
  const requests = lead?.results[0];
  return (
    <Sec name="Partners and usage" id="partners" tone="tint" eyebrow="Partners and usage" title="Partner organisations and usage"
      lede="Animal welfare organisations use Junewell to record rescues, sterilisations and vaccinations. Each is listed with its relationship to Junewell as our partner records state it.">
      <div className="ow-figs">
        <dl aria-label="Company figures">
          <dt>Company figures</dt>
          <dd><b>20</b><span>NGOs onboarded</span></dd>
          <dd><b>3</b><span>Daily users</span></dd>
        </dl>
        <dl aria-label="Verified from partner records">
          <dt>Verified from partner records</dt>
          <dd><b>{n(partners.length)}</b><span>Field partners with records</span></dd>
          <dd><b>{n(cities)}</b><span>Cities</span></dd>
          {lead && requests ? <dd><b>{n(requests.n)}</b><span>Rescue requests documented by {lead.name}, {lead.city}</span></dd> : null}
        </dl>
      </div>
      {/* on a phone the strip scrolls sideways, so the region takes focus for the keyboard */}
      <div className="ow-partners-row" role="region" aria-label="Field partners" tabIndex={0}>
      <ul className="ow-partners">
        {partners.map((p) => (
          <li key={p.name}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="ow-logo" aria-hidden>{p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : <i>{p.name.charAt(0)}</i>}</span>
            <b>{p.name}</b>
            <span>{p.city} · {RELATIONSHIP_LABEL[p.relationship].split(" · ")[0]}</span>
          </li>
        ))}
      </ul>
      </div>
      <p className="ow-stories">
        <span>Case studies</span>
        {STORIES.map((s, i) => <span key={s.slug}>{i ? <i aria-hidden> · </i> : null}<a className="sy-link" href={`/customers/${s.slug}`}>{s.name}, {s.city}</a></span>)}
        <Go href="/customers">All case studies</Go>
      </p>
    </Sec>
  );
}

/* cw.tsx is a client module, so this server page keeps its own stagger helper */
const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* the banyan, where DOG lives: one animal's record on the painting */
const B = manifest("banyan");
const her = thing(B, "d-banyan-3"), tree = thing(B, "banyan"), team = thing(B, "team-1");

function Record() {
  return (
    <Sec name="Longitudinal records" id="record" eyebrow="Longitudinal records" title="What a deployment records over time"
      lede="A field team identifies an animal once, by photograph, location and ear notch, and each later visit is written to that same record with its date, place and the person who made it. After a year a programme holds repeated observations of the same animals, sites and interventions, each traceable to the visit that produced it."
      art={
        <Cam art="banyan" w={B.w} h={B.h} view={[0.5, 0.5, 1]} sizes="(max-width: 960px) 110vw, 58vw" className="ow-rec fx-scene"
          svg={<>
            <ellipse className="fx-area is-hatch" cx={tree.base[0] + 40} cy={tree.base[1] + 70} rx="330" ry="205" />
            {dogs(B).map((d, k) => <ellipse key={d.id} className={`fx-ring${d.tag === "notch" ? " is-neem" : ""}`} style={V(k + 2)} cx={d.base[0]} cy={d.base[1]} rx={d.id === her.id ? 40 : 26} ry={d.id === her.id ? 25 : 16} />)}
            {[0, 1, 2].map((k) => <ellipse key={k} className="fx-ring ow-rec-visit" style={V(12 + k * 3)} cx={her.base[0]} cy={her.base[1]} rx={58 + k * 26} ry={36 + k * 16} />)}
            <path className="fx-route is-blue" style={V(2)} pathLength={1} d={arc(team.base, her.base, 0.3)} />
          </>}
          pins={<>
            <Pin at={[tree.at[0] - 40, tree.at[1] + 30]} w={B.w} h={B.h} name i={1}>The banyan</Pin>
            <Pin at={[her.base[0] + 40, her.base[1] - 44]} w={B.w} h={B.h} tone="id" i={3}>{DOG.id}</Pin>
          </>}
          cards={
            <div className="sy-card cw-card ow-rec-card">
              <header><b className="sy-code">{DOG.id}</b><Demo /></header>
              <p>{DOG.what}, {DOG.place.toLowerCase()}</p>
              <ol className="ow-time">
                <li style={V(1)}><time>{DOG.sterilised}</time><span>Sterilised and vaccinated</span></li>
                <li style={V(2)}><time>{DOG.released}</time><span>Released</span></li>
                <li style={V(3)} className="is-due"><time>{DOG.due}</time><span>Booster due</span></li>
              </ol>
            </div>
          } />
      }>
      <div className="ow-uses">
        <p>Repeated observations support analyses that a single count cannot: the interval between vaccination and booster for each animal, the change in sterilised share at one site from season to season, and the outcome of an intervention at the sites where it was applied.</p>
        <p>The organisation that records the data owns it. A research group or a commercial team works on those records under terms the owner sets, with the source of every value shown.</p>
        <p className="ow-uses-go"><Go href="/research">Research and partnerships</Go><Go href="/data-governance">Data governance</Go></p>
      </div>
    </Sec>
  );
}

export function OurWorkPage() {
  return (
    <FxPage id="our-work">
      <div className="cw-page">
        <OwHero />
        <Partners />
        <Record />
        <Sec name="Pilots" id="pilot" eyebrow="Pilots" title="Pilots we are looking for"
          lede="Each pilot starts with one programme and the records it already keeps.">
          <Rows cols={3} className="ow-pilots" items={[
            { key: "city", name: "Municipal bodies", line: "A funding office reviews a month of sterilisation and vaccination claims against the field record behind each one. The review workflow runs on demonstration records and has not yet been used by a municipal office." },
            { key: "lab", name: "Research groups", line: "An epidemiology or ecology group defines the cohort, the variables and the access terms for a study on partner records." },
            { key: "vet", name: "Veterinary pharmaceutical teams", line: "A vaccine or therapeutics team specifies what field evidence it needs, such as booster intervals or batch-level follow-up, so that programmes can begin recording it." },
          ]} />
        </Sec>
        <FxCta title="Start a pilot" lede="Tell us which programme you run, fund or study, and how its records are kept today.">
          <Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}
