/* /our-story: why Junewell exists and what it is building. The whole
   ward as the opening; the thesis as a story the page scrolls through
   (work, data, intelligence, work again), each step a different reading
   of the painted ward; the first domain and the general foundation as a
   drawn map; the working rules as things to try; and where the company
   stands, counted from platforms.ts and the partner list the customers
   page keeps. Nothing here is a claim the previous page did not make. */

import type { CSSProperties } from "react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { arc, lattice, ring, type Area } from "../geo";
import { Crop, FxCta, FxDark, FxHero, FxPage, FxSec, Btn, Go, Wrap } from "../fx/parts";
import { Reveal } from "../fx/Reveal";
import { Scene, dogs, manifest, thing } from "../fx/Scene";
import { Spine } from "../fx/Spine";
import { Glyph } from "../PlatformBits";
import { FOUNDATION, PLATFORMS, STAGES } from "../platforms";
import { DOG } from "../story";
import { CoPano } from "./co-pano";
import { CoPrinciples } from "./co-principles";
import "./co.css";

const V = (i: number) => ({ "--i": i }) as CSSProperties;

/* the banyan's areas, counted from the painting: the same round areas the product draws */
const B = manifest("banyan");
const GRID = lattice(B, dogs(B), 12, [-9, -15]);
const AREAS = GRID.cover((a: Area) => a.c[0] > 150 && a.c[0] < B.w - 150 && a.c[1] > 250 && a.c[1] < B.h - 110, 8);
const blank = (a: Area) => a.n === 0 && a.map[0] > 12;
const HERE = [...GRID.cells.values()].sort((a, b) => b.n - a.n)[0];
const HERE_DONE = dogs(B).filter((d) => d.tag === "notch" && Math.hypot(d.map[0] - HERE.map[0], d.map[1] - HERE.map[1]) <= 12.1).length;

function Work() {
  return (
    <Scene art="plot" sizes="(max-width: 960px) 100vw, 60vw" className="co-scene"
      card={<div className="sy-card"><header><b className="sy-code">{DOG.id}</b><span className="co-chip">New record</span></header><dl><div><dt>Captured</dt><dd>Photo, place and time</dd></div><div><dt>By</dt><dd>Field team, on a phone</dd></div><div><dt>Signal</dt><dd>None needed</dd></div></dl></div>}
      pins={(m) => [
        { at: [thing(m, "team-1").at[0], thing(m, "team-1").at[1] - 12], text: "Field team", tone: "name" },
        { at: [thing(m, "d-plot-1").at[0], thing(m, "d-plot-1").at[1] - 12], text: "Recorded where it lives", tone: "id" },
      ]}>
      {(m) => <>
        {dogs(m).map((d, i) => <ellipse key={d.id} className={`fx-ring${d.tag === "notch" ? " is-neem" : ""}`} style={V(i)} cx={d.base[0]} cy={d.base[1]} rx="30" ry="18.6" />)}
        <path className="fx-route is-blue" pathLength={1} d={arc(thing(m, "team-1").base, thing(m, "d-plot-1").base, 0.5)} />
        <path className="fx-route is-blue" style={V(2)} pathLength={1} d={arc(thing(m, "team-2").base, thing(m, "d-mother").base, 0.4)} />
      </>}
    </Scene>
  );
}
function Data() {
  return (
    <Scene art="banyan" sizes="(max-width: 960px) 100vw, 60vw" className="co-scene"
      card={<div className="sy-card"><header><b>The banyan area</b><span className="co-chip">Counted from records</span></header><dl><div><dt>Animals on record</dt><dd>{HERE.n}</dd></div><div><dt>Sterilised</dt><dd>{HERE_DONE} of {HERE.n}</dd></div><div><dt>East of the market</dt><dd className="co-none">Not surveyed</dd></div></dl></div>}>
      {(m) => <>
        <defs><pattern id="co-hatch-b" width="11" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="11" stroke="#141a35" strokeWidth="2.4" opacity="0.5" /></pattern></defs>
        {AREAS.map((a, i) => <ellipse key={a.key} className={`fx-area ${blank(a) ? "is-hatch" : a.n ? `is-${Math.min(a.n, 3)}` : ""}`} style={{ ...V(i), ...(blank(a) ? { fill: "url(#co-hatch-b)" } : {}) }} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} />)}
        {AREAS.filter((a) => a.n > 0).map((a) => <text key={a.key} className="co-n" x={a.c[0]} y={a.c[1] + 11}>{a.n}</text>)}
        {dogs(m).map((d) => <ellipse key={d.id} className="fx-ring is-fill" cx={d.base[0]} cy={d.base[1]} {...ring(m, 0.55)} />)}
      </>}
    </Scene>
  );
}
function Act() {
  return (
    <Scene art="centre" sizes="(max-width: 960px) 100vw, 60vw" className="co-scene"
      card={<div className="sy-card"><header><b>Vaccination round</b><span className="co-chip is-flame">Due</span></header><dl><div><dt>Where</dt><dd>The vacant plot</dd></div><div><dt>Prepared by</dt><dd>Kaju, from the record</dd></div><div><dt>Sent by</dt><dd>A coordinator</dd></div></dl></div>}
      pins={(m) => [
        { at: [thing(m, "van").at[0], thing(m, "van").at[1] - 16], text: "Team sent" },
        { at: [thing(m, "d-plot-1").at[0] + 30, thing(m, "d-plot-1").at[1] - 22], text: "Round due", tone: "flame" },
      ]}>
      {(m) => <>
        <ellipse className="fx-ring is-flame" cx={thing(m, "d-plot-1").base[0]} cy={thing(m, "d-plot-1").base[1] + 30} rx="110" ry="68" />
        <path className="fx-route is-flame" pathLength={1} d={arc(thing(m, "van").base, [thing(m, "d-plot-1").base[0] + 30, thing(m, "d-plot-1").base[1] + 40], 0.3)} />
        {dogs(m).map((d, i) => <ellipse key={d.id} className={`fx-ring${d.tag === "notch" ? " is-fill" : ""}`} style={V(i)} cx={d.base[0]} cy={d.base[1]} rx={d.tag === "notch" ? 9 : 22} ry={d.tag === "notch" ? 5.6 : 13.6} />)}
      </>}
    </Scene>
  );
}

const BEGAN: [string, string][] = [
  ["A report", "It began as StrayPaw: a way to report a street animal that needed help."],
  ["A record", "Then workspaces for the organisations doing the work, so a care history could carry from one person to the next."],
  ["A review", "Then review for the offices that fund the work, and an assistant on the same records."],
  ["A foundation", "The same needs kept returning: one identity, the source of every line, who may see what, who decided. That became Junewell."],
];

function Domains() {
  return (
    <Reveal className="co-map">
      <ol className="co-began">{BEGAN.map(([t, d], i) => <li key={t} style={V(i)}><i aria-hidden /><b>{t}</b><span>{d}</span></li>)}</ol>
      <div className="co-land">
        <div className="co-plot is-first">
          <p className="co-plot-h"><i aria-hidden />First domain <span>Live with field partners</span></p>
          <ul>
            <li><Crop art="centre" focus={[0.45, 0.42]} zoom={1.9} ratio="5 / 4" /><b>Animal health</b><span>Birth control and vaccination, animal by animal.</span><Go href="/abc-operations">Animal population management</Go></li>
            <li><Crop art="hospital" focus={[0.54, 0.5]} zoom={1.9} ratio="5 / 4" /><b>Rabies prevention</b><span>Every bite traced to the animal and the vaccine course.</span><Go href="/for-hospitals">Public health</Go></li>
            <li><Crop art="office" focus={[0.52, 0.5]} zoom={1.9} ratio="5 / 4" /><b>Public programmes</b><span>Work funded by the unit, checked before it is accepted.</span><Go href="/solutions/procurement">Procurement and verification</Go></li>
          </ul>
        </div>
        <div className="co-plot is-next" style={V(1)}><p className="co-plot-h"><i aria-hidden />Next</p><b>Environmental health</b><span>On the same foundation.</span></div>
        <div className="co-plot is-next" style={V(2)}><p className="co-plot-h"><i aria-hidden />Next</p><b>The rest of One Health</b><span>Not being built or sold today.</span></div>
      </div>
      <div className="co-base">
        <p>The foundation is general</p>
        <ul>{FOUNDATION.map(([t], i) => <li key={t} style={V(i)}>{t}</li>)}</ul>
      </div>
    </Reveal>
  );
}

export function CompanyPage() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const all = PLATFORMS.flatMap((p) => p.apps);
  return (
    <FxPage id="company">
      <FxHero name="Company" wide eyebrow="Company and mission"
        title="See the world you answer for."
        lede="Junewell connects data, operations and artificial intelligence so institutions can understand the world and act on it."
        actions={<><Btn href="/contact">Get in touch</Btn><Btn href="/platform" line>How it is built</Btn></>}
        visual={<CoPano />} />

      <FxSec name="Mission" eyebrow="Why Junewell exists" title="The record is scattered. The decision is not."
        lede="A city's animals, its bite cases and the programmes it pays for are recorded by different institutions, in different registers. The person who must decide sees none of it whole. We build the shared record, and the tools to understand it and act on it.">
        <Spine label="The thesis, in three steps" steps={[
          { name: "Work becomes data", title: "Recorded once, where it happens", body: "A field team records an animal on the street: photograph, place and time together. No form is filled in later from memory.", visual: <Work /> },
          { name: "Data becomes intelligence", title: "Counted by place, gaps included", body: "Records add up to a picture of the ward. Where nobody has surveyed, the picture says so instead of showing a zero.", visual: <Data /> },
          { name: "Intelligence becomes work", title: "The next round goes where it is due", body: "The picture says which area is due. Kaju prepares the round, a coordinator sends the team, and the work they do becomes data again.", visual: <Act /> },
        ]} />
      </FxSec>

      <FxSec name="Where we start" tone="tint" eyebrow="Where we started, where it goes" title="One domain first. A foundation built for more."
        lede="Animal health, rabies prevention and public programmes are where Junewell is built first: real work, paid for with public money, with its records split across operators, hospitals, laboratories and municipal offices. They are the start, not the whole company.">
        <Wrap><Domains /></Wrap>
      </FxSec>

      <FxSec name="How we work" eyebrow="How we work" title="Four rules you can test." lede="They hold in every platform. Try each one.">
        <Wrap><CoPrinciples /></Wrap>
      </FxSec>

      <FxDark name="Where it stands" eyebrow="Where Junewell stands" title="An early company, and it says so."
        lede={`Field operations are live with ${partners.length} partner organisations in ${cities} cities. Review by a paying office runs in staging on demonstration records. Every application on this site carries its stage.`}
        more={<><Btn href="/customers" night line>Our field partners</Btn><Btn href="/data-governance" night line>What is in place, and what is not</Btn></>}>
        <Reveal className="co-stand">
          <div className="co-dots" role="img" aria-label={`Applications by stage: ${STAGES.map((s) => `${all.filter((a) => a.stage === s.id).length} ${s.label.toLowerCase()}`).join(", ")}, of ${all.length}.`}>
            {PLATFORMS.map((p, r) => (
              <div key={p.id} data-pf={p.id}>
                <span className="co-dots-n"><Glyph id={p.id} size={20} />{p.name}</span>
                <span className="co-dots-row">{STAGES.flatMap((s) => p.apps.filter((a) => a.stage === s.id).map((a) => ({ a, s: s.id }))).map(({ a, s }, i) => <i key={a.name} className={`is-${s}`} style={V(r * 3 + i)} title={`${a.name}: ${STAGES.find((x) => x.id === s)!.label}`} />)}</span>
              </div>
            ))}
            <p className="co-dots-key">{STAGES.map((s) => <span key={s.id}><i className={`is-${s.id}`} aria-hidden /><b>{all.filter((a) => a.stage === s.id).length}</b>{s.label}</span>)}</p>
          </div>
          <div className="co-partners">
            <p>Field partners</p>
            <ul>{partners.map((p) => <li key={p.name}>{p.name}<small>{p.city}</small></li>)}</ul>
          </div>
        </Reveal>
        <p className="co-limits">Junewell holds no ISO 27001, SOC 2 or government empanelment, and no municipal office has adopted the product or accepted a package on it. Records imported from partners are labelled as imported, not presented as independently verified.</p>
      </FxDark>

      <FxCta title="Built in India, for the people who do the work." lede="Junewell Technologies Private Limited is an early company. If you run a programme, fund one or study one, tell us how you keep its records today.">
        <Btn href="/demo">Book a demo</Btn><Btn href="/partner-apply" line>Partner with us</Btn><Btn href="/contact" line>Get in touch</Btn>
      </FxCta>
    </FxPage>
  );
}
