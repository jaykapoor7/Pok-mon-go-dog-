/* /our-story: company and mission. What Junewell is for, where it
   starts and why, how it began, where it stands (counted from
   platforms.ts), and the rules it works by. Field partners are named
   only from the list the customers page keeps. */

import Link from "next/link";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Painting } from "../Painting";
import { Glyph, StageMark } from "../PlatformBits";
import { PLATFORMS, STAGES } from "../platforms";
import { Btn, Close, Facts, Go, Hero, Page, Sec } from "./parts";

function Tally() {
  const all = PLATFORMS.flatMap((p) => p.apps);
  return (
    <table className="sy-tally">
      <caption>Applications in each platform, counted by stage</caption>
      <thead><tr><th scope="col"><span className="sy-m">Platform</span></th>{STAGES.map((s) => <th key={s.id} scope="col"><StageMark stage={s.id} /></th>)}</tr></thead>
      <tbody>
        {PLATFORMS.map((p) => (
          <tr key={p.id} data-pf={p.id}>
            <th scope="row"><Link href={p.href}><Glyph id={p.id} size={28} />{p.name}</Link></th>
            {STAGES.map((s) => { const n = p.apps.filter((a) => a.stage === s.id).length; return <td key={s.id} className={n ? undefined : "is-zero"}>{n}<small>of {p.apps.length}</small></td>; })}
          </tr>
        ))}
        <tr>
          <th scope="row"><span className="sy-m">All four</span></th>
          {STAGES.map((s) => <td key={s.id}>{all.filter((a) => a.stage === s.id).length}<small>of {all.length}</small></td>)}
        </tr>
      </tbody>
    </table>
  );
}

export function CompanyPage() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <Page id="company">
      <Hero name="Company"
        title="Institutions should be able to see the world they answer for."
        lede="Junewell connects data, operations and artificial intelligence so institutions can understand the world and act on it.">
        <Btn href="/contact">Get in touch</Btn><Btn href="/platform" line>How it is built</Btn>
      </Hero>
      <div className="sy-pg-pano" aria-hidden><Painting name="panorama" sizes="(max-width: 900px) 1500px, 118vw" /></div>

      <Sec n={2} name="Mission" title="The record is scattered. The decision is not."
        lede="A city's animals, its bite cases and the programmes it pays for are recorded by different institutions, in different registers, for different reasons. The person who must decide sees none of it whole.">
        <p className="sy-pg-say">We build the shared record those institutions can each work on, <em>and the tools to understand it and act on it,</em> without any of them giving up what is theirs.</p>
      </Sec>

      <Sec n={3} name="Where we start" tone="tint" title="One domain first, on a foundation built for more."
        lede="Animal health, rabies and municipal programmes are the first domain Junewell is built in. They are not the whole company. The four platforms and the foundation under them are general.">
        <Facts items={[
          ["Why this domain", "The work is real, funded with public money and paid by the unit, and its records are split across operators, hospitals, laboratories and municipal offices."],
          ["Where it is bought", "Government procurement is the commercial entry point: an office that can check each unit before it accepts it. It is the start, not the whole of what Junewell does."],
          ["What comes after", "Environmental health and the rest of One Health follow on the same foundation. No other domain is being built or sold today."],
        ]} />
        <p className="sy-data-more"><Go href="/solutions/procurement">Procurement and verification</Go><Go href="/for-hospitals">Public health and rabies</Go><Go href="/abc-operations">Animal population management</Go></p>
      </Sec>

      <Sec n={4} name="How it began" title="It began as a way to report a street animal."
        lede="Junewell was first called StrayPaw: a community tool for reporting an animal that needed help. The reports showed a wider problem. Observations, case notes and care histories did not carry from one person or organisation to the next.">
        <Facts cols={2} items={[
          ["From a report to a record", "The product grew into workspaces for the organisations doing the work, then into review for the offices that fund it, and an assistant that works on the same records."],
          ["From a product to a foundation", "The same needs kept returning: one identity, the source of every line, who may see what, and who decided. Those became the foundation, and the company became Junewell."],
        ]} />
      </Sec>

      <Sec n={5} name="Where it stands" note="Counted from the application list" tone="tint"
        title="An early company, and it says so."
        lede="Every application named on this site carries one of four stages. This is the count today. Nothing in staging, in development or in research is presented as available.">
        <Tally />
        <div className="sy-partners">
          <h3 className="sy-m"><b>{partners.length}</b> field partners in <b>{cities}</b> cities work with Junewell today</h3>
          <ul>{partners.map((p) => <li key={p.name}>{p.name}<small>{p.city}</small></li>)}</ul>
          <Go href="/customers" small>In what capacity</Go>
        </div>
        <p className="sy-s sy-stage-note">Junewell holds no ISO 27001, SOC 2 or government empanelment, and no municipal office has adopted the product or accepted a package on it. Records imported from partners are labelled as imported, and are not presented as independently verified.</p>
      </Sec>

      <Sec n={6} name="How we work" title="Four rules that hold in every platform.">
        <Facts cols={4} items={[
          ["Nothing is invented", "No estimated figure, generated record or assumed result. Every number opens to the records under it."],
          ["Unknown is shown as unknown", "What no source holds is drawn as not recorded. It is never shown as zero, or as fine."],
          ["People decide", "Kaju prepares. A person confirms. Kaju cannot authorise a procedure, accept a report or approve a payment."],
          ["Institutions own their records", "Hosting a record gives Junewell no ownership of it. Use is set by contract and enforced by permission."],
        ]} />
      </Sec>

      <Close n={7} title="Built in India, for the people who do the work."
        lede="Junewell Technologies Private Limited is an early company. If you run a programme, fund one or study one, we would like to hear how you keep its records today.">
        <Btn href="/demo">Book a demo</Btn><Btn href="/partner-apply" line>Partner with us</Btn>
      </Close>
    </Page>
  );
}
