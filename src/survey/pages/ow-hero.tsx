"use client";

/* /our-work, the opening: the deployment in use on the painted ward.
   Three applications, each a state of the same painting: the camera
   goes in to the vacant plot where a field team records a dog, across
   to the ward office where a package of claims is reviewed, and back
   out to the whole ward read by area. Each state has one card, the
   application's own record, marked Demo data; each tab carries the
   application's stage, read from platforms.ts. */

import { useState } from "react";
import { fieldPartnerStrip } from "@/sp3/customers";
import { Btn } from "../fx/parts";
import { dogs, manifest, thing } from "../fx/Scene";
import { arc, lattice, type Area } from "../geo";
import { STAGE_LABEL, platform, type PlatformId } from "../platforms";
import { CLAIMS, FLAGGED, PACKAGE, PASSING } from "../story";
import { AutoTabs, Cam, Demo, Hero, Pin, V, type View } from "./cw";

/** An application's stage as platforms.ts states it. Throws at build time if the name is not there. */
function stage(pf: PlatformId, name: string) {
  const a = platform(pf).apps.find((x) => x.name === name);
  if (!a) throw new Error(`${pf} has no application "${name}"`);
  return STAGE_LABEL[a.stage];
}

const M = manifest("ward");
const W = M.w, H = M.h;
const team = thing(M, "team-1"), stray = thing(M, "d-plot-1"), office = thing(M, "office"), centre = thing(M, "abc"), clerk = thing(M, "clerk");
const SAVED = "SP-D-9T3HXA";
const RETURNED = CLAIMS.find((c) => c.missing.length)!;

/* the ward read by area: every area with an animal on record, shaded by how many were vaccinated; the far lanes nobody surveyed are hatched */
const GRID = lattice(M, dogs(M), 13, [-6, -10]);
const SEEN = [...GRID.cells.values()].filter((a) => a.n > 0);
const VACCINATED = dogs(M).filter((d) => d.tag === "notch").length;
const NOT = GRID.cover((a: Area) => a.n === 0 && a.c[0] > 1750 && a.c[0] < 2150 && a.c[1] > 520 && a.c[1] < 980, 12);

const STATES: { key: string; name: string; sub: string; view: View }[] = [
  { key: "field", name: "Field capture", sub: stage("sangam", "Field Capture"), view: [(team.base[0] + 20) / W, (team.base[1] + 10) / H, 1.75] },
  { key: "verify", name: "Municipal verification", sub: stage("chakra", "Government Procurement"), view: [(office.base[0] + centre.base[0]) / 2 / W, (office.base[1] + centre.base[1]) / 2 / H, 1.4] },
  { key: "cover", name: "Vaccination coverage", sub: stage("drishti", "Population Intelligence"), view: [0.52, 0.5, 1.08] },
];

export function OwHero() {
  const partners = fieldPartnerStrip();
  const cities = new Set(partners.map((p) => p.city)).size;
  const [i, setI] = useState(0);
  const s = STATES[i].key;
  const on = (k: string) => s === k;
  return (
    <Hero name="Our work" className="ow-hero" eyebrow="Our first deployment: animal health and rabies prevention"
      title="Where we're putting intelligence to work."
      lede={`Junewell is in the field with ${partners.length} partner organisations across ${cities} cities, starting with animal health.`}
      actions={<><Btn href="/contact">Work with us</Btn><Btn href="/demo" line>Request a demo</Btn></>}
      tabs={<AutoTabs id="ow-app" label="The deployment in use" on={i} set={setI} dur={7000} tabs={STATES.map((x) => ({ key: x.key, name: x.name, sub: x.sub }))} />}
      art={
        <Cam art="ward" w={W} h={H} eager view={STATES[i].view} sizes="(max-width: 960px) 110vw, 62vw" className="ow-cam fx-scene" state={s}
          svg={<>
            <defs><pattern id="ow-hatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><line x1="0" y1="0" x2="0" y2="12" stroke="#11243f" strokeWidth="3" opacity="0.6" /></pattern></defs>
            {/* field capture */}
            <path className={`fx-route is-blue${on("field") ? "" : " is-off"}`} pathLength={1} d={arc(team.base, stray.base, 0.45)} />
            {dogs(M).filter((d) => Math.hypot(d.base[0] - stray.base[0], d.base[1] - stray.base[1]) < 220).map((d, k) => <ellipse key={d.id} className={`fx-ring${d.id === stray.id ? " is-fill" : ""}${on("field") ? "" : " is-off"}`} style={V(k + 2)} cx={d.base[0]} cy={d.base[1]} rx={d.id === stray.id ? 14 : 30} ry={d.id === stray.id ? 8.7 : 18.6} />)}
            <ellipse className={`fx-ring${on("field") ? "" : " is-off"}`} cx={team.base[0] - 8} cy={team.base[1] - 10} rx="44" ry="27" />
            {/* municipal verification: claims travel from the centre to the office that pays */}
            <ellipse className={`fx-ring${on("verify") ? "" : " is-off"}`} cx={centre.base[0]} cy={centre.base[1]} rx="120" ry="74" />
            <path className={`fx-route${on("verify") ? "" : " is-off"}`} style={V(1)} pathLength={1} d={arc(centre.base, office.base, -0.16)} />
            <path className={`fx-route is-flame${on("verify") ? "" : " is-off"}`} style={V(2)} pathLength={1} d={arc(office.base, [centre.base[0] - 40, centre.base[1] - 30], -0.32)} />
            <ellipse className={`fx-ring is-neem${on("verify") ? "" : " is-off"}`} style={V(3)} cx={office.base[0]} cy={office.base[1]} rx="118" ry="73" />
            {/* coverage, by area */}
            {SEEN.map((a, k) => <ellipse key={a.key} className={`fx-area ${a.marked ? `is-${Math.min(a.marked, 3)}` : ""}${on("cover") ? "" : " is-off"}`} style={V(k)} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} />)}
            {NOT.map((a, k) => <ellipse key={a.key} className={`fx-area is-hatch${on("cover") ? "" : " is-off"}`} style={{ ...V(k + 8), fill: "url(#ow-hatch)" }} cx={a.c[0]} cy={a.c[1]} rx={GRID.rx} ry={GRID.ry} />)}
          </>}
          pins={<>
            <Pin at={[team.at[0] - 10, team.at[1] - 24]} w={W} h={H} name on={on("field")} i={1}>Field team</Pin>
            <Pin at={[stray.base[0] + 18, stray.base[1] - 30]} w={W} h={H} tone="id" on={on("field")} i={2}>{SAVED}</Pin>
            <Pin at={[clerk.at[0], clerk.at[1] - 64]} w={W} h={H} name on={on("verify")} i={1}>Ward office</Pin>
            <Pin at={[centre.base[0] + 30, centre.base[1] - 110]} w={W} h={H} name on={on("verify")} i={2}>Birth control centre</Pin>
            <Pin at={[(office.base[0] + centre.base[0]) / 2 - 90, (office.base[1] + centre.base[1]) / 2 - 40]} w={W} h={H} tone="flame" on={on("verify")} i={3}>{RETURNED.ref} returned</Pin>
            <Pin at={[NOT[0] ? NOT[0].c[0] : 1950, (NOT[0] ? NOT[0].c[1] : 700) - GRID.ry - 4]} w={W} h={H} on={on("cover")} i={4}>Not surveyed</Pin>
          </>}
          cards={
            <div id="ow-app-panel" role="tabpanel" aria-labelledby={`ow-app-t${i}`} className="sy-card cw-card ow-card" data-s={s} key={s}>
              {s === "field" ? <>
                <header><b>New record</b><Demo /></header>
                <dl>
                  <div><dt>Animal</dt><dd>Dog, adult</dd></div>
                  <div><dt>Photo</dt><dd>Taken</dd></div>
                  <div><dt>Place</dt><dd>Vacant plot, Ward 12</dd></div>
                  <div><dt>Signal</dt><dd>None needed</dd></div>
                  <div><dt>Saved as</dt><dd className="sy-code">{SAVED}</dd></div>
                </dl>
              </> : s === "verify" ? <>
                <header><b className="sy-code">{PACKAGE.ref}</b><Demo /></header>
                <p>Ward office review, {PACKAGE.period}</p>
                <dl>
                  <div><dt>Claims</dt><dd>{CLAIMS.length}</dd></div>
                  <div><dt>Pass every check</dt><dd>{PASSING}</dd></div>
                  <div><dt>Returned with a reason</dt><dd>{FLAGGED}</dd></div>
                  <div><dt className="sy-code">{RETURNED.ref}</dt><dd className="ow-flag">{RETURNED.missing[0]} missing</dd></div>
                </dl>
                <p className="ow-card-note">Junewell records the decision, not a payment.</p>
              </> : <>
                <header><b>Vaccinated dogs, by area</b><Demo /></header>
                <dl>
                  <div><dt>Dogs on record</dt><dd>{dogs(M).length}</dd></div>
                  <div><dt>Vaccinated</dt><dd>{VACCINATED}</dd></div>
                </dl>
                <ul className="ow-key">
                  <li><i className="is-1" aria-hidden />1</li><li><i className="is-2" aria-hidden />2 or more</li><li><i className="is-0" aria-hidden />None yet</li><li><i className="is-x" aria-hidden />Not surveyed</li>
                </ul>
                <p className="ow-card-note">Counted from records. Unsurveyed areas carry no number.</p>
              </>}
            </div>
          } />
      } />
  );
}
