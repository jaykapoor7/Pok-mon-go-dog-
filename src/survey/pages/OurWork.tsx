/* /our-work: where the infrastructure is in use. Animal health and
   rabies prevention is the first deployment, and this page is the
   evidence for it: the ward with the work drawn on it, the partner
   organisations exactly as the record lists them, three product screens
   with their stages, what a deployment leaves behind, and an invitation
   to pilot. Every count comes from the partner list, and the two case
   studies are linked with only what STORIES says of them (name, city,
   relationship, summary); nothing is written about a partner that the
   record does not say. */

import { RELATIONSHIP_LABEL, STORIES, fieldPartnerStrip } from "@/sp3/customers";
import { arc } from "../geo";
import { FxCta, FxHero, FxPage, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { Scene, dogs, thing } from "../fx/Scene";
import { Spine } from "../fx/Spine";
import { OwBuild } from "./ow-build";
import { OwCoverage, OwField, OwReview, StageTag, app } from "./ow-running";
import "./ow.css";

const V = (i: number) => ({ ["--i" as string]: i });

/* what the deployment runs on, by stage, read from platforms.ts */
const RUNNING = [app("sangam", "Field Capture"), app("chakra", "Programme Management"), app("chakra", "Evidence Verification"), app("chakra", "Government Procurement")];

function DeployCard() {
  return (
    <div className="sy-card ow-card">
      <header><b>Animal health and rabies prevention</b></header>
      <p className="ow-card-sub">First deployment</p>
      <ul>{RUNNING.map((a, i) => <li key={a.name} style={V(i)}><span>{a.name}</span><StageTag stage={a.stage} /></li>)}</ul>
    </div>
  );
}

function Ledger() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const operational = partners.filter((p) => p.relationship === "operational").length;
  return (
    <div className="ow-field">
      <dl className="ow-counts">
        <div><dd>{partners.length}</dd><dt>partner organisations</dt></div>
        <div><dd>{cities}</dd><dt>cities</dt></div>
        <div><dd>{operational}</dd><dt>with a workspace and register on Junewell</dt></div>
      </dl>
      <ol className="ow-ledger">
        {partners.map((p, i) => (
          <li key={p.name}>
            <i aria-hidden>{String(i + 1).padStart(2, "0")}</i>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <span className="ow-logo" aria-hidden>{p.logo ? <img src={p.logo} alt="" loading="lazy" decoding="async" /> : p.name.replace(/^The /, "").charAt(0)}</span>
            <b>{p.name}</b>
            <span className="ow-city">{p.city}</span>
            <em>{RELATIONSHIP_LABEL[p.relationship]}</em>
          </li>
        ))}
      </ol>
      <Stories />
    </div>
  );
}

/* the two partners whose programmes are published as case studies, said only as customers.ts says them */
function Stories() {
  return (
    <section className="ow-stories" aria-labelledby="ow-stories-h">
      <header><h3 id="ow-stories-h">Case studies</h3><Go href="/customers">All case studies</Go></header>
      <ul>
        {STORIES.map((s) => (
          <li key={s.slug}>
            <b>{s.name}</b>
            <span className="ow-stories-m">{s.city} · {RELATIONSHIP_LABEL[s.relationship]}</span>
            <p>{s.summary}</p>
            <Go href={`/customers/${s.slug}`}>Read the case study<span className="ow-sr">: {s.name}</span></Go>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PILOTS: [string, string, string][] = [
  ["Municipal bodies", "Verify the work a funded programme claims, unit by unit, before it is accepted. Review by a paying office is ready for its first pilot office.", "Pilot"],
  ["Research groups", "Help define the governed datasets and methods that field records can support, with the agreement of the organisations that own them.", "Research opportunity"],
  ["Veterinary pharmaceutical teams", "Explore what longitudinal vaccination records could show about vaccines in the field. This is a research opportunity, not a product.", "Research opportunity"],
];

export function OurWorkPage() {
  const review = app("chakra", "Government Procurement"), approvals = app("chakra", "Approvals");
  return (
    <FxPage id="our-work">
      <FxHero name="Our work" eyebrow="Our first deployment: animal health and rabies prevention"
        title="Where we're putting intelligence to work."
        lede="Junewell's infrastructure is in the field today with partner organisations. Animal health is where it started."
        actions={<><Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn></>}
        visual={
          <Scene art="ward" eager sizes="(max-width: 960px) 110vw, 62vw" className="ow-hero" card={<DeployCard />}
            pins={(m) => [
              { at: [thing(m, "d-plot-1").at[0] - 30, thing(m, "d-plot-1").at[1] - 40], text: "Recorded on a phone", tone: "id", i: 3 },
              { at: [thing(m, "abc").at[0] + 150, thing(m, "abc").at[1] - 30], text: "Birth control centre", tone: "name", i: 5 },
              { at: [thing(m, "d-market-3").at[0], thing(m, "d-market-3").at[1] - 40], text: "Sterilised and vaccinated", i: 8 },
            ]}>
            {(m) => { const t = thing(m, "team-1"), d = thing(m, "d-plot-1"), a = thing(m, "abc"), v = thing(m, "van"); return <>
              <path className="fx-route is-blue" pathLength={1} d={arc(t.base, d.base, 0.4)} />
              <ellipse className="fx-ring" style={V(3)} cx={d.base[0]} cy={d.base[1]} rx="72" ry="44" />
              <path className="fx-route is-blue" style={V(4)} pathLength={1} d={arc(d.base, v.base, -0.22)} />
              <ellipse className="fx-ring is-neem" style={V(12)} cx={a.base[0]} cy={a.base[1]} rx="120" ry="74" />
              {dogs(m).filter((x) => x.tag === "notch").map((x, i) => <ellipse key={x.id} className="fx-ring is-neem" style={V(16 + i * 2)} cx={x.base[0]} cy={x.base[1]} rx="46" ry="28" />)}
              {dogs(m).filter((x) => x.tag !== "notch" && x.id !== "d-plot-1").map((x, i) => <ellipse key={x.id} className="fx-ring" style={V(18 + i * 2)} cx={x.base[0]} cy={x.base[1]} rx="30" ry="18.5" />)}
            </>; }}
          </Scene>
        } />

      <FxSec name="In the field" eyebrow="In the field" title="The organisations we work with."
        lede="Animal welfare organisations, each shown with its relationship to Junewell exactly as our records state it.">
        <Wrap><Ledger /></Wrap>
      </FxSec>

      <FxSec name="What is running" tone="tint" eyebrow="What is running" title="Three applications, each at its stage."
        lede="These are the product's own screens, shown with sample records. Live means it runs on real records today. In staging means no institution uses it yet." flush>
        <Spine label="What is running in the animal health deployment" steps={[
          { name: "Field capture", title: "Field capture", body: "Animals, visits and evidence are recorded on a phone where the work happens, with or without signal. This is live with partner organisations.", visual: <OwField />, more: <Go href="/for-ngos">For field operators</Go> },
          { name: "Verification of claimed work", title: "Verification of claimed work", body: `A paying office reviews each claimed unit against its evidence and contract rate, and accepts or returns it with a reason. ${review.name} and ${approvals.name} run on the demonstration site. No municipal office uses them yet, and Junewell does not process payments.`, visual: <OwReview />, more: <Go href="/solutions/procurement">How work is verified</Go> },
          { name: "Vaccination and coverage intelligence", title: "Vaccination and coverage intelligence", body: "Every recorded sterilisation and vaccination counts toward its ward. Counts by area and over time are live. A count is never presented as an estimate.", visual: <OwCoverage />, more: <Go href="/abc-operations">Animal health</Go> },
        ]} />
      </FxSec>

      <FxSec name="What deployments build" eyebrow="What deployments build" title="Each deployment leaves a longitudinal record."
        lede="The same animal, in the same place, followed over months. Records gathered this way, under governance, are what scientific research and vaccine intelligence could later draw on.">
        <Wrap><OwBuild /></Wrap>
      </FxSec>

      <FxSec name="Pilot with us" tone="tint" id="pilot" eyebrow="Pilot with us" title="Bring an institution, and a question."
        lede="We are looking for a small number of institutional pilots. Each starts with one programme and its existing records.">
        <Wrap>
          <ul className="ow-pilots">
            {PILOTS.map(([who, what, tag]) => <li key={who}><b>{who}</b><p>{what}</p><span className={`sy-st ${tag === "Pilot" ? "is-demo" : "is-research"}`}>{tag === "Pilot" ? "Ready for a first pilot" : tag}</span></li>)}
          </ul>
        </Wrap>
      </FxSec>

      <FxCta title="Put it to work with us." lede="Tell us what you run, fund or study, and how its records are kept today.">
        <Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn>
      </FxCta>
    </FxPage>
  );
}
