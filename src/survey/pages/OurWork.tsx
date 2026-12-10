/* /our-work: the proof. Animal health and rabies prevention is the
   first deployment, and the page shows it in use: the painted ward with
   three applications working on it, each at its stage; the partner
   organisations exactly as the record lists them, with the two published
   case studies; one animal's record on the painting, the longitudinal
   kind of record a deployment leaves, and what it could later support
   (clearly not yet); and the institutional pilots we are looking for.
   Every count comes from the partner list; nothing is said of a partner
   that customers.ts does not say. */

import { RELATIONSHIP_LABEL, STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { arc } from "../geo";
import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { dogs, manifest, thing } from "../fx/Scene";
import { STAGE_LABEL, platform } from "../platforms";
import { DOG } from "../story";
import type { CSSProperties } from "react";
import { Cam, Demo, Pin, Rows, Sec } from "./cw";
import { OwHero } from "./ow-hero";
import "./ow.css";

function Partners() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <Sec name="In the field" id="partners" tone="tint" eyebrow="In the field" title={`${partners.length} partners in ${cities} cities.`}
      lede="Animal welfare organisations, each listed with its relationship to Junewell exactly as our records state it.">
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
const research = platform("drishti").apps.find((a) => a.name === "Research Workspace")!;

function Record() {
  return (
    <Sec name="What deployments build" id="record" eyebrow="What deployments build" title="Every visit adds to the record."
      lede="The same animals in the same places, followed over months, held by the organisations that recorded them."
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
      <Rows className="ow-next" items={[
        { key: "research", name: "Scientific research", tag: <span className="sy-st is-ahead">{STAGE_LABEL[research.stage]}</span>, line: "Governed datasets with provenance, studied with the agreement of the organisations that hold them." },
        { key: "pharma", name: "Vaccine and pharmaceutical intelligence", tag: <span className="sy-st is-research">Research opportunity</span>, line: "What years of vaccination records could show about vaccines in the field. Not a product today." },
      ]} />
    </Sec>
  );
}

export function OurWorkPage() {
  const review = platform("chakra").apps.find((a) => a.name === "Government Procurement")!;
  return (
    <FxPage id="our-work">
      <div className="cw-page">
        <OwHero />
        <Partners />
        <Record />
        <Sec name="Pilot with us" id="pilot" eyebrow="Pilot with us" title="Bring an institution and a question."
          lede="We are looking for a few institutional pilots, each starting with one programme and its existing records.">
          <Rows cols={3} className="ow-pilots" items={[
            { key: "city", name: "Municipal bodies", tag: <span className="sy-st is-demo">{STAGE_LABEL[review.stage]}</span>, line: "Check the work a programme claims, unit by unit, before accepting it. No office uses this yet." },
            { key: "lab", name: "Research groups", tag: <span className="sy-st is-research">Research opportunity</span>, line: "Shape the governed datasets and methods that field records can support." },
            { key: "vet", name: "Veterinary pharmaceutical teams", tag: <span className="sy-st is-research">Research opportunity</span>, line: "Explore what longitudinal vaccination records could show. A research question, not a product." },
          ]} />
        </Sec>
        <FxCta title="Put it to work with us." lede="Tell us what you run, fund or study, and how its records are kept today.">
          <Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}
