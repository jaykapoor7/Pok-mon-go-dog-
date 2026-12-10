"use client";

/* /vision, the whole page in one picture: the connected world (a city,
   its hospital and office, a research campus, a river and farmland) with
   the applications of the infrastructure placed where they would happen.
   A tour moves the camera from place to place. Each place's ring says its
   stage as the stage tags do: solid is live, dashed is being readied,
   dotted is not begun. Only animal health is deployed today, and the
   card says so with the partner count. */

import { useState } from "react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Btn } from "../fx/parts";
import { arc } from "../geo";
import { STAGE_LABEL } from "../platforms";
import worldJson from "../art/world.json";
import { AutoTabs, Cam, Hero, Pin, V, type View } from "./cw";

type Spot = { id: string; base: number[]; at: number[] };
const M = worldJson as unknown as { w: number; h: number; places: Spot[]; animals: Spot[] };
const W = M.w, H = M.h;
const P = (id: string) => M.places.find((p) => p.id === id)!.base;

type Tone = "is-live" | "is-demo" | "is-ahead" | "is-research";
type App = { key: string; tab: string; name: string; stage: string; tone: Tone; line: string; at: number[]; r: number; z: number };

/* the long glass hall north of the campus has no name in the manifest; it is where vaccine and medicine work is placed */
const HALL = [1440, 318];

const APPS: App[] = [
  { key: "animal", tab: "Animal health", name: "Animal health", stage: STAGE_LABEL.live, tone: "is-live", at: P("vetcentre"), r: 150, z: 1.5, line: "Birth control, vaccination and care, recorded animal by animal with the organisations that do the work." },
  { key: "gov", tab: "Government", name: "Government", stage: STAGE_LABEL.staging, tone: "is-demo", at: P("office"), r: 130, z: 1.55, line: "Offices that fund public programmes check the work claimed against its evidence before accepting it." },
  { key: "health", tab: "Public health", name: "Public health", stage: STAGE_LABEL.staging, tone: "is-demo", at: P("hospital"), r: 140, z: 1.55, line: "Bite cases and vaccine courses read alongside the animals and places they concern." },
  { key: "research", tab: "Scientific research", name: "Scientific research", stage: STAGE_LABEL.building, tone: "is-ahead", at: P("lab"), r: 150, z: 1.5, line: "Governed datasets with provenance, for institutions that study them with the owners' agreement." },
  { key: "livestock", tab: "Livestock", name: "Livestock", stage: "Emerging application", tone: "is-research", at: P("farm-dairy"), r: 170, z: 1.5, line: "The same record for herds and farms, and the diseases that pass between animals and people." },
  { key: "pharma", tab: "Vaccine intelligence", name: "Vaccine and pharmaceutical intelligence", stage: "Research opportunity", tone: "is-research", at: HALL, r: 190, z: 1.45, line: "What years of field vaccination records could show about how vaccines perform. Not built or sold today." },
];

const view = (a: App): View => [a.at[0] / W, (a.at[1] - 30) / H, a.z];
const ringClass = (t: Tone) => (t === "is-live" ? "is-solid" : t === "is-research" ? "is-dotted" : "is-dashed");
const HUB = P("vetcentre");

export function VsWorld() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const [i, setI] = useState(0);
  const a = APPS[i];
  return (
    <Hero name="Vision" className="vs-hero" eyebrow="Vision"
      title="Real-world data, put to work."
      lede="Junewell starts where the need is concrete, with infrastructure built for any domain where work is recorded."
      actions={<><Btn href="/our-work">See our work</Btn><Btn href="/contact" line>Work with us</Btn></>}
      tabs={<AutoTabs id="vs-app" className="vs-tabs" label="Where the infrastructure goes" on={i} set={setI} dur={6000} tabs={APPS.map((x) => ({ key: x.key, name: x.tab, sub: x.stage }))} />}
      art={
        <Cam art="world" w={W} h={H} eager view={view(a)} sizes="(max-width: 960px) 110vw, 62vw" className="vs-cam fx-scene" state={a.key}
          svg={<>
            {APPS.filter((x) => x.key !== "animal").map((x, k) => <path key={x.key} className={`vs-link${x.key === a.key ? " is-on" : ""}`} style={V(k)} d={arc(HUB, x.at, 0.22)} />)}
            {APPS.map((x) => <ellipse key={x.key} className={`vs-ring ${ringClass(x.tone)}${x.key === a.key ? " is-on" : ""}`} cx={x.at[0]} cy={x.at[1]} rx={x.r} ry={x.r * 0.62} />)}
          </>}
          pins={APPS.map((x, k) => <Pin key={x.key} at={[x.at[0], x.at[1] - x.r * 0.62 - 14]} w={W} h={H} name on={x.key === a.key} i={k === i ? 1 : 0}>{x.tab}</Pin>)}
          cards={
            <div id="vs-app-panel" role="tabpanel" aria-labelledby={`vs-app-t${i}`} className="sy-card cw-card vs-card" key={a.key}>
              <header><b>{a.name}</b><span className={`sy-st ${a.tone}`}>{a.stage}</span></header>
              <p>{a.line}</p>
              {a.key === "animal" ? <p className="vs-card-note">Deployed with {partners.length} partner organisations in {cities} cities. The only application deployed today.</p> : null}
            </div>
          }
          below={
            <p className="vs-key" aria-hidden>
              <span><i className="is-solid" />Live</span><span><i className="is-dashed" />Being readied</span><span><i className="is-dotted" />Not begun</span>
            </p>
          } />
      } />
  );
}
