/* /our-story: who Junewell is, in a few lines. The connected world with
   the first domain's institutions joined to one record, and the company
   stated plainly beside it; how it began, on the plot where a street
   animal is first recorded; and where the company stands, said as the
   record says it. Every fact here was on the previous page: nothing is
   added about founders, funding, team or history. */

import type { CSSProperties } from "react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { arc } from "../geo";
import { Btn, FxCta, FxPage, Go } from "../fx/parts";
import { dogs, manifest, thing } from "../fx/Scene";
import worldJson from "../art/world.json";
import { STAGE_LABEL } from "../platforms";
import { Cam, Demo, Hero, Pin, Rows, Sec } from "./cw";
import "./co.css";

/* cw.tsx is a client module, so this server page keeps its own stagger helper */
const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* the world: where the first domain's institutions stand, each holding part of one record */
type Spot = { id: string; base: number[]; at: number[] };
const WM = worldJson as unknown as { w: number; h: number; places: Spot[] };
const WP = (id: string) => WM.places.find((p) => p.id === id)!;
const HUB = WP("vetcentre");
const HELD = [WP("office"), WP("hospital"), WP("lab")];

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
          title="We build data and intelligence infrastructure."
          lede="Junewell connects real-world data and turns it into institutional action, starting with animal health."
          actions={<><Btn href="/contact">Get in touch</Btn><Btn href="/platform" line>How it is built</Btn></>}
          art={
              <Cam art="world" w={WM.w} h={WM.h} eager view={[0.6, 0.46, 1.32]} sizes="(max-width: 960px) 110vw, 62vw" className="co-cam fx-scene"
                alt="A painted world seen from above: a city with its hospital, office and veterinary centre, a research campus, a river and farmland."
                svg={<>
                  {HELD.map((p, k) => <path key={p.id} className="fx-route is-blue" style={V(k)} pathLength={1} d={arc(p.base, HUB.base, 0.36)} />)}
                  {HELD.map((p, k) => <ellipse key={p.id} className="fx-ring" style={V(k + 3)} cx={p.base[0]} cy={p.base[1]} rx="96" ry="60" />)}
                  <ellipse className="fx-ring is-neem" style={V(1)} cx={HUB.base[0]} cy={HUB.base[1]} rx="130" ry="80" />
                </>}
                pins={<>
                  <Pin at={[HUB.base[0], HUB.base[1] - 96]} w={WM.w} h={WM.h} name i={2}>Animal health</Pin>
                  <Pin at={[WP("office").base[0] + 20, WP("office").base[1] - 76]} w={WM.w} h={WM.h} name i={4} className="co-minor">Office</Pin>
                  <Pin at={[WP("hospital").base[0] - 10, WP("hospital").base[1] - 76]} w={WM.w} h={WM.h} name i={5} className="co-minor">Hospital</Pin>
                  <Pin at={[WP("lab").base[0], WP("lab").base[1] - 76]} w={WM.w} h={WM.h} name i={6} className="co-minor">Laboratory</Pin>
                </>}
                cards={
                  <div className="sy-card cw-card co-card">
                    <header><b>Junewell</b></header>
                    <dl>
                      <div><dt>Builds</dt><dd>Data and intelligence infrastructure</dd></div>
                      <div><dt>First domain</dt><dd>Animal health <span className="sy-st is-live">{STAGE_LABEL.live}</span></dd></div>
                      <div><dt>In the field</dt><dd>{partners.length} organisations, {cities} cities</dd></div>
                      <div><dt>Built in</dt><dd>India</dd></div>
                    </dl>
                  </div>
                } />
          } />

        <Sec name="Where it began" id="began" eyebrow="Where it began" title="It began with one street animal."
          lede="It began as StrayPaw, a way to report a street animal in need, and grew into Junewell."
          art={
            <Cam art="plot" w={PM.w} h={PM.h} view={[0.56, 0.56, 1.3]} sizes="(max-width: 960px) 110vw, 58vw" className="co-plot fx-scene"
              svg={<>
                {dogs(PM).map((d, k) => <ellipse key={d.id} className={`fx-ring${d.id === stray.id ? " is-fill" : ""}`} style={V(k + 2)} cx={d.base[0]} cy={d.base[1]} rx={d.id === stray.id ? 16 : 34} ry={d.id === stray.id ? 10 : 21} />)}
                <ellipse className="fx-ring" style={V(1)} cx={stray.base[0]} cy={stray.base[1]} rx="64" ry="40" />
                <path className="fx-route is-blue" style={V(1)} pathLength={1} d={arc(team.base, stray.base, 0.5)} />
              </>}
              pins={<>
                <Pin at={[team.at[0] - 30, team.at[1] - 16]} w={PM.w} h={PM.h} name i={1}>Field team</Pin>
                <Pin at={[stray.base[0] + 56, stray.base[1] - 50]} w={PM.w} h={PM.h} tone="id" i={3}>One report</Pin>
              </>}
              cards={
                <div className="sy-card cw-card co-plot-card">
                  <header><b>Report</b><Demo /></header>
                  <dl>
                    <div><dt>Animal</dt><dd>Dog, adult</dd></div>
                    <div><dt>Place</dt><dd>The vacant plot</dd></div>
                    <div><dt>Photo</dt><dd>Attached</dd></div>
                  </dl>
                </div>
              } />
          }>
          <Rows className="co-began" items={[
            { key: "report", name: "A report", line: "A way to report a street animal that needed help." },
            { key: "record", name: "A record", line: "Workspaces for the organisations doing the work, so a care history carries on." },
            { key: "review", name: "A review", line: "Review for the offices that fund the work, and an assistant on the same records." },
            { key: "base", name: "A foundation", line: "One identity, the source of every line, who may see what. That became Junewell." },
          ]} />
        </Sec>

        <Sec name="Where it stands" id="stands" tone="tint" eyebrow="Where Junewell stands" title="An early company, plainly stated."
          lede={`Field operations are live with ${partners.length} partner organisations in ${cities} cities, and every application here carries its stage.`}
          more={<><Go href="/our-work">Current deployments</Go><Go href="/data-governance">What is in place, and what is not</Go></>}>
          <Rows cols={4} items={[
            { key: "live", name: "Field operations", tag: <span className="sy-st is-live">{STAGE_LABEL.live}</span>, line: "Capture, care records and evidence, with partner organisations." },
            { key: "staging", name: "Review by a paying office", tag: <span className="sy-st is-demo">{STAGE_LABEL.staging}</span>, line: "Runs on demonstration records. No municipal office has adopted it." },
            { key: "imported", name: "Imported registers", line: "Labelled as imported, not presented as independently verified." },
            { key: "held", name: "Certifications", line: "None held: no ISO 27001, SOC 2 or government empanelment." },
          ]} />
        </Sec>

        <FxCta title="Built in India, for the work." lede="Junewell Technologies Private Limited is an early company; tell us what you run, fund or study.">
          <Btn href="/demo">Request a demo</Btn><Btn href="/partner-apply" line>Partner with us</Btn><Btn href="/contact" line>Get in touch</Btn>
        </FxCta>
      </div>
    </FxPage>
  );
}
