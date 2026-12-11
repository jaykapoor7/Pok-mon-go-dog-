/* /our-story: who Junewell is. The hero states the company and stands on
   the plot where a street animal is first recorded, since that report is
   where the product began; one section follows the product from that
   report to the four platforms. Nothing is said here about founders,
   funding or team. */

import type { CSSProperties } from "react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { arc } from "../geo";
import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { dogs, manifest, thing } from "../fx/Scene";
import { Cam, Demo, Hero, Pin, Rows, Sec } from "./cw";
import "./co.css";

/* cw.tsx is a client module, so this server page keeps its own stagger helper */
const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* the plot: where a street animal is first recorded */
const PM = manifest("plot");
const stray = thing(PM, "d-plot-1"), team = thing(PM, "team-1");

export function CompanyPage() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  return (
    <FxPage id="company">
      <div className="cw-page">
        <Hero name="Company" className="co-hero" eyebrow="About Junewell"
          title="About Junewell"
          lede={`Junewell Technologies Private Limited builds data and intelligence infrastructure for animal welfare, scientific research and public health. The company is based in India. It began as StrayPaw, a service for reporting street animals in need, and canine health is its first applied use case: ${partners.length} partner organisations in ${cities} cities use the product today.`}
          actions={<><Btn href="/contact">Get in touch</Btn><Btn href="/our-work" line>Our work</Btn></>}
          art={
            <Cam art="plot" w={PM.w} h={PM.h} eager view={[0.56, 0.56, 1.3]} sizes="(max-width: 960px) 110vw, 62vw" className="co-plot fx-scene"
              alt="A painted vacant plot with a field team and several street dogs."
              svg={<>
                {dogs(PM).map((d, k) => <ellipse key={d.id} className={`fx-ring${d.id === stray.id ? " is-fill" : ""}`} style={V(k + 2)} cx={d.base[0]} cy={d.base[1]} rx={d.id === stray.id ? 16 : 34} ry={d.id === stray.id ? 10 : 21} />)}
                <ellipse className="fx-ring" style={V(1)} cx={stray.base[0]} cy={stray.base[1]} rx="64" ry="40" />
                <path className="fx-route is-blue" style={V(1)} pathLength={1} d={arc(team.base, stray.base, 0.5)} />
              </>}
              pins={<>
                <Pin at={[team.at[0] - 30, team.at[1] - 16]} w={PM.w} h={PM.h} name i={1}>Field team</Pin>
                <Pin at={[stray.base[0] + 56, stray.base[1] - 50]} w={PM.w} h={PM.h} tone="id" i={3}>Report</Pin>
              </>}
              cards={
                <div className="sy-card cw-card co-plot-card">
                  <header><b>Report</b><Demo /></header>
                  <dl>
                    <div><dt>Animal</dt><dd>Dog, adult</dd></div>
                    <div><dt>Place</dt><dd>Vacant plot</dd></div>
                    <div><dt>Photo</dt><dd>Attached</dd></div>
                  </dl>
                </div>
              } />
          } />

        <Sec name="History" id="began" tone="tint" eyebrow="History" title="From StrayPaw to Junewell"
          lede="Each stage of the product was built because the one before it produced records that someone else needed to use."
          more={<><Go href="/platform">Platform architecture</Go><Go href="/roadmap">Product roadmap</Go></>}>
          <Rows cols={4} className="co-began" items={[
            { key: "report", name: "1. Public reports", line: "StrayPaw let a member of the public report a street animal that needed help, with a photograph and a location." },
            { key: "record", name: "2. Organisation workspaces", line: "The organisations answering those reports needed each animal's care history to continue across visits and staff." },
            { key: "review", name: "3. Review and questions", line: "Funders needed to check the recorded work, and coordinators wanted to ask questions of the same records." },
            { key: "base", name: "4. A shared record model", line: "Identity, provenance and permissions were moved into one model that is independent of animal health, and the company was renamed Junewell." },
          ]} />
        </Sec>

        <FxCta title="Contact Junewell" lede="Tell us what your institution runs, funds or studies.">
          <Btn href="/demo">Request a demo</Btn><Btn href="/partner-apply" line>Partner with us</Btn><Btn href="/contact" line>Get in touch</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}
